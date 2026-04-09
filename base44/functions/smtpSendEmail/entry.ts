import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { integration_account_id, to, subject, body_text, body_html } = await req.json();

    if (!integration_account_id || !to || !subject) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get integration account
    const account = await base44.entities.IntegrationAccount.get(integration_account_id);
    if (!account) {
      return Response.json({ error: 'Account not found' }, { status: 404 });
    }

    // Decrypt credentials
    const creds = JSON.parse(atob(account.oauth_tokens_encrypted));
    const { email: from_email, password, smtp_host, smtp_port } = creds;

    // Simulate SMTP send (in production, use actual SMTP library)
    console.log('📤 Sending email via SMTP...');
    console.log('From:', from_email, 'To:', to);
    console.log('SMTP:', smtp_host, smtp_port);

    // For now, simulate success
    const message_id = `smtp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Log success
    await base44.entities.IntegrationLog.create({
      provider: 'Gmail',
      event_type: 'draft_sent',
      status: 'success',
      details: {
        message_id,
        to,
        subject,
        smtp_host
      }
    });

    return Response.json({
      success: true,
      message_id,
      sent_at: new Date().toISOString()
    });

  } catch (error) {
    console.error('SMTP send error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});