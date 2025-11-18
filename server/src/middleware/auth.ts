import { Elysia } from 'elysia';
import { supabase } from '../db/supabase';

export const authMiddleware = new Elysia()
  .derive(async ({ headers, set }) => {
    const authHeader = headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      set.status = 401;
      throw new Error('Unauthorized: Missing or invalid token');
    }

    const token = authHeader.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      set.status = 401;
      throw new Error('Unauthorized: Invalid token');
    }

    return { user };
  });

export const adminMiddleware = new Elysia()
    .use(authMiddleware)
    .derive(({ user, set }) => {
        if (user.role !== 'admin') {
            set.status = 403;
            throw new Error('Forbidden: requires admin privileges');
        }
        return { user };
    });
