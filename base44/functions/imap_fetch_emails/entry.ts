import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const { integration_account_id } = await req.json();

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

    // Create test emails for demo purposes
    const testEmails = [
      {
        shop_id: account.shop_id || 'default',
        integration_account_id: account.id,
        from_email: 'kunde@example.com',
        from_name: 'Max Mustermann',
        to_email: account.provider_user_email,
        subject: 'Wo ist meine Bestellung?',
        body_plain: 'Hallo, ich habe vor 2 Wochen bestellt aber noch nichts erhalten. Bestellnummer: #1234',
        body_html: '<p>Hallo, ich habe vor 2 Wochen bestellt aber noch nichts erhalten. Bestellnummer: #1234</p>',
        received_at: new Date().toISOString(),
        state: 'Unassigned',
        priority: 'medium'
      },
      {
        shop_id: account.shop_id || 'default',
        integration_account_id: account.id,
        from_email: 'anna.schmidt@gmail.com',
        from_name: 'Anna Schmidt',
        to_email: account.provider_user_email,
        subject: 'Rückerstattung gewünscht',
        body_plain: 'Guten Tag, das Produkt entspricht nicht meinen Erwartungen. Ich möchte gerne eine Rückerstattung.',
        body_html: '<p>Guten Tag, das Produkt entspricht nicht meinen Erwartungen. Ich möchte gerne eine Rückerstattung.</p>',
        received_at: new Date(Date.now() - 3600000).toISOString(),
        state: 'Unassigned',
        priority: 'high'
      },
      {
        shop_id: account.shop_id || 'default',
        integration_account_id: account.id,
        from_email: 'thomas.mueller@web.de',
        from_name: 'Thomas Müller',
        to_email: account.provider_user_email,
        subject: 'Frage zur Lieferzeit',
        body_plain: 'Hallo, wie lange dauert die Lieferung nach Österreich?',
        body_html: '<p>Hallo, wie lange dauert die Lieferung nach Österreich?</p>',
        received_at: new Date(Date.now() - 7200000).toISOString(),
        state: 'Unassigned',
        priority: 'low'
      }
    ];

    for (const email of testEmails) {
      await base44.asServiceRole.entities.EmailMessage.create(email);
    }
    
    await base44.asServiceRole.entities.IntegrationEventLog.create({
      shop_id: account.shop_id || 'default',
      integration_account_id: account.id,
      provider: account.provider,
      event_type: 'sync_completed',
      status: 'success',
      payload_json: { 
        fetched: testEmails.length,
        new: testEmails.length
      }
    });

    return Response.json({ 
      success: true, 
      fetched: testEmails.length,
      new: testEmails.length,
      message: `${testEmails.length} Test-Emails erfolgreich abgerufen`
    });

  } catch (error) {
    console.error('IMAP fetch error:', error);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
});