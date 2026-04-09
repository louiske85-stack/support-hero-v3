import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json();

    // Get the AI decision log data
    const { event, data } = payload;

    if (!data || !data.action_selected) {
      return Response.json({ error: 'Invalid payload' }, { status: 400 });
    }

    // Only process refund actions
    const isRefund = data.action_selected === 'PartialRefund' || data.action_selected === 'FullRefund';
    if (!isRefund) {
      return Response.json({ message: 'Not a refund action, skipping' }, { status: 200 });
    }

    // Only process if execution was successful
    if (data.execution_status !== 'Success' && data.execution_status !== 'Executed') {
      return Response.json({ message: 'Refund not executed successfully, skipping' }, { status: 200 });
    }

    const workspace_id = data.workspace_id;
    if (!workspace_id) {
      return Response.json({ error: 'Missing workspace_id' }, { status: 400 });
    }

    // Get the next refund number for this workspace
    const existingReturns = await base44.asServiceRole.entities.ReturnsSheet.filter({ workspace_id });
    const refund_number = existingReturns.length + 1;

    // Get email message for additional context
    let emailMessage = null;
    if (data.email_message_id) {
      try {
        const messages = await base44.asServiceRole.entities.EmailMessage.filter({ 
          id: data.email_message_id 
        });
        if (messages.length > 0) {
          emailMessage = messages[0];
        }
      } catch (e) {
        console.error('Failed to fetch email message:', e);
      }
    }

    // Extract data from various sources
    const missingFields = [];
    
    // Order data from input_snapshot or extracted_fields
    const orderContext = data.input_snapshot?.order_context || {};
    const extractedFields = data.extracted_fields || {};
    const actionPayload = data.action_payload || {};

    const order_number = orderContext.order_number || 
                        extractedFields.order_number || 
                        actionPayload.order_id || 
                        null;
    if (!order_number) missingFields.push('order_number');

    const order_date = orderContext.order_date || 
                      extractedFields.order_date || 
                      null;
    if (!order_date) missingFields.push('order_date');

    const delivery_date = orderContext.delivery_date || 
                         extractedFields.delivery_date || 
                         null;
    if (!delivery_date) missingFields.push('delivery_date');

    const customer_name = emailMessage?.from_name || 
                         orderContext.customer_name || 
                         extractedFields.customer_name || 
                         null;
    if (!customer_name) missingFields.push('customer_name');

    const customer_email = emailMessage?.from_email || 
                          orderContext.customer_email || 
                          null;
    if (!customer_email) missingFields.push('customer_email');

    const refund_amount = actionPayload.refund_amount || 
                         extractedFields.refund_amount || 
                         0;

    const refund_percentage = actionPayload.refund_percentage || 
                             extractedFields.refund_percentage || 
                             (data.action_selected === 'FullRefund' ? 100 : null);
    if (refund_percentage === null) missingFields.push('refund_percentage');

    // Extract the real reason - not just "wants refund" but WHY
    let reason = extractedFields.reason || 
                 extractedFields.complaint_reason || 
                 extractedFields.issue || 
                 null;
    
    // If we only have classification_summary, try to extract actual reason
    if (!reason && data.classification_summary) {
      const summary = data.classification_summary.toLowerCase();
      // Skip generic refund statements
      if (!summary.includes('möchte') && 
          !summary.includes('will') && 
          !summary.includes('wants') &&
          summary.length > 10) {
        reason = data.classification_summary;
      }
    }
    
    // Last resort: try to extract from email body
    if (!reason && emailMessage?.body_plain) {
      const body = emailMessage.body_plain.toLowerCase();
      const reasonKeywords = [
        { pattern: /defekt|kaputt|beschädigt|funktioniert nicht/i, reason: 'Produkt defekt' },
        { pattern: /falsche größe|zu klein|zu groß|passt nicht/i, reason: 'Falsche Größe' },
        { pattern: /falsche farbe|falsche artikel|falsch geliefert/i, reason: 'Falscher Artikel' },
        { pattern: /verspätet|zu spät|nicht angekommen|lieferung/i, reason: 'Verspätete Lieferung' },
        { pattern: /qualität|schlecht|minderwertig/i, reason: 'Schlechte Qualität' },
        { pattern: /entspricht nicht|anders als|nicht wie beschrieben/i, reason: 'Nicht wie beschrieben' },
        { pattern: /gefällt nicht|doch nicht|umentschieden/i, reason: 'Gefällt nicht' },
      ];
      
      for (const { pattern, reason: detectedReason } of reasonKeywords) {
        if (pattern.test(body)) {
          reason = detectedReason;
          break;
        }
      }
    }
    
    if (!reason) missingFields.push('reason');

    const refunded_product = extractedFields.product_name || 
                            extractedFields.product || 
                            actionPayload.product_name || 
                            orderContext.product_name || 
                            orderContext.items?.[0]?.name ||
                            null;
    if (!refunded_product) missingFields.push('refunded_product');

    const returned_shipment = extractedFields.returned_shipment || 
                             actionPayload.returned_shipment || 
                             false;

    const request_date = emailMessage?.received_at || 
                        data.created_date || 
                        new Date().toISOString();

    // Create the returns sheet entry
    const returnsEntry = {
      workspace_id,
      refund_number,
      order_number,
      order_date,
      refund_type: data.action_selected,
      returned_shipment,
      delivery_date,
      request_date,
      customer_name,
      customer_email,
      refund_percentage,
      refund_amount,
      reason,
      refunded_product,
      ai_decision_log_id: data.id,
      email_message_id: data.email_message_id,
      missing_fields: missingFields.length > 0 ? missingFields : undefined
    };

    const created = await base44.asServiceRole.entities.ReturnsSheet.create(returnsEntry);

    return Response.json({ 
      success: true, 
      refund_number,
      returns_entry_id: created.id,
      missing_fields: missingFields
    });

  } catch (error) {
    console.error('Error creating returns sheet entry:', error);
    return Response.json({ 
      error: error.message,
      stack: error.stack 
    }, { status: 500 });
  }
});