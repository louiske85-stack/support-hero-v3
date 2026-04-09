import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin only' }, { status: 403 });
    }

    // Hole alle E-Mails ohne owner_email
    const allEmails = await base44.asServiceRole.entities.EmailMessage.list('-created_date', 1000);
    const emailsWithoutOwner = allEmails.filter(e => !e.owner_email);

    console.log(`Found ${emailsWithoutOwner.length} emails without owner_email`);

    let updated = 0;
    let deleted = 0;

    for (const email of emailsWithoutOwner) {
      if (email.integration_account_id) {
        // Versuche den IntegrationAccount zu finden
        try {
          const account = await base44.asServiceRole.entities.IntegrationAccount.get(email.integration_account_id);
          
          if (account && account.created_by) {
            // Update mit owner_email
            await base44.asServiceRole.entities.EmailMessage.update(email.id, {
              owner_email: account.created_by
            });
            updated++;
          } else {
            // Account existiert nicht mehr - E-Mail löschen
            await base44.asServiceRole.entities.EmailMessage.delete(email.id);
            deleted++;
          }
        } catch (e) {
          // Account nicht gefunden - E-Mail löschen
          await base44.asServiceRole.entities.EmailMessage.delete(email.id);
          deleted++;
        }
      } else {
        // Keine integration_account_id - alte Test-E-Mail löschen
        await base44.asServiceRole.entities.EmailMessage.delete(email.id);
        deleted++;
      }
    }

    return Response.json({
      success: true,
      total_checked: emailsWithoutOwner.length,
      updated,
      deleted
    });
  } catch (error) {
    console.error('Migration error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});