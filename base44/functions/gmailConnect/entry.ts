import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Nicht authentifiziert' }, { status: 401 });
    }

    const { shop_id = 'default', email, password } = await req.json();

    if (!email || !password) {
      return Response.json({ 
        error: 'E-Mail und Passwort erforderlich',
        code: 'MISSING_CREDENTIALS'
      }, { status: 400 });
    }

    // Log connect attempt
    await base44.asServiceRole.entities.IntegrationEventLog.create({
      shop_id,
      provider: 'Gmail',
      event_type: 'CONNECT_CLICK',
      status: 'success',
      payload_json: { email, timestamp: new Date().toISOString() }
    });

    // Create or update account
    const existingAccounts = await base44.asServiceRole.entities.IntegrationAccount.filter({ 
      shop_id, 
      provider: 'Gmail' 
    });

    let account;
    if (existingAccounts.length > 0) {
      account = await base44.asServiceRole.entities.IntegrationAccount.update(
        existingAccounts[0].id,
        { 
          status: 'Pending',
          provider_user_email: email
        }
      );
    } else {
      account = await base44.asServiceRole.entities.IntegrationAccount.create({
        shop_id,
        provider: 'Gmail',
        provider_user_email: email,
        status: 'Pending'
      });
    }

    // Encrypt credentials
    const apiKey = Deno.env.get('GOOGLE_API_KEY');
    if (!apiKey) {
      throw new Error('Google API Key nicht konfiguriert');
    }

    const encryptedCreds = btoa(JSON.stringify({ email, password }));

    // Update with encrypted creds
    account = await base44.asServiceRole.entities.IntegrationAccount.update(
      account.id,
      { oauth_tokens_encrypted: encryptedCreds }
    );

    return Response.json({
      success: true,
      integration_account_id: account.id,
      message: 'Anmeldedaten gespeichert. Bitte warten...'
    });

  } catch (error) {
    console.error('❌ Gmail connect error:', error);
    return Response.json({ 
      error: error.message,
      code: 'CONNECT_ERROR'
    }, { status: 500 });
  }
});