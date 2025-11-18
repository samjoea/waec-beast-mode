import { Elysia } from 'elysia';

export const adminRoutes = new Elysia()
  .get('/admin/users', () => 'Get all users endpoint')
  .post('/admin/refund/:userId', ({ params: { userId } }) => `Process refund for user ${userId}`);
