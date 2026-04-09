import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import InboxSidebarNew from '@/components/inbox/InboxSidebarNew';
import InboxMainListNew from '@/components/inbox/InboxMainListNew';
import InboxDetailPanelNew from '@/components/inbox/InboxDetailPanelNew';
import RealTimeUpdates from '@/components/inbox/RealTimeUpdates';
import AutoRefresh from '@/components/inbox/AutoRefresh';
import { toast } from 'sonner';

export default function InboxNewPage() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [activeFilter, setActiveFilter] = useState('inbox');
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [currentDecision, setCurrentDecision] = useState(null);
  const [currentSOP, setCurrentSOP] = useState(null);
  const [workspaceId, setWorkspaceId] = useState(null);

  // Fetch workspace & emails
  const { data: emails = [], isLoading: emailsLoading, refetch: refetchEmails } = useQuery({
    queryKey: ['emails', activeFilter, workspaceId],
    queryFn: async () => {
      try {
        const user = await base44.auth.me();
        
        const workspaces = await base44.entities.Workspace.filter({
          owner_email: user.email
        });
        
        let workspace_id;
        if (workspaces.length === 0) {
          const wsResponse = await base44.functions.invoke('ensureWorkspace');
          workspace_id = wsResponse.data.workspace_id;
        } else {
          workspace_id = workspaces[0].id;
        }
        
        setWorkspaceId(workspace_id);
        
        let query = { workspace_id, deleted_at: null };
        
        if (activeFilter === 'sent') {
          query.state = 'Sent';
        } else if (activeFilter === 'drafts') {
          query.state = 'Draft';
        } else if (activeFilter === 'inbox') {
          query.state = { $in: ['Unassigned', 'NeedsSOP', 'NeedsHuman', 'Draft', 'Processing'] };
        }

        const result = await base44.entities.EmailMessage.filter(query, '-received_at', 500);
        
        if (result.length === 0) {
          const oldEmails = await base44.entities.EmailMessage.filter({
            created_by: user.email,
            deleted_at: null
          }, '-received_at', 500);
          
          if (oldEmails.length > 0) {
            for (const email of oldEmails) {
              if (!email.workspace_id) {
                await base44.entities.EmailMessage.update(email.id, {
                  workspace_id
                });
              }
            }
            return await base44.entities.EmailMessage.filter(query, '-received_at', 500);
          }
        }
        
        return result;
      } catch (e) {
        console.error('Error fetching emails:', e);
        return [];
      }
    },
    staleTime: 60000,
    gcTime: 300000,
  });

  // Fetch SOPs
  const { data: sops = [] } = useQuery({
    queryKey: ['sops', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return [];
      try {
        return await base44.entities.SOP.filter({ workspace_id: workspaceId, status: { $in: ['Approved', 'Testing'] } });
      } catch (e) {
        console.error('Error fetching SOPs:', e);
        return [];
      }
    },
    enabled: !!workspaceId,
    staleTime: 60000,
  });

  // Fetch decision logs
  const { data: decisionLogs = [] } = useQuery({
    queryKey: ['decisionLogs', selectedEmail?.id],
    queryFn: () => base44.entities.AIDecisionLog.filter({ email_message_id: selectedEmail?.id }, '-created_date'),
    enabled: !!selectedEmail?.id,
  });

  // Fetch global settings
  const { data: settings = {} } = useQuery({
    queryKey: ['globalSettings', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return {};
      try {
        const result = await base44.entities.GlobalSettings.filter({ workspace_id: workspaceId });
        return result[0] || {};
      } catch (e) {
        console.error('Error fetching settings:', e);
        return {};
      }
    },
    enabled: !!workspaceId,
    staleTime: 60000,
  });

  // Update decision when logs change
  useEffect(() => {
    if (decisionLogs.length > 0) {
      const latest = decisionLogs[0];
      setCurrentDecision(latest);
      if (latest.sop_selected_id) {
        const sop = sops.find(s => s.id === latest.sop_selected_id);
        setCurrentSOP(sop || null);
      } else {
        setCurrentSOP(null);
      }
    } else {
      setCurrentDecision(null);
      setCurrentSOP(null);
    }
  }, [decisionLogs, sops]);

  // Auto-generate decision when email selected
  useEffect(() => {
    if (selectedEmail && decisionLogs.length === 0 && !generating) {
      handleGenerateDecision(false);
    }
  }, [selectedEmail?.id]);

  // Generate AI decision
  const handleGenerateDecision = async (testMode = false) => {
    if (!selectedEmail) return;
    
    setGenerating(true);
    try {
      const startTime = Date.now();
      
      const prompt = `
Du bist ein Support-Entscheidungs-Agent. Analysiere diese Kunden-E-Mail und triff eine Entscheidung basierend auf den verfügbaren SOPs.

E-MAIL:
Von: ${selectedEmail.from_email}
Betreff: ${selectedEmail.subject}
Inhalt: ${selectedEmail.body_plain}
${selectedEmail.order_id ? `Bestellnummer: ${selectedEmail.order_id}` : ''}

VERFÜGBARE SOPs:
${sops.map(sop => `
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
Human Review für Refunds: ${settings.require_human_review_for_refunds}
Human Review für Replacements: ${settings.require_human_review_for_replacements}

MODE: ${testMode ? 'Test' : 'Live'}

Antworte AUSSCHLIESSLICH mit einem validen JSON-Objekt im folgenden Format:
{
  "sop_selection": { "sop_id": "string oder null", "sop_version": number oder null, "reason": "string" },
  "classification": { "labels": ["array"], "summary": "string" },
  "extracted_fields": { "order_id": "falls vorhanden", "reason": "string", "product_info": "falls genannt" },
  "action": { "type": "InfoOnly|Replacement|PartialRefund|FullRefund|RequestMoreInfo|EscalateHuman|NoAction", "payload": {}, "compliance_notes": "string" },
  "confidence": 0.0-1.0,
  "send_decision": "Draft|AutoSendAllowed|AutoSendBlocked|NeedsSOP|NeedsHuman",
  "draft_email": { "subject": "string", "body_text": "string", "body_html": "string", "template_id": "" },
  "safety_checks": { "used_only_sop_rules": true/false, "action_allowed_by_sop": true/false, "within_sop_constraints": true/false, "within_global_constraints": true/false, "has_required_fields": true/false, "auto_send_allowed": true/false }
}
`;

      const response = await base44.integrations.Core.InvokeLLM({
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

      const processingTime = Date.now() - startTime;

      const selectedSOP = response.sop_selection?.sop_id 
        ? sops.find(s => s.id === response.sop_selection.sop_id) 
        : null;
      
      const safetyChecks = response.safety_checks || {};
      const allSafetyPassed = Object.values(safetyChecks).every(v => v === true);
      const sopApproved = selectedSOP?.status === 'Approved';
      const sopAutoSendAllowed = selectedSOP?.auto_send_allowed === true;
      const confidenceThreshold = Math.max(
        selectedSOP?.auto_send_confidence_threshold || 0.85,
        settings.global_auto_send_min_confidence || 0.85
      );
      const confidenceMet = (response.confidence || 0) >= confidenceThreshold;
      
      let finalSendDecision = response.send_decision || 'Draft';
      if (finalSendDecision === 'AutoSendAllowed') {
        if (!allSafetyPassed || !sopApproved || !sopAutoSendAllowed || !confidenceMet) {
          finalSendDecision = 'AutoSendBlocked';
        }
      }

      const logData = {
        workspace_id: workspaceId,
        email_message_id: selectedEmail.id,
        mode: testMode ? 'Test' : 'Live',
        input_snapshot: {
          subject: selectedEmail.subject,
          body: selectedEmail.body_plain,
          from_email: selectedEmail.from_email,
          order_context: selectedEmail.order_context || (selectedEmail.order_id ? { order_id: selectedEmail.order_id } : null)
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
        send_decision: finalSendDecision,
        response_subject: response.draft_email?.subject || '',
        response_body_html: response.draft_email?.body_html || '',
        response_body_text: response.draft_email?.body_text || '',
        template_id_used: response.draft_email?.template_id || '',
        safety_checks: {
          ...safetyChecks,
          sop_approved: sopApproved,
          confidence_met: confidenceMet,
          auto_send_gate_passed: allSafetyPassed && sopApproved && sopAutoSendAllowed && confidenceMet
        },
        execution_status: 'NotExecuted',
        processing_time_ms: processingTime,
        gmail_thread_id: selectedEmail.thread_id || null
      };

      const createdLog = await base44.entities.AIDecisionLog.create(logData);

      let newState = selectedEmail.state;
      if (finalSendDecision === 'NeedsSOP') {
        newState = 'NeedsSOP';
      } else if (finalSendDecision === 'NeedsHuman') {
        newState = 'NeedsHuman';
      } else if (finalSendDecision === 'AutoSendAllowed' && !testMode) {
        newState = 'AutoSendQueued';
      } else if (finalSendDecision === 'AutoSendBlocked') {
        newState = 'Draft';
      } else {
        newState = 'Draft';
      }

      await base44.entities.EmailMessage.update(selectedEmail.id, {
        state: newState,
        last_ai_decision_id: createdLog.id,
        processed_at: new Date().toISOString()
      });

      queryClient.invalidateQueries({ queryKey: ['emails'] });
      queryClient.invalidateQueries({ queryKey: ['decisionLogs', selectedEmail.id] });

      toast.success(t.inbox?.messages?.aiGenerated || 'AI-Analyse erstellt');
    } catch (error) {
      console.error('Error generating decision:', error);
      toast.error(t.inbox?.messages?.error || 'Fehler bei AI-Analyse');
    } finally {
      setGenerating(false);
    }
  };

  const handleApproveAndSend = async (editedResponse) => {
    if (!selectedEmail || !currentDecision) return;
    
    try {
      const response = await base44.functions.invoke('gmailCreateDraft', {
        to: selectedEmail.from_email,
        subject: currentDecision.response_subject || `Re: ${selectedEmail.subject}`,
        body_text: editedResponse || currentDecision.response_body_text,
        body_html: currentDecision.response_body_html || `<p>${(editedResponse || currentDecision.response_body_text).replace(/\n/g, '<br>')}</p>`,
        thread_id: selectedEmail.thread_id,
        integration_account_id: selectedEmail.integration_account_id
      });
      
      const gmailDraftId = response.data.draft_id;
      
      await base44.entities.AIDecisionLog.update(currentDecision.id, {
        execution_status: 'DraftCreated',
        gmail_draft_id: gmailDraftId,
        execution_result: {
          draft_created_at: new Date().toISOString(),
          draft_id: gmailDraftId
        }
      });
      
      await base44.entities.EmailMessage.update(selectedEmail.id, { 
        state: 'Draft' 
      });
      
      queryClient.invalidateQueries({ queryKey: ['emails'] });
      queryClient.invalidateQueries({ queryKey: ['decisionLogs', selectedEmail.id] });
      toast.success(t.inbox?.messages?.gmailDraftCreated || 'Draft erstellt');
    } catch (error) {
      console.error('Draft creation error:', error);
      toast.error('Fehler beim Erstellen des Drafts: ' + error.message);
    }
  };

  const handleSendNow = async () => {
    if (!selectedEmail || !currentDecision) return;
    
    if (!currentDecision.gmail_draft_id) {
      toast.error(t.inbox?.messages?.noDraft || 'Kein Draft vorhanden');
      return;
    }
    
    try {
      const response = await base44.functions.invoke('gmailSendDraft', {
        draft_id: currentDecision.gmail_draft_id,
        integration_account_id: selectedEmail.integration_account_id
      });
      
      const gmailSendId = response.data.message_id;
      
      await base44.entities.AIDecisionLog.update(currentDecision.id, {
        execution_status: 'Sent',
        gmail_send_id: gmailSendId,
        execution_result: {
          sent_at: new Date().toISOString(),
          message_id: gmailSendId
        }
      });
      
      await base44.entities.EmailMessage.update(selectedEmail.id, { 
        state: 'Sent' 
      });
      
      queryClient.invalidateQueries({ queryKey: ['emails'] });
      queryClient.invalidateQueries({ queryKey: ['decisionLogs', selectedEmail.id] });
      toast.success(t.inbox?.messages?.emailSent || 'E-Mail versendet');
    } catch (error) {
      console.error('Send error:', error);
      toast.error('Fehler beim Senden: ' + error.message);
    }
  };

  const counts = {
    inbox: emails.filter(e => !e.deleted_at && e.state !== 'Sent').length,
    sent: emails.filter(e => e.state === 'Sent').length,
    drafts: emails.filter(e => e.state === 'Draft').length,
    unread: emails.filter(e => e.read_status === 'unread').length,
    trash: emails.filter(e => e.deleted_at).length,
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      <RealTimeUpdates onUpdate={refetchEmails} />
      <AutoRefresh onRefresh={refetchEmails} />

      <InboxSidebarNew
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        counts={counts}
      />

      <InboxMainListNew
        emails={emails}
        selectedEmail={selectedEmail}
        onSelectEmail={setSelectedEmail}
        isLoading={emailsLoading}
        activeFilter={activeFilter}
      />

      {selectedEmail && (
        <InboxDetailPanelNew
          email={selectedEmail}
          decision={currentDecision}
          sop={currentSOP}
          generating={generating}
          onGenerateDecision={handleGenerateDecision}
          onApproveAndSend={handleApproveAndSend}
          onSendNow={handleSendNow}
        />
      )}
    </div>
  );
}