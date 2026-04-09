import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { draft_id, integration_account_id } = await req.json();

    console.log('📤 Sending Gmail draft:', draft_id);

    // Get integration account and decrypt tokens
    const account = await base44.entities.IntegrationAccount.get(integration_account_id);
    if (!account) {
      throw new Error('Integration account not found');
    }

    const tokens = JSON.parse(atob(account.oauth_tokens_encrypted));
    const accessToken = tokens.access_token;

    // Send draft via Gmail API
    const sendResponse = await fetch(`https://www.googleapis.com/gmail/v1/users/me/drafts/send`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: draft_id
      })
    });

    if (!sendResponse.ok) {
      const errorData = await sendResponse.json();
      console.error('Gmail API error:', errorData);
      throw new Error(`Gmail API error: ${errorData.error?.message || 'Unknown error'}`);
    }

    const sentData = await sendResponse.json();
    console.log('✅ Draft sent, message ID:', sentData.id);

    // Log success (optional)
    try {
      await base44.entities.IntegrationLog.create({
        provider: 'Gmail',
        event_type: 'draft_sent',
        status: 'success',
        details: {
          draft_id: draft_id,
          message_id: sentData.id,
          thread_id: sentData.threadId
        }
      });
    } catch (e) {
      console.log('Could not log event:', e.message);
    }

    return Response.json({
      success: true,
      message_id: sentData.id,
      thread_id: sentData.threadId
    });

  } catch (error) {
    console.error('❌ Error sending draft:', error.message);
    return Response.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
});