import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { to, subject, body_text, body_html, thread_id, integration_account_id } = await req.json();

    console.log('📝 Creating Gmail draft...');
    console.log('To:', to, 'Subject:', subject);

    // Get integration account and decrypt tokens
    const account = await base44.entities.IntegrationAccount.get(integration_account_id);
    if (!account) {
      throw new Error('Integration account not found');
    }

    const tokens = JSON.parse(atob(account.oauth_tokens_encrypted));
    const accessToken = tokens.access_token;

    // Build email message in RFC 2822 format
    const messageParts = [
      `To: ${to}`,
      `Subject: ${subject}`,
      'Content-Type: text/plain; charset=UTF-8',
      '',
      body_text
    ];

    if (thread_id) {
      messageParts.splice(2, 0, `In-Reply-To: ${thread_id}`);
      messageParts.splice(3, 0, `References: ${thread_id}`);
    }

    const rawMessage = messageParts.join('\r\n');
    const encodedMessage = btoa(unescape(encodeURIComponent(rawMessage)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    // Create draft via Gmail API
    const draftResponse = await fetch('https://www.googleapis.com/gmail/v1/users/me/drafts', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: {
          raw: encodedMessage,
          threadId: thread_id || undefined
        }
      })
    });

    if (!draftResponse.ok) {
      const errorData = await draftResponse.json();
      console.error('Gmail API error:', errorData);
      throw new Error(`Gmail API error: ${errorData.error?.message || 'Unknown error'}`);
    }

    const draftData = await draftResponse.json();
    console.log('✅ Draft created:', draftData.id);

    // Log success (optional)
    try {
      await base44.entities.IntegrationLog.create({
        provider: 'Gmail',
        event_type: 'draft_created',
        status: 'success',
        details: {
          draft_id: draftData.id,
          to: to,
          subject: subject
        }
      });
    } catch (e) {
      console.log('Could not log event:', e.message);
    }

    return Response.json({
      success: true,
      draft_id: draftData.id,
      message_id: draftData.message?.id
    });

  } catch (error) {
    console.error('❌ Error creating draft:', error.message);
    return Response.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
});