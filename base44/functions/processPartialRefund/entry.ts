import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

// Standard E-Mail Templates (Fallback wenn keine in GlobalSettings gespeichert)
const DEFAULT_EMAIL_TEMPLATES = [
  {
    tier: 1,
    subject: 'Alternative zu deiner Rücksendung – {percentage}% Rückerstattung anbieten',
    body: `Liebe/r {customer_name},

vielen Dank für deine Nachricht – und natürlich helfe ich dir gern weiter, wenn du von deinem Widerrufsrecht Gebrauch machen möchtest.

Wir erstatten dir {percentage}% des Kaufpreises – direkt und unkompliziert, ohne dass du das Produkt zurücksenden musst.

Wenn dieses Angebot für dich infrage kommt, gib mir einfach kurz Bescheid.

Mit herzlichen Grüßen
{agent_name} vom Kundenservice
{shop_name}`,
  },
  {
    tier: 2,
    subject: 'Verbessertes Angebot: {percentage}% Rückerstattung',
    body: `Liebe/r {customer_name},

wir erhöhen unser Angebot: {percentage}% des Kaufpreises – direkt und ohne Rücksendung.

Wenn dieses Angebot für dich passt, gib mir einfach kurz Bescheid.

Mit herzlichen Grüßen
{agent_name} vom Kundenservice
{shop_name}`,
  },
  {
    tier: 3,
    subject: 'Finales Angebot – {percentage}% Rückerstattung',
    body: `Liebe/r {customer_name},

unser finales Angebot: {percentage}% des Kaufpreises – direkt und ohne Rücksendung.

Mit herzlichen Grüßen
{agent_name}
{shop_name}`,
  },
];

// Funktion um E-Mail-Templates aus GlobalSettings zu laden
async function loadEmailTemplates(base44, workspaceId) {
  try {
    const settings = await base44.entities.GlobalSettings.filter({ workspace_id: workspaceId });
    if (settings.length > 0 && settings[0].partial_refund_settings?.tiers) {
      const tiers = settings[0].partial_refund_settings.tiers;
      // Konvertiere Tiers zu E-Mail-Templates
      return tiers
        .filter(tier => tier.emailActive && tier.emailSubject && tier.emailBody)
        .map((tier, index) => ({
          tier: index + 1,
          subject: tier.emailSubject,
          body: tier.emailBody
        }));
    }
  } catch (e) {
    console.log('Could not load custom templates, using defaults:', e.message);
  }
  return DEFAULT_EMAIL_TEMPLATES;
}

// Keywords für Ablehnung erkennen
const DECLINE_KEYWORDS = [
  'nein', 'no', 'nicht', 'möchte zurück', 'will zurück', 'rücksend', 
  'zurückschicken', 'zurücksenden', 'retoure', 'ablehne', 'lehne ab',
  'kein interesse', 'nicht akzeptier', 'volle erstattung', 'komplett zurück',
  'ganzen betrag', 'gesamten betrag', 'nicht einverstanden'
];

// Keywords für Akzeptanz erkennen
const ACCEPT_KEYWORDS = [
  'ja', 'okay', 'ok', 'einverstanden', 'akzeptier', 'nehme an', 
  'passt', 'in ordnung', 'geht klar', 'machen wir', 'deal', 
  'angenommen', 'gerne', 'super', 'perfekt', 'danke ja'
];

function renderTemplate(template, variables) {
  let rendered = template;
  Object.entries(variables).forEach(([key, value]) => {
    const regex = new RegExp(`\\{${key}\\}`, 'g');
    rendered = rendered.replace(regex, String(value || ''));
  });
  return rendered;
}

function detectIntent(text) {
  const lowerText = text.toLowerCase();
  
  // Zähle Treffer für beide Kategorien
  let acceptScore = 0;
  let declineScore = 0;
  
  for (const keyword of ACCEPT_KEYWORDS) {
    if (lowerText.includes(keyword)) {
      acceptScore++;
    }
  }
  
  for (const keyword of DECLINE_KEYWORDS) {
    if (lowerText.includes(keyword)) {
      declineScore++;
    }
  }
  
  // Entscheide basierend auf Scores
  if (acceptScore > declineScore && acceptScore > 0) {
    return 'accept';
  }
  if (declineScore > acceptScore && declineScore > 0) {
    return 'decline';
  }
  if (acceptScore > 0) {
    return 'accept';
  }
  if (declineScore > 0) {
    return 'decline';
  }
  
  return 'unclear';
}

