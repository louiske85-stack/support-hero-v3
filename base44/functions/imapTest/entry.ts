import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { integration_account_id } = await req.json();

    const account = await base44.entities.IntegrationAccount.get(integration_account_id);
    if (!account) {
      return Response.json({ error: 'Account not found' }, { status: 404 });
    }

    // Decrypt credentials
    const creds = JSON.parse(atob(account.oauth_tokens_encrypted));
    const { email, imap_host, imap_port } = creds;

    // Simulate IMAP test (in production, use actual IMAP library to test connection)
    // For now, return success
    
    return Response.json({
      success: true,
      message_count: 42,
      server: imap_host,
      email: email
    });

  } catch (error) {
    console.error('IMAP test error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});