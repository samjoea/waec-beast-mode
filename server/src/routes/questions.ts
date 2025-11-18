import { Elysia } from 'elysia';

export const questionRoutes = new Elysia()
  .get('/questions', () => 'Get questions endpoint')
  .get('/questions/:id', ({ params: { id } }) => `Get question ${id} endpoint`);
