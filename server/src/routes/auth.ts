import { Elysia, t } from 'elysia';
import { supabase } from '../db/supabase';

const GHANA_PHONE_REGEX = /^\+233[2-9][0-9]{8}$/;

export const authRoutes = new Elysia({ prefix: '/auth' })
  .post(
    '/otp',
    async ({ body, set }) => {
      const { phone } = body;

      if (!GHANA_PHONE_REGEX.test(phone)) {
        set.status = 400;
        return { error: 'Invalid Ghana phone number format. Must be +233XXXXXXXXX.' };
      }

      const { data, error } = await supabase.auth.signInWithOtp({
        phone,
      });

      if (error) {
        set.status = 500;
        return { error: error.message };
      }

      set.status = 200;
      return { message: 'OTP sent successfully.' };
    },
    {
      body: t.Object({
        phone: t.String(),
      }),
    }
  )
  .post(
    '/verify',
    async ({ body, set }) => {
      const { phone, token } = body;

      const { data, error } = await supabase.auth.verifyOtp({
        phone,
        token,
        type: 'sms',
      });

      if (error) {
        set.status = 401;
        return { error: 'Invalid OTP or phone number.' };
      }

      // The user is now signed in, and data.session contains the session object.
      return { session: data.session };
    },
    {
      body: t.Object({
        phone: t.String(),
        token: t.String(),
      }),
    }
  );