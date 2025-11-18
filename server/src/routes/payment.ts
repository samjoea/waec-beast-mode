import { Elysia } from 'elysia';

export const paymentRoutes = new Elysia()
  .post('/webhook/hubtel', () => 'Hubtel webhook endpoint')
  .post('/payment/initiate', () => 'Initiate payment endpoint');
