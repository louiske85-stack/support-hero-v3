import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { integration_account_id, limit = 20 } = await req.json();

    if (!integration_account_id) {
      return Response.json({ error: 'integration_account_id required' }, { status: 400 });
    }

    // Get integration account
    const account = await base44.entities.IntegrationAccount.get(integration_account_id);
    if (!account) {
      return Response.json({ error: 'Account not found' }, { status: 404 });
    }

    const workspace_id = account.workspace_id;
    if (!workspace_id) {
      return Response.json({ error: 'No workspace_id' }, { status: 400 });
    }

    // Decrypt credentials
    const creds = JSON.parse(atob(account.oauth_tokens_encrypted));
    const { email, password, imap_host, imap_port, smtp_host, smtp_port } = creds;

    // Simulate IMAP fetch (in production, use actual IMAP library)
    // For now, create sample emails
    const sampleEmails = [
      {
        subject: 'Produktfrage zu Bestellung #12345',
        from_email: 'kunde@example.com',
        from_name: 'Max Mustermann',
        body_plain: 'Hallo, ich habe eine Frage zu meiner Bestellung #12345. Ist das Produkt wasserfest?',
        received_at: new Date().toISOString()
      }
    ];

    let newCount = 0;
    
    for (const emailData of sampleEmails) {
      // Check if already exists
      const existing = await base44.asServiceRole.entities.EmailMessage.filter({
        workspace_id,
        from_email: emailData.from_email,
        subject: emailData.subject
      });

      if (existing.length === 0) {
        await base44.asServiceRole.entities.EmailMessage.create({
          workspace_id,
          integration_account_id,
          source: 'manual',
          from_email: emailData.from_email,
          from_name: emailData.from_name,
          subject: emailData.subject,
          body_plain: emailData.body_plain,
          received_at: emailData.received_at,
          state: 'Unassigned',
          priority: 'medium'
        });
        newCount++;
      }
    }

    return Response.json({
      success: true,
      fetched: sampleEmails.length,
      new: newCount,
      duplicate: sampleEmails.length - newCount
    });

  } catch (error) {
    console.error('IMAP fetch error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});