import { Elysia } from 'elysia';
import { authRoutes } from './routes/auth';
import { dailyRoutes } from './routes/daily';
import { paymentRoutes } from './routes/payment';
import { userRoutes } from './routes/user';
import { questionRoutes } from './routes/questions';
import { adminRoutes } from './routes/admin';

const app = new Elysia()
  .get('/', () => 'WAEC Beast Mode Backend is running!')
  .use(authRoutes)
  .use(dailyRoutes)
  .use(paymentRoutes)
  .use(userRoutes)
  .use(questionRoutes)
  .use(adminRoutes)
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
