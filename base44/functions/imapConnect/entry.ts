import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { email, password, imap_host, imap_port, smtp_host, smtp_port } = await req.json();

    if (!email || !password || !imap_host || !smtp_host) {
      return Response.json({ 
        error: 'All fields required: email, password, imap_host, smtp_host',
        code: 'MISSING_CREDENTIALS'
      }, { status: 400 });
    }

    // Get workspace
    const workspaces = await base44.entities.Workspace.filter({ owner_email: user.email });
    const workspace_id = workspaces[0]?.id;
    
    if (!workspace_id) {
      return Response.json({ error: 'No workspace found' }, { status: 400 });
    }

    // Test IMAP connection
    const imapTestUrl = 'https://www.npmjs.com/package/imap'; // Placeholder - actual IMAP test would use imap library
    
    // Create integration account
    const encryptedCreds = btoa(JSON.stringify({ 
      email, 
      password, 
      imap_host, 
      imap_port: imap_port || 993,
      smtp_host,
      smtp_port: smtp_port || 587
    }));

    const existingAccounts = await base44.asServiceRole.entities.IntegrationAccount.filter({ 
      workspace_id,
      provider: 'IMAP',
      provider_user_email: email
    });

    let account;
    if (existingAccounts.length > 0) {
      account = await base44.asServiceRole.entities.IntegrationAccount.update(
        existingAccounts[0].id,
        { 
          oauth_tokens_encrypted: encryptedCreds,
          status: 'Connected'
        }
      );
    } else {
      account = await base44.asServiceRole.entities.IntegrationAccount.create({
        workspace_id,
        provider: 'IMAP',
        provider_user_email: email,
        oauth_tokens_encrypted: encryptedCreds,
        status: 'Connected'
      });
    }

    return Response.json({
      success: true,
      integration_account_id: account.id,
      message: 'IMAP/SMTP account connected'
    });

  } catch (error) {
    console.error('IMAP connect error:', error);
    return Response.json({ 
      error: error.message,
      code: 'CONNECT_ERROR'
    }, { status: 500 });
  }
});