import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@14.25.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const appUrl = Deno.env.get('APP_URL') || 'http://localhost:3000';

    if (!user.stripe_customer_id) {
      return Response.json({ error: 'Kein Stripe-Kunde verknüpft. Bitte zuerst Checkout durchführen.' }, { status: 400 });
    }

    const portal = await stripe.billingPortal.sessions.create({
      customer: user.stripe_customer_id,
      return_url: appUrl
    });

    return Response.json({ url: portal.url });
  } catch (error) {
    console.error('stripeCreateBillingPortal error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});