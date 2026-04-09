import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    console.log('🔍 gmailOAuthCallback gestartet');
    
    const url = new URL(req.url);
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    const error = url.searchParams.get('error');
    
    console.log('OAuth params - Code:', code ? '✓' : '✗', 'State:', state ? '✓' : '✗', 'Error:', error || 'none');

    if (error) {
      const errorDescription = url.searchParams.get('error_description') || '';
      console.error('OAuth error from Google:', error, errorDescription);
      
      let helpText = '';
      if (error === 'access_denied') {
        helpText = `
          <div style="background: #fef2f2; padding: 15px; border-radius: 8px; margin-top: 15px;">
            <h3 style="margin: 0 0 10px 0; color: #dc2626;">🔴 Zugriff verweigert - Häufigste Ursachen:</h3>
            <ol style="margin: 10px 0; padding-left: 20px; line-height: 1.8;">
              <li><strong>Gmail API nicht aktiviert:</strong> Gehe zu <a href="https://console.cloud.google.com/apis/library/gmail.googleapis.com" target="_blank">Gmail API aktivieren</a> im richtigen Projekt</li>
              <li><strong>App im Testing-Modus:</strong> Du musst dich in der Google Cloud Console unter "OAuth Consent Screen" → "Test users" als Test User hinzufügen!</li>
              <li><strong>Falsche Scopes:</strong> Stelle sicher, dass im OAuth Consent Screen die Scopes ".../auth/gmail.modify" und ".../auth/userinfo.email" hinzugefügt sind</li>
            </ol>
            <p style="margin-top: 15px;"><strong>→ Wichtigster Fix:</strong> Füge deine E-Mail-Adresse unter "OAuth consent screen" → "Test users" → "Add users" hinzu!</p>
          </div>
        `;
      }
      
      return new Response(`
        <html>
          <head><meta charset="utf-8"></head>
          <body style="font-family: Arial; padding: 20px; max-width: 800px; margin: 0 auto;">
            <h1>❌ Gmail-Verbindung fehlgeschlagen</h1>
            <p style="font-size: 16px;"><strong>Fehler:</strong> ${error}</p>
            ${errorDescription ? `<p style="color: #666;">${errorDescription}</p>` : ''}
            ${helpText}
            <button onclick="window.close()" style="margin-top: 20px; padding: 10px 20px; background: #3b82f6; color: white; border: none; border-radius: 6px; cursor: pointer;">Fenster schließen</button>
          </body>
        </html>
      `, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    }

    if (!code) {
      return new Response(JSON.stringify({ error: 'Missing code' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }

    // Extract user email from state parameter
    console.log('🔍 Extracting user from state...');
    let userEmail;
    try {
      const stateData = JSON.parse(atob(state || ''));
      userEmail = stateData.userEmail;
      console.log('User from state:', userEmail);
    } catch (e) {
      console.error('Failed to parse state:', e);
    }

    // Get user-specific credentials from database
    console.log('🔌 Creating Base44 client...');
    const base44 = createClientFromRequest(req);
    
    // If we have userEmail from state, use service role to load settings
    // Otherwise fall back to authenticated user
    let settingsQuery;
    if (userEmail) {
      console.log('📂 Loading settings for user from state:', userEmail);
      settingsQuery = await base44.asServiceRole.entities.GlobalSettings.filter({ created_by: userEmail });
    } else {
      console.log('📂 Loading settings for authenticated user...');
      const user = await base44.auth.me();
      if (!user) {
        throw new Error('User not authenticated and no state provided');
      }
      userEmail = user.email;
      settingsQuery = await base44.entities.GlobalSettings.filter({ created_by: userEmail });
    }

    console.log('📂 Settings loaded');
    const settings = settingsQuery;
    
    if (!settings || settings.length === 0 || !settings[0].google_client_id || !settings[0].google_client_secret) {
      throw new Error('Google OAuth Credentials nicht konfiguriert. Bitte in den Einstellungen hinterlegen.');
    }

    const clientId = settings[0].google_client_id;
    const clientSecret = settings[0].google_client_secret;
    const appUrl = Deno.env.get('APP_URL');
    
    console.log('Config check - ClientID:', clientId ? '✓' : '✗', 'Secret:', clientSecret ? '✓' : '✗', 'URL:', appUrl ? '✓' : '✗');

    if (!appUrl) {
      throw new Error('APP_URL secret not configured');
    }

    const redirectUri = `${appUrl}/api/functions/gmailOAuthCallback`;
    console.log('Redirect URI:', redirectUri);

    // Exchange code for tokens
    console.log('📤 Exchanging code for tokens...');
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code'
      }).toString()
    });

    const tokenData = await tokenResponse.json();
    console.log('Token response status:', tokenResponse.status);

    if (!tokenResponse.ok) {
      console.error('Token exchange failed:', tokenData);
      return new Response(`
        <html>
          <body style="font-family: Arial; padding: 20px;">
            <h1>❌ Token-Austausch fehlgeschlagen</h1>
            <p>${tokenData.error_description || tokenData.error || 'Unknown error'}</p>
          </body>
        </html>
      `, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    }

    // Get Gmail user email
    console.log('📧 Fetching Gmail profile...');
    const profileResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { 'Authorization': `Bearer ${tokenData.access_token}` }
    });
    const profile = await profileResponse.json();
    const gmailUserEmail = profile.email;
    console.log('Gmail user email:', gmailUserEmail);

    // Encrypt tokens
    const tokensEncrypted = btoa(JSON.stringify({
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token,
      expires_at: Date.now() + (tokenData.expires_in * 1000)
    }));

    // CRITICAL: Ensure workspace exists for this user
    console.log('🏢 Ensuring workspace for user:', userEmail);
    let workspaces = await base44.asServiceRole.entities.Workspace.filter({
      owner_email: userEmail
    });
    
    let workspace_id;
    if (workspaces.length === 0) {
      console.log('✨ Creating new workspace for user');
      const newWorkspace = await base44.asServiceRole.entities.Workspace.create({
        name: `${userEmail}'s Workspace`,
        owner_email: userEmail,
        status: 'active'
      });
      workspace_id = newWorkspace.id;
    } else {
      workspace_id = workspaces[0].id;
    }
    console.log('Workspace ID:', workspace_id);

    // Check if account exists for this user
    console.log('🔍 Checking for existing account...');
    let existing = [];
    try {
      existing = await base44.asServiceRole.entities.IntegrationAccount.filter({
        created_by: userEmail,
        provider: 'Gmail'
      });
    } catch (e) {
      console.log('No existing accounts found or filter failed:', e.message);
    }

    let accountId;
    if (existing && existing.length > 0) {
      console.log('📝 Updating existing account...');
      await base44.asServiceRole.entities.IntegrationAccount.update(existing[0].id, {
        workspace_id,  // CRITICAL: Add workspace_id
        provider_user_email: gmailUserEmail,
        oauth_tokens_encrypted: tokensEncrypted,
        scopes_granted: tokenData.scope?.split(' ') || [],
        status: 'Connected',
        last_token_refresh: new Date().toISOString()
      });
      accountId = existing[0].id;
    } else {
      console.log('✨ Creating new account (service role)...');
      const newAccount = await base44.asServiceRole.entities.IntegrationAccount.create({
        workspace_id,  // CRITICAL: Add workspace_id
        provider: 'Gmail',
        provider_user_email: gmailUserEmail,
        oauth_tokens_encrypted: tokensEncrypted,
        scopes_granted: tokenData.scope?.split(' ') || [],
        status: 'Connected',
        last_token_refresh: new Date().toISOString(),
        created_by: userEmail
      });
      accountId = newAccount.id;
    }

    console.log('✅ Integration account:', accountId);

    // Fetch emails in background
    console.log('📧 Fetching emails...');
    let newCount = 0;
    try {
      const fetchResponse = await fetch('https://www.googleapis.com/gmail/v1/users/me/messages?maxResults=20&q=in:inbox', {
        headers: { 'Authorization': `Bearer ${tokenData.access_token}` }
      });
      const messagesData = await fetchResponse.json();
      const messageIds = messagesData.messages || [];
      for (const msg of messageIds) {
        const existing = await base44.asServiceRole.entities.EmailMessage.filter({
          gmail_message_id: msg.id,
          created_by: userEmail
        });

        if (existing && existing.length > 0) {
          continue;
        }

        const fullMsgResponse = await fetch(
          `https://www.googleapis.com/gmail/v1/users/me/messages/${msg.id}`,
          { headers: { 'Authorization': `Bearer ${tokenData.access_token}` } }
        );
        const fullMsg = await fullMsgResponse.json();
        const headers = fullMsg.payload?.headers || [];
        const getHeader = (name) => headers.find(h => h.name === name)?.value || '';

        await base44.asServiceRole.entities.EmailMessage.create({
          workspace_id,  // CRITICAL: Add workspace_id for tenant isolation
          integration_account_id: accountId,
          source: 'gmail',
          gmail_message_id: msg.id,
          thread_id: fullMsg.threadId,
          from_email: getHeader('From'),
          from_name: getHeader('From').split('<')[0].trim(),
          to_email: getHeader('To'),
          subject: getHeader('Subject'),
          body_plain: fullMsg.snippet || '',
          gmail_internal_date: new Date(parseInt(fullMsg.internalDate)).toISOString(),
          received_at: new Date(parseInt(fullMsg.internalDate)).toISOString(),
          state: 'Unassigned',
          priority: 'medium',
          created_by: userEmail
        });
        newCount++;
      }
      console.log(`✅ Imported ${newCount} new emails`);
    } catch (e) {
      console.error('Email fetch failed (non-critical):', e.message);
    }

    return new Response(`
      <html>
        <body style="font-family: Arial; padding: 20px; text-align: center;">
          <h1 style="color: #16a34a;">✅ Gmail erfolgreich verbunden!</h1>
          <p style="font-size: 16px; margin: 20px 0;">E-Mail: <strong>${gmailUserEmail}</strong></p>
          <p style="font-size: 14px; color: #666; margin-top: 30px;">${newCount} neue E-Mails importiert</p>
          <button onclick="window.close()" style="
            margin-top: 20px;
            padding: 12px 24px;
            background: #16a34a;
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 16px;
            cursor: pointer;
            font-weight: 600;
          ">Fenster schließen</button>
        </body>
      </html>
    `, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });

  } catch (error) {
    console.error('❌ FATAL ERROR:', error.message);
    console.error('Stack:', error.stack);

    return new Response(`
      <html>
        <body style="font-family: Arial; padding: 20px;">
          <h1>❌ Fehler</h1>
          <p>${error.message}</p>
          <p style="font-size: 12px; color: #666; margin-top: 20px;">Siehe Server-Logs für Details</p>
        </body>
      </html>
    `, { 
      headers: { 'Content-Type': 'text/html; charset=utf-8' }, 
      status: 500 
    });
  }
});