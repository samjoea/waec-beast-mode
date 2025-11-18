import { Elysia, t } from 'elysia';
import { supabase } from '../db/supabase';
import { authMiddleware } from '../middleware/auth';
import { generateDailySetForUser } from '../services/questionService';

export const dailyRoutes = new Elysia({ prefix: '/daily' })
  .use(authMiddleware)
  .get(
    '/generate',
    async ({ user, set }) => {
      // Check for Existing Daily Set for today
      const today = new Date().toISOString().split('T')[0];
      const { data: existingDailySet, error: dailySetError } = await supabase
        .from('daily_sets')
        .select('id, questions')
        .eq('user_id', user.id)
        .eq('date', today)
        .single();

      if (dailySetError && dailySetError.code !== 'PGRST116') {
        set.status = 500;
        return { error: dailySetError.message };
      }

      let dailySet = existingDailySet;
      if (!dailySet) {
        try {
          dailySet = await generateDailySetForUser(user.id);
        } catch (e: any) {
          set.status = 400;
          return { error: e.message };
        }
      }

      // Return Questions (without correct_answer for frontend)
      const questionsForFrontend = dailySet.questions.map((q: any) => {
        const { correct_answer, ...rest } = q;
        return rest;
      });

      return { dailySetId: dailySet.id, questions: questionsForFrontend };
    }
  )
  .post(
    '/submit',
    async ({ body, user, set }) => {
      const { dailySetId, answers } = body;

      // 1. Fetch the daily set and its questions
      const { data: dailySet, error: setError } = await supabase
        .from('daily_sets')
        .select('questions, completed')
        .eq('id', dailySetId)
        .eq('user_id', user.id)
        .single();

      if (setError || !dailySet) {
        set.status = 404;
        return { error: 'Daily set not found or you do not have access to it.' };
      }

      if (dailySet.completed) {
        set.status = 400;
        return { error: 'This quiz has already been completed.' };
      }

      // 2. Calculate the score
      let score = 0;
      const questions = dailySet.questions as any[];
      for (const question of questions) {
        if (answers[question.id] === question.correct_answer) {
          score++;
        }
      }

      // 3. Update the daily_sets table
      const { error: updateSetError } = await supabase
        .from('daily_sets')
        .update({
          answers: answers,
          score: score,
          completed: true,
        })
        .eq('id', dailySetId);

      if (updateSetError) {
        set.status = 500;
        return { error: 'Failed to save your score.' };
      }

      // 4. Update user's streak
      const { error: streakError } = await supabase.rpc('increment_streak', { user_id_param: user.id });
      
      if (streakError) {
        // Non-critical error, so we just log it
        console.error('Failed to update streak:', streakError.message);
      }

      return { score };
    },
    {
      body: t.Object({
        dailySetId: t.String(),
        answers: t.Object({}, { additionalProperties: true }),
      }),
    }
  );