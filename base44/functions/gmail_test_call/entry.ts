/**
 * Support-Hero: Gmail Test Call
 * Verifies Gmail API connection by fetching profile and recent messages
 */

import { base44 } from '@base44/sdk/function-runtime';

export default async function gmailTestCall({ integration_account_id }) {
  let shop_id = 'default';

  try {
    // Get integration account
    const account = await base44.asServiceRole.entities.IntegrationAccount.get(integration_account_id);
    shop_id = account.shop_id;

    if (!account || account.status !== 'Connected') {
      throw new Error('Gmail-Konto nicht verbunden');
    }

    // Get access token
    const accessToken = await base44.asServiceRole.connectors.getAccessToken('gmail');

    // Test 1: Get Gmail profile
    const profileResponse = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/profile', {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });

    if (!profileResponse.ok) {
      const errorData = await profileResponse.json();
      throw new Error(`Gmail API Fehler: ${errorData.error?.message || profileResponse.statusText}`);
    }

    const profile = await profileResponse.json();

    // Test 2: List recent messages (max 5)
    const messagesResponse = await fetch(
      'https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=5&labelIds=INBOX',
      {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      }
    );

    if (!messagesResponse.ok) {
      const errorData = await messagesResponse.json();
      throw new Error(`Gmail API Fehler: ${errorData.error?.message || messagesResponse.statusText}`);
    }

    const messages = await messagesResponse.json();

    // Log success
    await base44.asServiceRole.entities.IntegrationEventLog.create({
      shop_id,
      integration_account_id,
      provider: 'Gmail',
      event_type: 'TEST_CALL_SUCCESS',
      status: 'success',
      payload_json: {
        email: profile.emailAddress,
        total_messages: profile.messagesTotal,
        threads_total: profile.threadsTotal,
        recent_messages_count: messages.messages?.length || 0,
        history_id: profile.historyId,
        timestamp: new Date().toISOString()
      }
    });

    return {
      success: true,
      profile: {
        email: profile.emailAddress,
        total_messages: profile.messagesTotal,
        threads_total: profile.threadsTotal,
        history_id: profile.historyId
      },
      recent_messages_count: messages.messages?.length || 0
    };

  } catch (error) {
    // Log error
    await base44.asServiceRole.entities.IntegrationEventLog.create({
      shop_id,
      integration_account_id,
      provider: 'Gmail',
      event_type: 'TEST_CALL_ERROR',
      status: 'error',
      error_code: getErrorCode(error),
      error_message: error.message,
      payload_json: { 
        error: error.toString(),
        stack: error.stack
      }
    });

    throw error;
  }
}

function getErrorCode(error) {
  const message = error.message.toLowerCase();
  
  if (message.includes('unauthorized') || message.includes('401')) {
    return 'UNAUTHORIZED';
  } else if (message.includes('forbidden') || message.includes('403')) {
    return 'FORBIDDEN';
  } else if (message.includes('not found') || message.includes('404')) {
    return 'NOT_FOUND';
  } else if (message.includes('quota') || message.includes('rate limit')) {
    return 'RATE_LIMIT_EXCEEDED';
  } else if (message.includes('scope')) {
    return 'INSUFFICIENT_SCOPES';
  } else if (message.includes('api') && message.includes('disabled')) {
    return 'API_DISABLED';
  }
  
  return 'API_ERROR';
}