import { Elysia, t } from 'elysia';
import { supabase } from '../db/supabase';
import { adminMiddleware } from '../middleware/auth';

export const questionRoutes = new Elysia({ prefix: '/questions' })
  .use(adminMiddleware) // Protect all question routes
  .get('/', async ({ query }) => {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '20', 10);
    const rangeStart = (page - 1) * limit;
    const rangeEnd = rangeStart + limit - 1;

    const { data, error, count } = await supabase
      .from('questions')
      .select('*', { count: 'exact' })
      .range(rangeStart, rangeEnd);

    if (error) throw new Error(error.message);
    return { questions: data, count };
  })
  .get('/:id', async ({ params: { id } }) => {
    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw new Error(error.message);
    return data;
  })
  .post(
    '/',
    async ({ body }) => {
      const { error } = await supabase.from('questions').insert(body);
      if (error) throw new Error(error.message);
      return { success: true, message: 'Question created successfully.' };
    },
    {
      body: t.Object({
        subject_id: t.String(),
        year: t.Integer(),
        question_text: t.String(),
        options: t.Object({}, { additionalProperties: true }),
        correct_answer: t.String(),
        explanation: t.String(),
        difficulty: t.Integer(),
      }),
    }
  )
  .put(
    '/:id',
    async ({ params: { id }, body }) => {
      const { error } = await supabase
        .from('questions')
        .update(body)
        .eq('id', id);
      if (error) throw new Error(error.message);
      return { success: true, message: 'Question updated successfully.' };
    },
    {
      body: t.Object({
        subject_id: t.Optional(t.String()),
        year: t.Optional(t.Integer()),
        question_text: t.Optional(t.String()),
        options: t.Optional(t.Object({}, { additionalProperties: true })),
        correct_answer: t.Optional(t.String()),
        explanation: t.Optional(t.String()),
        difficulty: t.Optional(t.Integer()),
      }),
    }
  )
  .delete('/:id', async ({ params: { id } }) => {
    const { error } = await supabase.from('questions').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return { success: true, message: 'Question deleted successfully.' };
  });
