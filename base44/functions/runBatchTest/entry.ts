import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { emails, selectedSopFilter } = await req.json();

    if (!emails || emails.length === 0) {
      return Response.json({ error: 'No emails provided' }, { status: 400 });
    }

    const sops = await base44.entities.SOP.list();
    const globalSettings = await base44.entities.GlobalSettings.filter({ created_by: user.email });
    const settings = globalSettings[0] || {};
    
    // Get workspace_id from settings
    const workspace_id = settings.workspace_id;
    if (!workspace_id) {
      return Response.json({ error: 'No workspace found' }, { status: 400 });
    }

    const results = [];
    const sopUsage = {};
    const missingSOPs = [];
    let totalConfidence = 0;
    const actionBreakdown = {};

    for (let i = 0; i < emails.length; i++) {
      const email = emails[i];

      const availableSOPs = selectedSopFilter === 'all'
        ? sops.filter(s => ['Draft', 'Testing', 'Approved'].includes(s.status))
        : sops.filter(s => s.id === selectedSopFilter);

      const prompt = `
Du bist ein Support-Entscheidungs-Agent im TEST-MODUS. Analysiere diese simulierte Kunden-E-Mail und triff eine Entscheidung.

E-MAIL:
Von: ${email.from_email} (${email.from_name})
Betreff: ${email.subject}
Inhalt: ${email.body}

VERFÜGBARE SOPs (für Test auch Draft/Testing erlaubt):
${availableSOPs.map(sop => `
ID: ${sop.id}
Titel: ${sop.title}
Beschreibung: ${sop.description}
Coverage: ${JSON.stringify(sop.coverage_criteria)}
Erlaubte Aktionen: ${sop.allowed_actions?.join(', ')}
Constraints: ${JSON.stringify(sop.constraints)}
Auto-Send erlaubt: ${sop.auto_send_allowed}
Auto-Send Schwelle: ${sop.auto_send_confidence_threshold}
Status: ${sop.status}
Version: ${sop.version}
`).join('\n---\n')}

GLOBALE SETTINGS:
Max Refund %: ${settings.global_max_refund_percent || 100}
Max Refund Betrag: ${settings.global_max_refund_amount || 500}€
Min Konfidenz für Auto-Send: ${settings.global_auto_send_min_confidence || 0.85}

MODE: Test

Antworte AUSSCHLIESSLICH mit einem validen JSON-Objekt:
{
  "sop_selection": { "sop_id": "string oder null", "sop_version": number oder null, "reason": "string" },
  "classification": { "labels": ["array"], "summary": "string" },
  "extracted_fields": { "order_id": "falls vorhanden", "reason": "string", "product_info": "falls genannt" },
  "action": { "type": "InfoOnly|Replacement|PartialRefund|FullRefund|RequestMoreInfo|EscalateHuman|NoAction", "payload": {}, "compliance_notes": "string" },
  "confidence": 0.0-1.0,
  "send_decision": "Draft|AutoSendAllowed|AutoSendBlocked|NeedsSOP|NeedsHuman",
  "draft_email": { "subject": "string", "body_text": "string", "body_html": "string" },
  "safety_checks": { "used_only_sop_rules": true/false, "action_allowed_by_sop": true/false, "within_sop_constraints": true/false, "within_global_constraints": true/false, "has_required_fields": true/false, "auto_send_allowed": true/false }
}
`;

      let response;
      try {
        response = await base44.integrations.Core.InvokeLLM({
          prompt,
          response_json_schema: {
            type: "object",
            properties: {
              sop_selection: { type: "object" },
              classification: { type: "object" },
              extracted_fields: { type: "object" },
              action: { type: "object" },
              confidence: { type: "number" },
              send_decision: { type: "string" },
              draft_email: { type: "object" },
              safety_checks: { type: "object" }
            }
          }
        });
      } catch (llmError) {
        console.error('LLM Error for email:', email.name, llmError);
        
        // Log error but continue with other emails
        results.push({
          email: email.name,
          subject: email.subject,
          body: email.body,
          error: true,
          errorMessage: llmError.message || 'LLM timeout or rate limit',
          sop: null,
          confidence: 0,
          action: 'Error',
          send_decision: 'Error'
        });

        missingSOPs.push({
          email: email.name,
          subject: email.subject,
          body: email.body,
          classification: 'Error: ' + (llmError.message || 'LLM failed')
        });

        continue; // Skip to next email
      }

      const selectedSOP = response.sop_selection?.sop_id
        ? sops.find(s => s.id === response.sop_selection.sop_id)
        : null;

      results.push({
        email: email.name,
        subject: email.subject,
        body: email.body,
        sop: selectedSOP,
        sopReason: response.sop_selection?.reason,
        confidence: response.confidence,
        action: response.action?.type,
        actionPayload: response.action?.payload,
        complianceNotes: response.action?.compliance_notes,
        send_decision: response.send_decision,
        classification: response.classification,
        draftEmail: response.draft_email,
        safetyChecks: response.safety_checks
      });

      // Log the test
      await base44.entities.AIDecisionLog.create({
        workspace_id: workspace_id,
        email_message_id: null,
        mode: 'Test',
        input_snapshot: {
          subject: email.subject,
          body: email.body,
          from_email: email.from_email,
        },
        sop_selected_id: response.sop_selection?.sop_id || null,
        sop_selected_version: response.sop_selection?.sop_version || null,
        sop_selection_reason: response.sop_selection?.reason || '',
        classification_labels: response.classification?.labels || [],
        classification_summary: response.classification?.summary || '',
        extracted_fields: response.extracted_fields || {},
        action_selected: response.action?.type || 'NoAction',
        action_payload: response.action?.payload || {},
        compliance_notes: response.action?.compliance_notes || '',
        confidence: response.confidence || 0,
        send_decision: response.send_decision || 'Draft',
        response_subject: response.draft_email?.subject || '',
        response_body_text: response.draft_email?.body_text || '',
        response_body_html: response.draft_email?.body_html || '',
        safety_checks: response.safety_checks || {},
        execution_status: 'NotExecuted'
      });

      totalConfidence += response.confidence || 0;

      if (selectedSOP) {
        sopUsage[selectedSOP.id] = (sopUsage[selectedSOP.id] || 0) + 1;
      } else {
        missingSOPs.push({
          email: email.name,
          subject: email.subject,
          body: email.body,
          classification: response.classification?.summary
        });
      }

      const actionType = response.action?.type || 'NoAction';
      actionBreakdown[actionType] = (actionBreakdown[actionType] || 0) + 1;
    }

    const coverage = ((emails.length - missingSOPs.length) / emails.length) * 100;
    const avgConfidence = totalConfidence / emails.length;

    return Response.json({
      total: emails.length,
      coverage: coverage,
      avgConfidence: avgConfidence,
      sopUsage: sopUsage,
      missingSOPs: missingSOPs,
      actionBreakdown: actionBreakdown,
      results: results
    });
  } catch (error) {
    console.error('Batch test error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});