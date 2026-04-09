import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const url = new URL(req.url);
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    const error = url.searchParams.get('error');

    console.log('🔵 Outlook callback:', { hasCode: !!code, state, error });

    if (error) {
      return new Response(`
        <html>
          <body>
            <h1>Outlook Verbindung fehlgeschlagen</h1>
            <p>Fehler: ${error}</p>
            <script>
              window.opener?.postMessage({ type: 'outlook_error', error: '${error}' }, '*');
              setTimeout(() => window.close(), 3000);
            </script>
          </body>
        </html>
      `, { headers: { 'Content-Type': 'text/html' } });
    }

    if (!code || !state) {
      return Response.json({ error: 'Missing code or state' }, { status: 400 });
    }

    const shop_id = state;

    // Load Outlook credentials
    const settings = await base44.asServiceRole.entities.GlobalSettings.filter({ shop_id: 'default' });
    
    if (!settings || settings.length === 0 || !settings[0].outlook_credentials) {
      console.error('❌ No Outlook credentials found');
      return Response.json({ error: 'Outlook not configured' }, { status: 500 });
    }

    const creds = JSON.parse(atob(settings[0].outlook_credentials));
    const { client_id, client_secret, redirect_uri } = creds;

    console.log('🔵 Exchanging code for token...');

    // Exchange code for token
    const tokenResponse = await fetch('https://login.microsoftonline.com/common/oauth2/v2.0/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id,
        client_secret,
        code,
        redirect_uri,
        grant_type: 'authorization_code'
      })
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok) {
      console.error('❌ Token error:', tokenData);
      throw new Error(tokenData.error_description || 'Token exchange failed');
    }

    console.log('✅ Token received, fetching profile...');

    // Get user profile
    const profileResponse = await fetch('https://graph.microsoft.com/v1.0/me', {
      headers: { 'Authorization': `Bearer ${tokenData.access_token}` }
    });

    const profile = await profileResponse.json();
    const userEmail = profile.mail || profile.userPrincipalName;

    console.log('✅ Profile:', userEmail);

    // Encrypt tokens
    const tokensEncrypted = btoa(JSON.stringify({
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token,
      expires_at: Date.now() + (tokenData.expires_in * 1000)
    }));

    // Check for existing account
    const existing = await base44.asServiceRole.entities.IntegrationAccount.filter({
      shop_id,
      provider: 'Outlook',
      provider_user_email: userEmail
    });

    let accountId;
    if (existing && existing.length > 0) {
      // Update
      await base44.asServiceRole.entities.IntegrationAccount.update(existing[0].id, {
        oauth_tokens_encrypted: tokensEncrypted,
        scopes_granted: tokenData.scope?.split(' ') || [],
        status: 'Connected',
        last_token_refresh: new Date().toISOString()
      });
      accountId = existing[0].id;
      console.log('✅ Updated existing account:', accountId);
    } else {
      // Create
      const newAccount = await base44.asServiceRole.entities.IntegrationAccount.create({
        shop_id,
        provider: 'Outlook',
        provider_user_email: userEmail,
        oauth_tokens_encrypted: tokensEncrypted,
        scopes_granted: tokenData.scope?.split(' ') || [],
        status: 'Connected',
        last_token_refresh: new Date().toISOString()
      });
      accountId = newAccount.id;
      console.log('✅ Created new account:', accountId);
    }

    // Log success
    await base44.asServiceRole.entities.IntegrationEventLog.create({
      shop_id,
      integration_account_id: accountId,
      provider: 'Outlook',
      event_type: 'OAUTH_SUCCESS',
      status: 'success',
      payload_json: { email: userEmail }
    });

    return new Response(`
      <html>
        <body>
          <h1>✅ Outlook erfolgreich verbunden!</h1>
          <p>E-Mail: ${userEmail}</p>
          <script>
            window.opener?.postMessage({ 
              type: 'outlook_connected',
              accountId: '${accountId}'
            }, '*');
            setTimeout(() => window.close(), 1500);
          </script>
        </body>
      </html>
    `, { headers: { 'Content-Type': 'text/html' } });

  } catch (error) {
    console.error('❌ Outlook callback error:', error);
    return new Response(`
      <html>
        <body>
          <h1>❌ Fehler bei Outlook-Verbindung</h1>
          <p>${error.message}</p>
          <script>setTimeout(() => window.close(), 3000);</script>
        </body>
      </html>
    `, { headers: { 'Content-Type': 'text/html' } });
  }
});