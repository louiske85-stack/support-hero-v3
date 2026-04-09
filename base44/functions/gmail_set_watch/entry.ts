/**
 * Support-Hero: Gmail Watch Setup
 * Configures Gmail push notifications via Pub/Sub
 */

import { base44 } from '@base44/sdk/function-runtime';

export default async function gmailSetWatch({ 
  integration_account_id,
  label_ids = ['INBOX']
}) {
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

    // TODO: Configure Pub/Sub topic (needs to be set up in Google Cloud Console)
    // For now, we'll throw a helpful error if topic is not configured
    const pubsubTopic = process.env.GMAIL_PUBSUB_TOPIC;
    
    if (!pubsubTopic) {
      await base44.asServiceRole.entities.IntegrationEventLog.create({
        shop_id,
        integration_account_id,
        provider: 'Gmail',
        event_type: 'WATCH_SET_ERROR',
        status: 'error',
        error_code: 'PUBSUB_NOT_CONFIGURED',
        error_message: 'Google Cloud Pub/Sub Topic nicht konfiguriert. Bitte in Cloud Console erstellen.',
        payload_json: {
          help: 'Erstellen Sie ein Pub/Sub Topic und setzen Sie GMAIL_PUBSUB_TOPIC environment variable'
        }
      });

      return {
        success: false,
        error_code: 'PUBSUB_NOT_CONFIGURED',
        error_message: 'Watch benötigt Google Cloud Pub/Sub Setup. Bitte Topic/Subscription konfigurieren und Webhook URL hinterlegen.',
        setup_instructions: {
          step1: 'Erstellen Sie ein Pub/Sub Topic in Google Cloud Console',
          step2: 'Erteilen Sie Gmail API die Berechtigung zum Veröffentlichen',
          step3: 'Erstellen Sie eine Subscription für das Topic',
          step4: 'Konfigurieren Sie die Webhook URL für Push-Benachrichtigungen',
          step5: 'Setzen Sie GMAIL_PUBSUB_TOPIC environment variable'
        }
      };
    }

    // Set up Gmail watch
    const watchResponse = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/watch', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        topicName: pubsubTopic,
        labelIds: label_ids,
        labelFilterBehavior: 'INCLUDE'
      })
    });

    if (!watchResponse.ok) {
      const errorData = await watchResponse.json();
      throw new Error(`Gmail Watch Fehler: ${errorData.error?.message || watchResponse.statusText}`);
    }

    const watchData = await watchResponse.json();

    // Calculate expiration (Gmail watches expire after 7 days max)
    const expirationMs = parseInt(watchData.expiration);
    const expirationDate = new Date(expirationMs);

    // Update or create GmailSyncState
    const existingSyncStates = await base44.asServiceRole.entities.GmailSyncState.filter({
      integration_account_id
    });

    if (existingSyncStates.length > 0) {
      await base44.asServiceRole.entities.GmailSyncState.update(existingSyncStates[0].id, {
        last_history_id: watchData.historyId,
        watch_expiration: expirationDate.toISOString(),
        watch_resource_id: watchData.resourceId || null,
        last_sync_at: new Date().toISOString(),
        sync_status: 'Active',
        error_state: null
      });
    } else {
      await base44.asServiceRole.entities.GmailSyncState.create({
        shop_id,
        integration_account_id,
        last_history_id: watchData.historyId,
        watch_expiration: expirationDate.toISOString(),
        watch_resource_id: watchData.resourceId || null,
        last_sync_at: new Date().toISOString(),
        sync_status: 'Active'
      });
    }

    // Log success
    await base44.asServiceRole.entities.IntegrationEventLog.create({
      shop_id,
      integration_account_id,
      provider: 'Gmail',
      event_type: 'WATCH_SET_SUCCESS',
      status: 'success',
      payload_json: {
        history_id: watchData.historyId,
        expiration: expirationDate.toISOString(),
        label_ids,
        timestamp: new Date().toISOString()
      }
    });

    return {
      success: true,
      history_id: watchData.historyId,
      expiration: expirationDate.toISOString(),
      label_ids
    };

  } catch (error) {
    // Log error
    await base44.asServiceRole.entities.IntegrationEventLog.create({
      shop_id,
      integration_account_id,
      provider: 'Gmail',
      event_type: 'WATCH_SET_ERROR',
      status: 'error',
      error_code: getErrorCode(error),
      error_message: error.message,
      payload_json: { 
        error: error.toString()
      }
    });

    throw error;
  }
}

function getErrorCode(error) {
  const message = error.message.toLowerCase();
  
  if (message.includes('permission') || message.includes('forbidden')) {
    return 'PERMISSION_DENIED';
  } else if (message.includes('topic')) {
    return 'INVALID_TOPIC';
  } else if (message.includes('quota')) {
    return 'QUOTA_EXCEEDED';
  }
  
  return 'WATCH_ERROR';
}