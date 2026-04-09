import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const shopId = user.shop_id || user.id;
    const clientId = Deno.env.get('GOOGLE_CLIENT_ID');
    const redirectUri = `${Deno.env.get('APP_URL')}/api/functions/gmailOAuthCallback`;

    const scopes = [
      'https://www.googleapis.com/auth/gmail.readonly',
      'https://www.googleapis.com/auth/gmail.modify'
    ];

    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', clientId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', scopes.join(' '));
    authUrl.searchParams.set('access_type', 'offline');
    authUrl.searchParams.set('state', shopId);
    authUrl.searchParams.set('prompt', 'select_account');

    // Log event
    await base44.asServiceRole.entities.IntegrationEventLog.create({
      shop_id: shopId,
      provider: 'Gmail',
      event_type: 'CONNECT_CLICK',
      status: 'success',
      payload_json: { redirect_uri: redirectUri }
    });

    return Response.json({ authUrl: authUrl.toString() });
  } catch (error) {
    console.error('Gmail OAuth connect error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});