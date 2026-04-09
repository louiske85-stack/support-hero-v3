import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get all emails
    const allEmails = await base44.asServiceRole.entities.EmailMessage.list(null, 1000);
    
    // Filter: delete all non-gmail emails (test emails)
    const testEmails = allEmails.filter(e => e.source !== 'gmail');
    
    console.log(`Deleting ${testEmails.length} test emails...`);

    // Delete each test email
    let deleted = 0;
    for (const email of testEmails) {
      try {
        await base44.asServiceRole.entities.EmailMessage.delete(email.id);
        deleted++;
      } catch (e) {
        console.error(`Failed to delete email ${email.id}:`, e.message);
      }
    }

    console.log(`Successfully deleted ${deleted} test emails`);

    return Response.json({ 
      success: true,
      deleted_count: deleted,
      remaining_gmail_emails: allEmails.length - deleted
    });
  } catch (error) {
    console.error('Delete test emails error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});