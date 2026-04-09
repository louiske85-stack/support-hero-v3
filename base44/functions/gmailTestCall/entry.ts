import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { integration_account_id } = await req.json();

    const account = await base44.asServiceRole.entities.IntegrationAccount.get(integration_account_id);
    
    if (!account) {
      throw new Error('Konto nicht gefunden');
    }

    const apiKey = Deno.env.get('GOOGLE_API_KEY');
    if (!apiKey) {
      throw new Error('API Key nicht konfiguriert');
    }

    // Decrypt credentials
    const creds = JSON.parse(atob(account.oauth_tokens_encrypted || ''));
    const { email } = creds;

    // Test: Fetch Gmail profile via Gmail API
    const testUrl = `https://www.googleapis.com/gmail/v1/users/me/profile?key=${apiKey}`;
    
    const response = await fetch(testUrl, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Gmail API Fehler: ${errorData.error?.message || response.statusText}`);
    }

    const profile = await response.json();

    // Log success
    await base44.asServiceRole.entities.IntegrationEventLog.create({
      shop_id: account.shop_id,
      integration_account_id,
      provider: 'Gmail',
      event_type: 'TEST_CALL_SUCCESS',
      status: 'success',
      payload_json: {
        email: profile.emailAddress,
        messages_total: profile.messagesTotal,
        threads_total: profile.threadsTotal,
        timestamp: new Date().toISOString()
      }
    });

    // Update account status
    await base44.asServiceRole.entities.IntegrationAccount.update(
      integration_account_id,
      { status: 'Connected', provider_user_email: profile.emailAddress }
    );

    return Response.json({
      success: true,
      email: profile.emailAddress,
      messages_total: profile.messagesTotal,
      message: 'Gmail erfolgreich verbunden und getestet ✓'
    });

  } catch (error) {
    console.error('❌ Gmail test error:', error);
    const { integration_account_id } = await req.json();
    const account = await base44.asServiceRole.entities.IntegrationAccount.get(integration_account_id);
    
    if (account) {
      await base44.asServiceRole.entities.IntegrationAccount.update(
        integration_account_id,
        { status: 'Error', error_message: error.message }
      );

      await base44.asServiceRole.entities.IntegrationEventLog.create({
        shop_id: account.shop_id,
        integration_account_id,
        provider: 'Gmail',
        event_type: 'TEST_CALL_ERROR',
        status: 'error',
        error_code: 'TEST_FAILED',
        error_message: error.message,
        payload_json: { error: error.toString() }
      });
    }

    return Response.json({ 
      error: error.message,
      code: 'TEST_FAILED'
    }, { status: 500 });
  }
});