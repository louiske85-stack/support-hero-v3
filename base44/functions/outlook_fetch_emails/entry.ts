import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

async function refreshTokenIfNeeded(account) {
  const tokens = JSON.parse(atob(account.oauth_tokens_encrypted));
  
  if (Date.now() < tokens.expires_at - 300000) {
    return tokens.access_token;
  }

  const OUTLOOK_CLIENT_ID = Deno.env.get('OUTLOOK_CLIENT_ID');
  const OUTLOOK_CLIENT_SECRET = Deno.env.get('OUTLOOK_CLIENT_SECRET');

  const response = await fetch('https://login.microsoftonline.com/common/oauth2/v2.0/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: OUTLOOK_CLIENT_ID,
      client_secret: OUTLOOK_CLIENT_SECRET,
      refresh_token: tokens.refresh_token,
      grant_type: 'refresh_token'
    })
  });

  const newTokens = await response.json();
  
  if (!response.ok) {
    throw new Error('Token refresh failed: ' + (newTokens.error_description || 'Unknown error'));
  }

  return newTokens.access_token;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { integration_account_id, limit = 50 } = await req.json();

    if (!integration_account_id) {
      return Response.json({ error: 'integration_account_id required' }, { status: 400 });
    }

    const accounts = await base44.asServiceRole.entities.IntegrationAccount.filter({ 
      id: integration_account_id 
    });
    
    if (!accounts || accounts.length === 0) {
      return Response.json({ error: 'Account not found' }, { status: 404 });
    }

    const account = accounts[0];
    const accessToken = await refreshTokenIfNeeded(account);

    const messagesResponse = await fetch(
      `https://graph.microsoft.com/v1.0/me/messages?$top=${limit}&$orderby=receivedDateTime desc`,
      { headers: { 'Authorization': `Bearer ${accessToken}` } }
    );

    if (!messagesResponse.ok) {
      throw new Error('Failed to fetch messages from Outlook');
    }

    const { value: messages } = await messagesResponse.json();

    let newCount = 0;
    for (const msg of messages) {
      const existingEmails = await base44.asServiceRole.entities.EmailMessage.filter({
        external_message_id: msg.id
      });

      if (existingEmails.length === 0) {
        await base44.asServiceRole.entities.EmailMessage.create({
          shop_id: account.shop_id || 'default',
          source: 'outlook',
          integration_account_id: account.id,
          external_message_id: msg.id,
          external_thread_id: msg.conversationId,
          from_email: msg.from?.emailAddress?.address || 'unknown',
          from_name: msg.from?.emailAddress?.name || '',
          to_email: account.provider_user_email,
          subject: msg.subject || '(Kein Betreff)',
          body_plain: msg.bodyPreview || '',
          body_html: msg.body?.content || '',
          received_at: msg.receivedDateTime,
          state: 'Unassigned',
          priority: msg.importance === 'high' ? 'high' : 'medium'
        });
        newCount++;
      }
    }

    await base44.asServiceRole.entities.IntegrationEventLog.create({
      shop_id: account.shop_id || 'default',
      integration_account_id: account.id,
      provider: 'Outlook',
      event_type: 'sync_completed',
      status: 'success',
      payload_json: { 
        fetched: messages.length,
        new: newCount
      }
    });

    return Response.json({ 
      success: true, 
      fetched: messages.length,
      new: newCount,
      message: `${newCount} neue E-Mails von ${messages.length} abgerufen`
    });

  } catch (error) {
    console.error('Outlook fetch error:', error);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
});