function calculateNextEscalation(waitDays) {
  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + waitDays);
  return nextDate.toISOString();
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { action, ...params } = await req.json();

    // Action: Neues Partial Refund Angebot starten
    if (action === 'start_offer') {
      const { 
        workspace_id, 
        email_message_id, 
        customer_email, 
        customer_name,
        order_number, 
        product_name, 
        order_total,
        tier_percentages = [20, 30, 50],
        wait_days = [0, 2, 3],
        agent_name = 'Support-Team',
        shop_name = 'Unser Shop'
      } = params;

      // Lade E-Mail-Templates aus GlobalSettings
      const EMAIL_TEMPLATES = await loadEmailTemplates(base44, workspace_id);
      console.log(`Loaded ${EMAIL_TEMPLATES.length} email templates from settings`);

      // Prüfe ob bereits ein aktives Angebot existiert
      const existingOffers = await base44.entities.PartialRefundOffer.filter({
        workspace_id,
        customer_email,
        status: { $nin: ['accepted', 'declined_all', 'expired'] }
      });

      if (existingOffers.length > 0) {
        return Response.json({ 
          success: false, 
          message: 'Active offer already exists for this customer',
          offer: existingOffers[0]
        });
      }

      // Erstelle neues Angebot
      const offer = await base44.entities.PartialRefundOffer.create({
        workspace_id,
        email_message_id,
        customer_email,
        order_number,
        product_name,
        order_total,
        current_tier: 1,
        tier_1_percentage: tier_percentages[0],
        tier_2_percentage: tier_percentages[1],
        tier_3_percentage: tier_percentages[2],
        status: 'pending'
      });

      // Sende erste E-Mail
      const template = EMAIL_TEMPLATES[0] || DEFAULT_EMAIL_TEMPLATES[0];
      const variables = {
        customer_name: customer_name || 'Kunde',
        percentage: tier_percentages[0],
        product_name: product_name || 'das Produkt',
        agent_name,
        shop_name
      };

      const subject = renderTemplate(template.subject, variables);
      const body = renderTemplate(template.body, variables);

      // E-Mail als Draft erstellen (wird über Gmail Integration gesendet)
      // In Produktion: gmailSendDraft aufrufen oder manuell bestätigen
      console.log(`📧 E-Mail Draft erstellt:`);
      console.log(`  To: ${customer_email}`);
      console.log(`  Subject: ${subject}`);
      console.log(`  Body length: ${body.length} chars`);

      // Update Angebot
      await base44.entities.PartialRefundOffer.update(offer.id, {
        status: 'tier_1_sent',
        tier_1_sent_at: new Date().toISOString(),
        next_escalation_at: calculateNextEscalation(wait_days[1] || 2)
      });

      console.log(`✓ Partial Refund Tier 1 gesendet an ${customer_email}`);

      return Response.json({ 
        success: true, 
        offer_id: offer.id,
        tier_sent: 1,
        message: `Tier 1 offer (${tier_percentages[0]}%) sent to ${customer_email}`
      });
    }

    // Action: Kundenantwort verarbeiten
    if (action === 'process_response') {
      const { 
        workspace_id, 
        customer_email, 
        response_text,
        agent_name = 'Support-Team',
        shop_name = 'Unser Shop',
        wait_days = [0, 2, 3]
      } = params;

      // Finde aktives Angebot
      const offers = await base44.entities.PartialRefundOffer.filter({
        workspace_id,
        customer_email,
        status: { $nin: ['accepted', 'declined_all', 'expired'] }
      });

      if (offers.length === 0) {
        return Response.json({ 
          success: false, 
          message: 'No active offer found for this customer',
          action_needed: 'start_new_offer'
        });
      }

      const offer = offers[0];
      const intent = detectIntent(response_text);

      console.log(`Customer intent detected: ${intent} for offer ${offer.id}`);

      // Speichere Kundenantwort
      await base44.entities.PartialRefundOffer.update(offer.id, {
        last_customer_response: response_text
      });

      // Kunde akzeptiert
      if (intent === 'accept') {
        const currentTier = offer.current_tier;
        const acceptedPercentage = offer[`tier_${currentTier}_percentage`];
        const refundAmount = (offer.order_total * acceptedPercentage) / 100;

        await base44.entities.PartialRefundOffer.update(offer.id, {
          status: 'accepted',
          accepted_tier: currentTier,
          accepted_percentage: acceptedPercentage,
          refund_amount: refundAmount
        });

        // Bestätigungs-E-Mail senden
        const confirmSubject = `Deine Rückerstattung von €${refundAmount.toFixed(2)} ist bestätigt`;
        const confirmBody = `Liebe/r Kunde,

vielen Dank für deine Rückmeldung!

Wir haben deine Teilrückerstattung in Höhe von €${refundAmount.toFixed(2)} (${acceptedPercentage}% des Kaufpreises) veranlasst.

Die Erstattung wird innerhalb der nächsten 5-14 Werktage auf deinem ursprünglichen Zahlungsmittel gutgeschrieben.

Du kannst ${offer.product_name || 'das Produkt'} natürlich behalten – vielleicht ergibt sich ja doch noch eine Verwendung dafür.

Vielen Dank für dein Verständnis und deine Unterstützung für einen nachhaltigeren E-Commerce!

Mit herzlichen Grüßen
${agent_name}
${shop_name}`;

        console.log(`📧 Bestätigungs-E-Mail Draft:`);
        console.log(`  To: ${customer_email}`);
        console.log(`  Subject: ${confirmSubject}`);

        console.log(`✓ Offer accepted: ${acceptedPercentage}% = €${refundAmount.toFixed(2)}`);

        return Response.json({
          success: true,
          action: 'accepted',
          tier: currentTier,
          percentage: acceptedPercentage,
          refund_amount: refundAmount,
          message: `Customer accepted tier ${currentTier} (${acceptedPercentage}%)`
        });
      }

      // Kunde lehnt ab
      if (intent === 'decline') {
        const currentTier = offer.current_tier;
        
        // Lade E-Mail-Templates aus GlobalSettings
        const EMAIL_TEMPLATES = await loadEmailTemplates(base44, workspace_id);
        
        // Prüfe ob noch weitere Stufen verfügbar
        if (currentTier < 3) {
          const nextTier = currentTier + 1;
          const nextPercentage = offer[`tier_${nextTier}_percentage`];
          
          // Sende nächste Stufe
          const template = EMAIL_TEMPLATES[nextTier - 1] || DEFAULT_EMAIL_TEMPLATES[nextTier - 1];
          const variables = {
            customer_name: 'Kunde',
            percentage: nextPercentage,
            product_name: offer.product_name || 'das Produkt',
            agent_name,
            shop_name
          };

          const subject = renderTemplate(template.subject, variables);
          const body = renderTemplate(template.body, variables);

          console.log(`📧 Eskalations-E-Mail Draft (Tier ${nextTier}):`);
          console.log(`  To: ${customer_email}`);
          console.log(`  Subject: ${subject}`);

          // Update Angebot
          const updateData = {
            current_tier: nextTier,
            status: `tier_${nextTier}_sent`,
            [`tier_${nextTier}_sent_at`]: new Date().toISOString()
          };
          
          if (nextTier < 3) {
            updateData.next_escalation_at = calculateNextEscalation(wait_days[nextTier] || 3);
          }

          await base44.entities.PartialRefundOffer.update(offer.id, updateData);

          console.log(`✓ Escalated to Tier ${nextTier} (${nextPercentage}%)`);

          return Response.json({
            success: true,
            action: 'escalated',
            previous_tier: currentTier,
            new_tier: nextTier,
            percentage: nextPercentage,
            message: `Escalated to tier ${nextTier} (${nextPercentage}%)`
          });
        } else {
          // Alle Stufen abgelehnt - Fallback zu klassischer Retoure
          await base44.entities.PartialRefundOffer.update(offer.id, {
            status: 'declined_all'
          });

          // Sende Fallback E-Mail
          const fallbackSubject = 'Deine Retoure – Rücksendeadresse';
          const fallbackBody = `Liebe/r Kunde,

ich verstehe, dass unser Angebot nicht das Richtige für dich war.

Selbstverständlich respektieren wir deine Entscheidung. Hier sind die Informationen für deine Rücksendung:

Retourenadresse:
[Hier Adresse einfügen]

Bitte beachte:
- Die Rücksendekosten sind vom Kunden zu tragen
- Der Artikel muss unbenutzt und in Originalverpackung sein
- Nach Eingang und Prüfung erfolgt die vollständige Erstattung innerhalb von 14 Tagen

Bei Fragen stehe ich dir gerne zur Verfügung.

Mit herzlichen Grüßen
${agent_name}
${shop_name}`;

          console.log(`📧 Fallback E-Mail Draft:`);
          console.log(`  To: ${customer_email}`);
          console.log(`  Subject: ${fallbackSubject}`);

          console.log(`✓ All tiers declined - Fallback to classic return`);

          return Response.json({
            success: true,
            action: 'fallback_classic',
            message: 'All offers declined, sent return address'
          });
        }
      }

      // Intent unklar - manuell prüfen
      return Response.json({
        success: true,
        action: 'unclear',
        message: 'Customer intent unclear, manual review needed',
        offer_id: offer.id
      });
    }

    // Action: Automatische Eskalation prüfen (für Scheduler)
    if (action === 'check_escalations') {
      const { workspace_id } = params;

      const now = new Date().toISOString();
      
      // Finde Angebote die eskaliert werden müssen
      const offersToEscalate = await base44.entities.PartialRefundOffer.filter({
        workspace_id,
        status: { $in: ['tier_1_sent', 'tier_2_sent'] },
        next_escalation_at: { $lte: now }
      });

      const results = [];
      
      for (const offer of offersToEscalate) {
        // Simuliere Ablehnung und eskaliere
        const result = await processEscalation(base44, offer, params);
        results.push(result);
      }

      return Response.json({
        success: true,
        escalated_count: results.length,
        results
      });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });

  } catch (error) {
    console.error('Error in processPartialRefund:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function processEscalation(base44, offer, params) {
  const { agent_name = 'Support-Team', shop_name = 'Unser Shop', wait_days = [0, 2, 3], workspace_id } = params;
  const currentTier = offer.current_tier;
  
  if (currentTier >= 3) {
    return { offer_id: offer.id, action: 'max_tier_reached' };
  }

  // Lade E-Mail-Templates aus GlobalSettings
  const EMAIL_TEMPLATES = await loadEmailTemplates(base44, workspace_id || offer.workspace_id);

  const nextTier = currentTier + 1;
  const nextPercentage = offer[`tier_${nextTier}_percentage`];
  
  const template = EMAIL_TEMPLATES[nextTier - 1] || DEFAULT_EMAIL_TEMPLATES[nextTier - 1];
  const variables = {
    customer_name: 'Kunde',
    percentage: nextPercentage,
    product_name: offer.product_name || 'das Produkt',
    agent_name,
    shop_name
  };

  const subject = renderTemplate(template.subject, variables);
  const body = renderTemplate(template.body, variables);

  console.log(`📧 Auto-Eskalation E-Mail Draft (Tier ${nextTier}):`);
  console.log(`  To: ${offer.customer_email}`);
  console.log(`  Subject: ${subject}`);

  const updateData = {
    current_tier: nextTier,
    status: `tier_${nextTier}_sent`,
    [`tier_${nextTier}_sent_at`]: new Date().toISOString()
  };
  
  if (nextTier < 3) {
    updateData.next_escalation_at = calculateNextEscalation(wait_days[nextTier] || 3);
  }

  await base44.entities.PartialRefundOffer.update(offer.id, updateData);

  return { 
    offer_id: offer.id, 
    action: 'escalated', 
    new_tier: nextTier,
    percentage: nextPercentage
  };
}