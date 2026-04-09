import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@14.25.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  const sig = req.headers.get('stripe-signature');
  const whSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');

  let event;
  try {
    const body = await req.text();
    event = await stripe.webhooks.constructEventAsync(body, sig, whSecret);
  } catch (err) {
    console.error('Webhook signature verification failed.', err.message);
    return Response.json({ error: 'Invalid signature' }, { status: 400 });
  }

  try {
    const base44 = createClientFromRequest(req);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const customerId = session.customer;
      const email = session.customer_details?.email || session.customer_email;

      if (email && customerId) {
        // Find user by email and save stripe_customer_id
        const users = await base44.asServiceRole.entities.User.filter({ email });
        if (users?.length) {
          const u = users[0];
          await base44.asServiceRole.entities.User.update(u.id, { stripe_customer_id: String(customerId) });
          console.log('Saved stripe_customer_id to user', u.id);
        } else {
          console.warn('No user found for email', email);
        }
      }
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error('stripeWebhook error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});