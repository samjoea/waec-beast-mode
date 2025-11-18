import { Elysia } from 'elysia';
import { authRoutes } from './routes/auth';
import { dailyRoutes } from './routes/daily';

const app = new Elysia()
  .get('/', () => 'WAEC Beast Mode Backend is running!')
  .use(authRoutes)
  .use(dailyRoutes)
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
