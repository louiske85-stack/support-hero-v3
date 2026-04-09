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
    const appId = Deno.env.get('BASE44_APP_ID') || '';

    const body = await req.json().catch(() => ({}));
    const priceId = body.priceId || Deno.env.get('STRIPE_DEFAULT_PRICE_ID');
    const quantity = Number(body.quantity || 1);
    const mode = body.mode === 'payment' ? 'payment' : 'subscription';

    if (!priceId) {
      return Response.json({ error: 'Missing priceId' }, { status: 400 });
    }

    const session = await stripe.checkout.sessions.create({
      mode,
      line_items: [
        { price: priceId, quantity }
      ],
      customer_email: user.email,
      success_url: `${appUrl}?checkout=success`,
      cancel_url: `${appUrl}?checkout=cancel`,
      allow_promotion_codes: true,
      metadata: { base44_app_id: appId }
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error('stripeCreateCheckoutSession error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});