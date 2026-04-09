import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { integration_account_id } = await req.json();

    if (!integration_account_id) {
      return Response.json({ error: 'integration_account_id required' }, { status: 400 });
    }

    // Hole den Account
    const account = await base44.entities.IntegrationAccount.get(integration_account_id);
    
    // Prüfe, ob der User der Owner ist
    if (account.created_by !== user.email) {
      return Response.json({ error: 'Not authorized' }, { status: 403 });
    }

    // Lösche ALLE E-Mails dieses Accounts
    const emailsToDelete = await base44.asServiceRole.entities.EmailMessage.filter({
      integration_account_id
    });

    console.log(`Deleting ${emailsToDelete.length} emails for account ${integration_account_id}`);

    for (const email of emailsToDelete) {
      await base44.asServiceRole.entities.EmailMessage.delete(email.id);
    }

    // Setze Account auf Disconnected
    await base44.entities.IntegrationAccount.update(integration_account_id, {
      status: 'Disconnected'
    });

    return Response.json({
      success: true,
      emails_deleted: emailsToDelete.length
    });
  } catch (error) {
    console.error('Disconnect error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});