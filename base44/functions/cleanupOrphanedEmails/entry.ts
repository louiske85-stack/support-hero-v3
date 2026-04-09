import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Hole alle verbundenen Accounts des Users
    const connectedAccounts = await base44.entities.IntegrationAccount.filter({
      created_by: user.email,
      status: 'Connected'
    });
    
    const connectedAccountIds = connectedAccounts.map(acc => acc.id);
    
    // Hole ALLE E-Mails des Users
    const allEmails = await base44.asServiceRole.entities.EmailMessage.filter({
      owner_email: user.email
    });
    
    // Finde E-Mails die keinem verbundenen Account mehr gehören
    const orphanedEmails = allEmails.filter(e => 
      e.integration_account_id && 
      !connectedAccountIds.includes(e.integration_account_id)
    );
    
    console.log(`Found ${orphanedEmails.length} orphaned emails for user ${user.email}`);
    
    // Lösche sie
    for (const email of orphanedEmails) {
      await base44.asServiceRole.entities.EmailMessage.delete(email.id);
    }
    
    return Response.json({
      success: true,
      deleted_count: orphanedEmails.length,
      remaining_count: allEmails.length - orphanedEmails.length
    });
  } catch (error) {
    console.error('Cleanup error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});