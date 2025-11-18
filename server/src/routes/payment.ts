import { Elysia, t } from 'elysia';
import { supabase } from '../db/supabase';

// This would be your actual server URL
const BUN_SERVER_URL = process.env.BUN_SERVER_URL || 'http://localhost:3000';

export const paymentRoutes = new Elysia({ prefix: '/payments' })
  // Endpoint to initiate a payment
  .post(
    '/initiate',
    async ({ body, set }) => {
      const { userId, amount, momoPhone, network } = body;

      // 1. Create a new payment record in your database
      const { data: paymentRecord, error: paymentError } = await supabase
        .from('payments')
        .insert({
          user_id: userId,
          amount: amount,
          status: 'pending',
          momo_phone: momoPhone,
          network: network,
        })
        .select()
        .single();

      if (paymentError) {
        set.status = 500;
        return { error: 'Failed to create payment record', details: paymentError.message };
      }

      // 2. Prepare the request for Hubtel's Checkout API
      const hubtelPayload = {
        items: [
          {
            name: 'WAEC Beast Mode Subscription',
            quantity: 1,
            unitPrice: amount,
            totalPrice: amount,
          },
        ],
        totalAmount: amount,
        description: 'One-time payment for full WASSCE prep access.',
        callbackUrl: `${BUN_SERVER_URL}/payments/webhook/hubtel`,
        returnUrl: 'waecbeastmode://payment/success', // Deep link for app
        cancellationUrl: 'waecbeastmode://payment/cancelled', // Deep link for app
        clientReference: paymentRecord.id, // Use our payment ID as the reference
        customerMsisdn: momoPhone,
      };

      try {
        // 3. Call Hubtel API to get the checkout URL
        const response = await fetch('https://api.hubtel.com/v2/pos/onlinecheckout/items/initiate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Basic ${btoa(process.env.HUBTEL_API_KEY + ':' + process.env.HUBTEL_MERCHANT_ACCOUNT_NO)}`
          },
          body: JSON.stringify(hubtelPayload),
        });

        const hubtelResponse = await response.json();

        if (!response.ok || hubtelResponse.status !== 'Success') {
          set.status = 502; // Bad Gateway
          return { error: 'Failed to initiate payment with Hubtel', details: hubtelResponse };
        }

        // 4. Update our payment record with Hubtel's reference
        await supabase
          .from('payments')
          .update({ hubtel_ref: hubtelResponse.data.checkoutId })
          .eq('id', paymentRecord.id);

        return { checkoutUrl: hubtelResponse.data.checkoutUrl };

      } catch (e: any) {
        set.status = 500;
        return { error: 'Internal server error during Hubtel request', details: e.message };
      }
    },
    {
      body: t.Object({
        userId: t.String(),
        amount: t.Number(),
        momoPhone: t.String(),
        network: t.String(),
      }),
    }
  )
  // Hubtel sends a POST request to this endpoint after a payment status changes
  .post('/webhook/hubtel', async ({ body, set }) => {
    console.log('Received Hubtel Webhook:', body);

    // TODO: Implement Hubtel Webhook Verification
    // 1. Get the signature from the request headers.
    // 2. Re-calculate the signature using your Hubtel secret.
    // 3. Compare the signatures. If they don't match, ignore the request.

    const { Status, Data } = body as any;
    const clientReference = Data?.ClientReference;

    if (!clientReference) {
        set.status = 400;
        return { error: 'ClientReference not found in webhook payload' };
    }

    if (Status === 'Success') {
      // Payment was successful
      // 1. Find the payment record using the clientReference
      const { data: payment, error: findError } = await supabase
        .from('payments')
        .select('id, user_id, status')
        .eq('id', clientReference)
        .single();

      if (findError || !payment) {
        set.status = 404;
        return { error: 'Payment record not found' };
      }

      // Avoid reprocessing a completed payment
      if (payment.status === 'success') {
        return { message: 'Payment already processed' };
      }

      // 2. Update the payment status to 'success'
      const { error: updatePaymentError } = await supabase
        .from('payments')
        .update({ status: 'success' })
        .eq('id', clientReference);
      
      if (updatePaymentError) {
        set.status = 500;
        return { error: 'Failed to update payment status' };
      }

      // 3. Update the user's 'paid' status to true
      const { error: updateUserError } = await supabase
        .from('users')
        .update({ paid: true })
        .eq('id', payment.user_id);

      if (updateUserError) {
        // This is a critical issue. The payment is processed but the user didn't get access.
        // Needs monitoring/alerting.
        console.error(`CRITICAL: Failed to grant access to user ${payment.user_id} after successful payment ${clientReference}`);
        set.status = 500;
        return { error: 'Failed to update user account' };
      }

      console.log(`Successfully processed payment for user ${payment.user_id}`);
    } else {
      // Handle other statuses like 'Failed', 'Cancelled'
      await supabase
        .from('payments')
        .update({ status: Status.toLowerCase() })
        .eq('id', clientReference);
    }

    // Respond to Hubtel to acknowledge receipt
    return { message: 'Webhook received' };
  });
