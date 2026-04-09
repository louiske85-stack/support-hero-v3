/**
 * Support-Hero: Gmail OAuth Connect Flow
 * Initiates OAuth 2.0 flow for Gmail integration
 */

import { base44 } from '@base44/sdk/function-runtime';

export default async function gmailConnect({ shop_id = 'default' }) {
  try {
    // Log connect click
    await base44.asServiceRole.entities.IntegrationEventLog.create({
      shop_id,
      provider: 'Gmail',
      event_type: 'CONNECT_CLICK',
      status: 'pending',
      payload_json: { timestamp: new Date().toISOString() }
    });

    // Create or update integration account to "Connecting" state
    const existingAccounts = await base44.asServiceRole.entities.IntegrationAccount.filter({ 
      shop_id, 
      provider: 'Gmail' 
    });

    let integrationAccount;
    if (existingAccounts.length > 0) {
      integrationAccount = await base44.asServiceRole.entities.IntegrationAccount.update(
        existingAccounts[0].id,
        { status: 'Connecting' }
      );
    } else {
      integrationAccount = await base44.asServiceRole.entities.IntegrationAccount.create({
        shop_id,
        provider: 'Gmail',
        status: 'Connecting'
      });
    }

    // Request OAuth authorization with required scopes
    const requiredScopes = [
      'https://www.googleapis.com/auth/gmail.readonly',
      'https://www.googleapis.com/auth/gmail.modify',
      'https://www.googleapis.com/auth/userinfo.email'
    ];

    const authUrl = await base44.asServiceRole.connectors.requestAuthorization({
      integration_type: 'gmail',
      scopes: requiredScopes,
      state: JSON.stringify({ 
        shop_id, 
        integration_account_id: integrationAccount.id 
      })
    });

    return {
      success: true,
      auth_url: authUrl,
      integration_account_id: integrationAccount.id
    };

  } catch (error) {
    // Log error
    await base44.asServiceRole.entities.IntegrationEventLog.create({
      shop_id: shop_id || 'default',
      provider: 'Gmail',
      event_type: 'OAUTH_ERROR',
      status: 'error',
      error_code: error.code || 'UNKNOWN_ERROR',
      error_message: error.message,
      payload_json: { error: error.toString() }
    });

    throw error;
  }
}