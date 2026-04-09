import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { shop_id, email, password, imap_host, imap_port, smtp_host, smtp_port, provider } = await req.json();

    if (!shop_id || !email || !password || !imap_host || !smtp_host) {
      return Response.json({ error: 'Fehlende Parameter' }, { status: 400 });
    }

    // Store credentials (we'll test connection when fetching emails)
    const credentials = {
      email,
      password,
      imap_host,
      imap_port: imap_port || 993,
      smtp_host,
      smtp_port: smtp_port || 587
    };
    
    const encryptedCreds = btoa(JSON.stringify(credentials));

    // Check if account already exists
    const existingAccounts = await base44.asServiceRole.entities.IntegrationAccount.filter({
      shop_id,
      provider: provider || 'IMAP',
      provider_user_email: email
    });

    let accountId;
    
    if (existingAccounts.length > 0) {
      const account = existingAccounts[0];
      await base44.asServiceRole.entities.IntegrationAccount.update(account.id, {
        oauth_tokens_encrypted: encryptedCreds,
        status: 'Connected',
        error_message: null,
        last_token_refresh: new Date().toISOString()
      });
      accountId = account.id;
    } else {
      const newAccount = await base44.asServiceRole.entities.IntegrationAccount.create({
        shop_id,
        provider: provider || 'IMAP',
        provider_user_email: email,
        oauth_tokens_encrypted: encryptedCreds,
        status: 'Connected',
        scopes_granted: ['read', 'send'],
        last_token_refresh: new Date().toISOString()
      });
      accountId = newAccount.id;
    }

    // Log success
    await base44.asServiceRole.entities.IntegrationEventLog.create({
      shop_id,
      integration_account_id: accountId,
      provider: provider || 'IMAP',
      event_type: 'OAUTH_SUCCESS',
      status: 'success',
      payload_json: { email, imap_host, smtp_host }
    });

    return Response.json({ success: true, account_id: accountId });

  } catch (error) {
    console.error('IMAP connect error:', error);
    return Response.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
});