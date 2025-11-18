import { supabase } from '../db/supabase';
import { generateDailySetForUser } from '../services/questionService';
import { sendPushNotification } from '../utils/push';
import { sendSms } from '../utils/sms';

export async function sendDailyJob() {
  console.log('Running daily job to generate question sets...');

  const today = new Date().toISOString().split('T')[0];

  // 1. Get all paid users who do NOT have a daily set for today
  const { data: users, error: usersError } = await supabase
    .from('users')
    .select(`
      id,
      name,
      phone,
      push_token,
      streak,
      daily_sets ( id )
    `)
    .eq('paid', true)
    .eq('daily_sets.date', today);

  if (usersError) {
    console.error('Error fetching users:', usersError.message);
    return;
  }

  // Filter out users who already have a set for today
  const usersToProcess = users.filter(u => u.daily_sets.length === 0);

  console.log(`Found ${usersToProcess.length} users to process.`);

  // 2. Process each user
  for (const user of usersToProcess) {
    try {
      console.log(`Processing user ${user.id}...`);
      await generateDailySetForUser(user.id);

      // 3. Send notifications
      const message = `Your 10 questions for today are ready! Your current streak is ${user.streak}🔥. Keep it going!`;

      if (user.push_token) {
        await sendPushNotification({
          to: user.push_token,
          body: message,
        });
      }

      if (user.phone) {
        await sendSms({
          to: user.phone,
          message: message,
        });
      }
      console.log(`Successfully processed and notified user ${user.id}`);

    } catch (error: any) {
      console.error(`Failed to process user ${user.id}:`, error.message);
    }
  }

  console.log('Daily job completed.');
}

// To run this job, you would set up a cron job that executes this script.
// For example, using Bun: `bun run server/src/jobs/run-daily-job.ts`
// And the cron command would be: `0 6 * * * cd /path/to/project && /path/to/bun run server/src/jobs/run-daily-job.ts`
