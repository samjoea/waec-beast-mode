import { Elysia, t } from 'elysia';
import { supabase } from '../db/supabase';
import { authMiddleware } from '../middleware/auth';

export const userRoutes = new Elysia({ prefix: '/user' })
  .use(authMiddleware) // Protect all routes in this file
  .put(
    '/programme',
    async ({ user, body, set }) => {
      const { programme } = body;
      const { error } = await supabase
        .from('users')
        .update({ programme })
        .eq('id', user.id);

      if (error) {
        set.status = 500;
        return { error: 'Failed to update programme' };
      }
      return { success: true };
    },
    {
      body: t.Object({ programme: t.String() }),
    }
  )
  .get('/subjects', async ({ set }) => {
    const { data, error } = await supabase.from('subjects').select('*');
    if (error) {
      set.status = 500;
      return { error: 'Failed to fetch subjects' };
    }
    return data;
  })
  .get('/me/subjects', async ({ user, set }) => {
    const { data, error } = await supabase
      .from('user_subjects')
      .select('subject_id')
      .eq('user_id', user.id);

    if (error) {
      set.status = 500;
      return { error: "Failed to fetch user's subjects" };
    }
    return data.map(s => s.subject_id);
  })
  .put(
    '/me/subjects',
    async ({ user, body, set }) => {
      const { subjectIds } = body;

      // Delete existing subjects for the user
      const { error: deleteError } = await supabase
        .from('user_subjects')
        .delete()
        .eq('user_id', user.id);

      if (deleteError) {
        set.status = 500;
        return { error: 'Failed to update subjects (delete failed)' };
      }

      // Insert new subjects
      const newSubjects = subjectIds.map(subjectId => ({
        user_id: user.id,
        subject_id: subjectId,
      }));

      const { error: insertError } = await supabase
        .from('user_subjects')
        .insert(newSubjects);

      if (insertError) {
        set.status = 500;
        return { error: 'Failed to update subjects (insert failed)' };
      }

      return { success: true };
    },
    {
      body: t.Object({ subjectIds: t.Array(t.String()) }),
    }
  )
  .get('/me/dashboard', async ({ user, set }) => {
    const today = new Date().toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('users')
      .select(`
        name,
        streak,
        daily_sets ( completed )
      `)
      .eq('id', user.id)
      .eq('daily_sets.date', today)
      .single();

    if (error && error.code !== 'PGRST116') { // Ignore error for no rows found
      set.status = 500;
      return { error: 'Failed to fetch dashboard data' };
    }

    const completed = data?.daily_sets[0]?.completed || false;
    
    return {
      name: data?.name || 'Student',
      streak: data?.streak || 0,
      daily_set_completed: completed,
    };
  })
  .put(
    '/me/push-token',
    async ({ user, body, set }) => {
      const { pushToken } = body;
      const { error } = await supabase
        .from('users')
        .update({ push_token: pushToken })
        .eq('id', user.id);

      if (error) {
        set.status = 500;
        return { error: 'Failed to update push token' };
      }
      return { success: true };
    },
    {
      body: t.Object({ pushToken: t.String() }),
    }
  );
