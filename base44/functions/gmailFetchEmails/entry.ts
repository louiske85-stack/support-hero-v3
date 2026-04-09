import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { integration_account_id } = body;

    // Get integration account
    console.log('Fetching integration account:', integration_account_id);
    let integrationAccount;
    try {
      integrationAccount = await base44.entities.IntegrationAccount.get(integration_account_id);
    } catch (e) {
      console.error('Failed to fetch account:', e.message);
      return Response.json({ error: 'Integration account not found: ' + e.message }, { status: 404 });
    }

    if (!integrationAccount) {
      return Response.json({ error: 'Integration account not found' }, { status: 404 });
    }

    console.log('Account found:', integrationAccount.provider_user_email);
    
    // CRITICAL: Get workspace_id from integration account
    const workspace_id = integrationAccount.workspace_id;
    if (!workspace_id) {
      return Response.json({ error: 'Integration account has no workspace_id - run migration first' }, { status: 400 });
    }
    console.log('Workspace ID:', workspace_id);
    
    // Decrypt tokens
    let tokens;
    try {
      tokens = JSON.parse(atob(integrationAccount.oauth_tokens_encrypted));
    } catch (e) {
      console.error('Failed to decrypt tokens:', e.message);
      return Response.json({ error: 'Invalid account tokens' }, { status: 400 });
    }

    const accessToken = tokens.access_token;
    console.log('Access token ready');

    // Fetch recent emails
    console.log('Fetching messages from Gmail...');
    const messagesResponse = await fetch(
      'https://www.googleapis.com/gmail/v1/users/me/messages?maxResults=20&q=in:inbox',
      {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      }
    );

    if (!messagesResponse.ok) {
      const error = await messagesResponse.text();
      console.error('Gmail API error:', messagesResponse.status, error);
      throw new Error(`Gmail API error: ${messagesResponse.status} - ${error}`);
    }

    const messagesData = await messagesResponse.json();
    const messageIds = messagesData.messages || [];

    let newCount = 0;
    let duplicateCount = 0;

    // Fetch each message
    for (const msg of messageIds) {
      // Check if already exists (SCOPED to workspace + gmail_message_id)
      const existing = await base44.asServiceRole.entities.EmailMessage.filter({
        gmail_message_id: msg.id,
        workspace_id
      });

      if (existing && existing.length > 0) {
        duplicateCount++;
        continue;
      }

      // Fetch full message
      const fullMsgResponse = await fetch(
        `https://www.googleapis.com/gmail/v1/users/me/messages/${msg.id}`,
        {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        }
      );

      const fullMsg = await fullMsgResponse.json();
      const headers = fullMsg.payload?.headers || [];
      
      const getHeader = (name) => headers.find(h => h.name === name)?.value || '';

      // CRITICAL: Create email with workspace_id + integration_account_id
      await base44.asServiceRole.entities.EmailMessage.create({
        workspace_id,  // CRITICAL for tenant isolation
        integration_account_id,  // CRITICAL for source tracking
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
        priority: 'medium'
      });

      newCount++;
    }

    // Success - no logging needed

    return Response.json({
      success: true,
      new_emails: newCount,
      duplicate_emails: duplicateCount,
      total_processed: messageIds.length
    });
  } catch (error) {
    console.error('❌ Gmail fetch emails error:', error.message);
    console.error('Stack:', error.stack);
    return Response.json({ 
      error: error.message,
      type: error.name
    }, { status: 500 });
  }
});