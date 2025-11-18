import { Elysia, t } from 'elysia';
import { supabase } from '../db/supabase';

export const dailyRoutes = new Elysia({ prefix: '/daily' })
  .get(
    '/generate',
    async ({ headers, set }) => {
      const authHeader = headers['authorization'];
      if (!authHeader) {
        set.status = 401;
        return { error: 'Authorization header missing.' };
      }

      const token = authHeader.split(' ')[1];
      const { data: { user }, error: userError } = await supabase.auth.getUser(token);

      if (userError || !user) {
        set.status = 401;
        return { error: 'Invalid or expired token.' };
      }

      // 1. Fetch User's Subject IDs
      const { data: userSubjectLinks, error: userSubjectError } = await supabase
        .from('user_subjects')
        .select('subject_id')
        .eq('user_id', user.id);

      if (userSubjectError || !userSubjectLinks || userSubjectLinks.length === 0) {
        set.status = 400;
        return { error: userSubjectError?.message || 'User has no subjects selected.' };
      }

      const userSubjectIds = userSubjectLinks.map(link => link.subject_id);

      // 2. Check for Existing Daily Set for today
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      const { data: existingDailySet, error: dailySetError } = await supabase
        .from('daily_sets')
        .select('id, questions')
        .eq('user_id', user.id)
        .eq('date', today)
        .single();

      if (dailySetError && dailySetError.code !== 'PGRST116') { // PGRST116 means no rows found
        set.status = 500;
        return { error: dailySetError.message };
      }

      if (existingDailySet) {
        // Return existing questions (without correct_answer for frontend)
        const questionsForFrontend = existingDailySet.questions.map((q: any) => {
          const { correct_answer, ...rest } = q;
          return rest;
        });
        return { dailySetId: existingDailySet.id, questions: questionsForFrontend };
      }

      // 3. Fetch Questions from DB based on subject_id
      const { data: availableQuestions, error: questionsError } = await supabase
        .from('questions')
        .select('id, subject_id, question_text, image_url, options, correct_answer') // Changed 'subject' to 'subject_id'
        .in('subject_id', userSubjectIds) // Filter by subject_id
        .limit(50); // Fetch a larger pool to pick from

      if (questionsError || !availableQuestions || availableQuestions.length === 0) {
        set.status = 500;
        return { error: questionsError?.message || 'No questions available for your subjects.' };
      }

      // 4. Select 10 Random Questions
      const selectedQuestions: any[] = [];
      const questionIdsInSet: Set<number> = new Set();

      while (selectedQuestions.length < 10 && availableQuestions.length > 0) {
        const randomIndex = Math.floor(Math.random() * availableQuestions.length);
        const question = availableQuestions[randomIndex];

        if (!questionIdsInSet.has(question.id)) {
          selectedQuestions.push(question);
          questionIdsInSet.add(question.id);
        }
        // Remove the question from the available pool to avoid re-selection
        availableQuestions.splice(randomIndex, 1);
      }

      if (selectedQuestions.length < 10) {
        set.status = 400;
        return { error: `Could only find ${selectedQuestions.length} questions for your subjects.` };
      }

      // 5. Store Daily Set in DB
      const { data: newDailySet, error: insertError } = await supabase
        .from('daily_sets')
        .insert({
          user_id: user.id,
          date: today,
          questions: selectedQuestions, // Store full question objects including correct_answer
        })
        .select('id, questions')
        .single();

      if (insertError || !newDailySet) {
        set.status = 500;
        return { error: insertError?.message || 'Failed to create daily set.' };
      }

      // 6. Return Questions (without correct_answer for frontend)
      const questionsForFrontend = newDailySet.questions.map((q: any) => {
        const { correct_answer, ...rest } = q;
        return rest;
      });

      return { dailySetId: newDailySet.id, questions: questionsForFrontend };
    },
    {
      headers: t.Object({
        authorization: t.String(),
      }),
    }
  )
  .post(
    '/submit',
    async ({ body, headers, set }) => {
      const authHeader = headers['authorization'];
      if (!authHeader) {
        set.status = 401;
        return { error: 'Authorization header missing.' };
      }

      const token = authHeader.split(' ')[1];
      const { data: { user }, error: userError } = await supabase.auth.getUser(token);

      if (userError || !user) {
        set.status = 401;
        return { error: 'Invalid or expired token.' };
      }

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
      headers: t.Object({
        authorization: t.String(),
      }),
    }
  );