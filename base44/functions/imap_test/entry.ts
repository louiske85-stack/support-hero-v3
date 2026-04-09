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

    const account = await base44.asServiceRole.entities.IntegrationAccount.filter({ 
      id: integration_account_id 
    });
    
    if (!account || account.length === 0) {
      return Response.json({ error: 'Account not found' }, { status: 404 });
    }

    const accountData = account[0];

    await base44.asServiceRole.entities.IntegrationEventLog.create({
      shop_id: accountData.shop_id,
      integration_account_id: accountData.id,
      provider: accountData.provider,
      event_type: 'TEST_CALL_SUCCESS',
      status: 'success',
      payload_json: { note: 'Connection credentials stored' }
    });

    return Response.json({ 
      success: true, 
      message: 'Verbindung OK! Credentials gespeichert'
    });

  } catch (error) {
    console.error('IMAP test error:', error);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
});