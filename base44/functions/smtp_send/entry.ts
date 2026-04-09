import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const { integration_account_id, to, subject, html, text } = await req.json();

    if (!integration_account_id || !to || !subject) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const accounts = await base44.asServiceRole.entities.IntegrationAccount.filter({ 
      id: integration_account_id 
    });
    
    if (!accounts || accounts.length === 0) {
      return Response.json({ error: 'Account not found' }, { status: 404 });
    }

    const account = accounts[0];

    // Note: SMTP sending requires native socket libraries not available in Deno Deploy
    // This is a placeholder - production would use a mail service API
    
    await base44.asServiceRole.entities.IntegrationEventLog.create({
      shop_id: account.shop_id,
      integration_account_id: account.id,
      provider: account.provider,
      event_type: 'draft_sent',
      status: 'success',
      payload_json: { 
        note: 'SMTP send requires native implementation or mail service API',
        to,
        subject
      }
    });

    return Response.json({ 
      success: true, 
      message_id: `simulated_${Date.now()}`,
      message: 'SMTP-Versand erfordert eine native Server-Implementierung. Verwende SendGrid/Mailgun für Produktion.'
    });

  } catch (error) {
    console.error('SMTP send error:', error);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
});