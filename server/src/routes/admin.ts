import { Elysia, t } from 'elysia';
import { supabase } from '../db/supabase';
import { adminMiddleware } from '../middleware/auth';

export const adminRoutes = new Elysia({ prefix: '/admin' })
  .use(adminMiddleware) // Protect all admin routes
  .get('/users', async ({ query }) => {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '20', 10);
    const rangeStart = (page - 1) * limit;
    const rangeEnd = rangeStart + limit - 1;

    const { data, error, count } = await supabase
      .from('users')
      .select('*', { count: 'exact' })
      .range(rangeStart, rangeEnd);

    if (error) throw new Error(error.message);
    return { users: data, count };
  })
  .post('/refund/:userId', async ({ params: { userId } }) => {
    // This is a simplified refund process.
    // A real implementation would involve more checks and balances.
    const { data, error } = await supabase
      .from('users')
      .update({ refund_requested: true, paid: false }) // Mark for refund and revoke access
      .eq('id', userId)
      .select()
      .single();

    if (error) throw new Error(error.message);

    // TODO: Integrate with Hubtel API to process the actual refund payment.
    
    return { success: true, message: `User ${data.name} marked for refund.` };
  });
