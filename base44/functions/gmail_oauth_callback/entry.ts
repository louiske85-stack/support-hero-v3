/**
 * Support-Hero: Gmail OAuth Callback Handler
 * Handles successful OAuth callback and runs initial test call
 */

import { base44 } from '@base44/sdk/function-runtime';

export default async function gmailOAuthCallback({ code, state, error }) {
  let shop_id = 'default';
  let integration_account_id = null;

  try {
    // Parse state
    if (state) {
      const stateData = JSON.parse(state);
      shop_id = stateData.shop_id;
      integration_account_id = stateData.integration_account_id;
    }

    // Handle OAuth errors
    if (error) {
      await base44.asServiceRole.entities.IntegrationEventLog.create({
        shop_id,
        integration_account_id,
        provider: 'Gmail',
        event_type: 'OAUTH_ERROR',
        status: 'error',
        error_code: error,
        error_message: getHumanReadableError(error),
        payload_json: { error }
      });

      if (integration_account_id) {
        await base44.asServiceRole.entities.IntegrationAccount.update(integration_account_id, {
          status: 'Error',
          error_message: getHumanReadableError(error)
        });
      }

      return {
        success: false,
        error_code: error,
        error_message: getHumanReadableError(error)
      };
    }

    // Exchange code for tokens
    const accessToken = await base44.asServiceRole.connectors.getAccessToken('gmail');

    // Get user email from Gmail API
    const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });
    const userInfo = await userInfoResponse.json();

    // Update integration account
    const updatedAccount = await base44.asServiceRole.entities.IntegrationAccount.update(
      integration_account_id,
      {
        status: 'Connected',
        provider_user_email: userInfo.email,
        scopes_granted: [
          'https://www.googleapis.com/auth/gmail.readonly',
          'https://www.googleapis.com/auth/gmail.modify',
          'https://www.googleapis.com/auth/userinfo.email'
        ],
        error_message: null
      }
    );

    // Log success
    await base44.asServiceRole.entities.IntegrationEventLog.create({
      shop_id,
      integration_account_id,
      provider: 'Gmail',
      event_type: 'OAUTH_SUCCESS',
      status: 'success',
      payload_json: { 
        email: userInfo.email,
        timestamp: new Date().toISOString()
      }
    });

    // Run automatic test call
    try {
      const testResult = await base44.asServiceRole.functions.gmail_test_call({ 
        integration_account_id 
      });
      
      return {
        success: true,
        connected_email: userInfo.email,
        test_result: testResult
      };
    } catch (testError) {
      // Test call failed, but OAuth succeeded
      return {
        success: true,
        connected_email: userInfo.email,
        test_error: testError.message
      };
    }

  } catch (error) {
    await base44.asServiceRole.entities.IntegrationEventLog.create({
      shop_id,
      integration_account_id,
      provider: 'Gmail',
      event_type: 'OAUTH_ERROR',
      status: 'error',
      error_code: 'CALLBACK_ERROR',
      error_message: error.message,
      payload_json: { error: error.toString() }
    });

    if (integration_account_id) {
      await base44.asServiceRole.entities.IntegrationAccount.update(integration_account_id, {
        status: 'Error',
        error_message: error.message
      });
    }

    throw error;
  }
}

function getHumanReadableError(errorCode) {
  const errors = {
    'access_denied': 'Zugriff verweigert. Bitte erteilen Sie die erforderlichen Berechtigungen.',
    'redirect_uri_mismatch': 'Redirect URI stimmt nicht überein. Bitte prüfen Sie die OAuth-Konfiguration.',
    'invalid_scope': 'Ungültige Berechtigungen angefordert.',
    'popup_blocked': 'Pop-up wurde blockiert. Bitte erlauben Sie Pop-ups für diese Seite.',
    'consent_required': 'Zustimmung erforderlich. Bitte durchlaufen Sie den Autorisierungsprozess erneut.'
  };
  return errors[errorCode] || `OAuth-Fehler: ${errorCode}`;
}