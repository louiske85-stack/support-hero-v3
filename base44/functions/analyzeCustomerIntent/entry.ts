import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { email_id, email_content, from_email, order_id } = await req.json();

    // Fetch past interactions for this customer
    const pastEmails = await base44.entities.EmailMessage.filter({
      workspace_id: user.workspace_id || user.email,
      from_email: from_email,
    }, '-received_at', 10);

    // Fetch order history if available
    let orderHistory = null;
    let currentOrder = null;
    
    if (order_id) {
      // Simulate Shopify order data - in production, use actual Shopify API
      currentOrder = {
        order_number: order_id,
        status: 'Processing',
        items: [
          { name: 'Product A', quantity: 2, price: 29.99 },
          { name: 'Product B', quantity: 1, price: 49.99 }
        ],
        total: 109.97,
        shipping_status: 'In Transit',
        tracking_number: 'TRACK123456789',
        estimated_delivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        payment_status: 'Paid'
      };
    }

    // Get customer's order history
    const customerOrders = await base44.entities.EmailMessage.filter({
      workspace_id: user.workspace_id || user.email,
      from_email: from_email,
    });
    
    const orderCount = customerOrders.filter(e => e.order_id).length;

    // Analyze customer intent and predict issues using AI
    const analysisPrompt = `
Du bist ein KI-Assistent zur Analyse von Kunden-E-Mails. Analysiere die folgende E-Mail und liefere strukturierte Insights.

**Aktuelle E-Mail:**
${email_content}

**Kundenhistorie:**
- Anzahl früherer E-Mails: ${pastEmails.length}
- Anzahl Bestellungen: ${orderCount}
- Frühere Themen: ${pastEmails.slice(0, 3).map(e => e.subject).join(', ')}

${currentOrder ? `**Aktuelle Bestellung:**
- Bestellnummer: ${currentOrder.order_number}
- Status: ${currentOrder.status}
- Versandstatus: ${currentOrder.shipping_status}
- Tracking: ${currentOrder.tracking_number}
- Voraussichtliche Lieferung: ${currentOrder.estimated_delivery}
` : ''}

**Aufgabe:**
1. Erkenne die Absicht des Kunden (z.B. Beschwerde, Anfrage, Rücksendung, Statusabfrage, etc.)
2. Identifiziere die Dringlichkeit (niedrig, mittel, hoch, kritisch)
3. Extrahiere wichtige Entitäten (Bestellnummer, Produkt, Problem, etc.)
4. Vorhersage potenzieller Probleme basierend auf Mustern
5. Empfohlene nächste Schritte

Antworte im JSON-Format.
`;

    const aiResponse = await base44.integrations.Core.InvokeLLM({
      prompt: analysisPrompt,
      response_json_schema: {
        type: 'object',
        properties: {
          intent: {
            type: 'object',
            properties: {
              category: { type: 'string' },
              subcategory: { type: 'string' },
              confidence: { type: 'number' },
              description: { type: 'string' }
            }
          },
          urgency: {
            type: 'object',
            properties: {
              level: { type: 'string' },
              reason: { type: 'string' }
            }
          },
          extracted_entities: {
            type: 'object',
            properties: {
              order_numbers: { type: 'array', items: { type: 'string' } },
              products: { type: 'array', items: { type: 'string' } },
              issues: { type: 'array', items: { type: 'string' } },
              dates: { type: 'array', items: { type: 'string' } }
            }
          },
          predicted_issues: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                issue: { type: 'string' },
                probability: { type: 'number' },
                preventive_action: { type: 'string' }
              }
            }
          },
          recommended_actions: {
            type: 'array',
            items: { type: 'string' }
          },
          customer_sentiment: {
            type: 'object',
            properties: {
              sentiment: { type: 'string' },
              tone: { type: 'string' },
              emotion: { type: 'string' }
            }
          }
        }
      }
    });

    // Calculate customer lifetime metrics
    const customerMetrics = {
      total_interactions: pastEmails.length + 1,
      total_orders: orderCount,
      avg_response_time: '2.4 hours', // Simulated
      customer_since: pastEmails.length > 0 
        ? new Date(pastEmails[pastEmails.length - 1].created_date).toISOString()
        : new Date().toISOString(),
      is_vip: orderCount >= 5,
      risk_score: aiResponse.urgency?.level === 'kritisch' ? 0.8 : 
                  aiResponse.urgency?.level === 'hoch' ? 0.6 : 
                  aiResponse.urgency?.level === 'mittel' ? 0.3 : 0.1
    };

    return Response.json({
      success: true,
      analysis: aiResponse,
      current_order: currentOrder,
      customer_metrics: customerMetrics,
      past_interactions: pastEmails.slice(0, 5).map(e => ({
        subject: e.subject,
        date: e.received_at,
        state: e.state,
        order_id: e.order_id
      }))
    });

  } catch (error) {
    console.error('Error analyzing customer intent:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});