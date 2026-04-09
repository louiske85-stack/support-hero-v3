import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Bot,
  Send,
  Save,
  CheckCircle2,
  AlertCircle,
  FileText,
  Zap,
  Shield,
  Edit3,
  UserX,
  RefreshCw,
  FileQuestion
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/i18n/LanguageProvider';

const getActionLabels = (t) => ({
  InfoOnly: { label: t.aiDecision.actions.infoOnly, color: 'bg-blue-100 text-blue-700' },
  Replacement: { label: t.aiDecision.actions.replacement, color: 'bg-purple-100 text-purple-700' },
  PartialRefund: { label: t.aiDecision.actions.partialRefund, color: 'bg-amber-100 text-amber-700' },
  FullRefund: { label: t.aiDecision.actions.fullRefund, color: 'bg-red-100 text-red-700' },
  RequestMoreInfo: { label: t.aiDecision.actions.requestMoreInfo, color: 'bg-cyan-100 text-cyan-700' },
  EscalateHuman: { label: t.aiDecision.actions.escalateHuman, color: 'bg-orange-100 text-orange-700' },
  NoAction: { label: t.aiDecision.actions.noAction, color: 'bg-slate-100 text-slate-700' },
});

export default function AIDecisionPanel({
  decision,
  sop,
  onGenerateDecision,
  onSaveDraft,
  onApproveAndSend,
  onSendNow,
  onMarkNeedsSOP,
  onEscalateHuman,
  generating,
  email
}) {
  const { t } = useLanguage();
  const actionLabels = getActionLabels(t);
  const [editedResponse, setEditedResponse] = useState(decision?.response_body_text || '');
  const [isEditing, setIsEditing] = useState(false);

  React.useEffect(() => {
    if (decision?.response_body_text) {
      setEditedResponse(decision.response_body_text);
    }
  }, [decision]);

  const confidenceColor = (confidence) => {
    if (confidence >= 0.85) return 'text-green-600';
    if (confidence >= 0.7) return 'text-amber-600';
    return 'text-red-600';
  };

  const SafetyCheck = ({ label, passed }) => (
    <div className="flex items-center justify-between py-1">
      <span className="text-sm text-slate-600">{label}</span>
      {passed ? (
        <CheckCircle2 className="w-4 h-4 text-green-500" />
      ) : (
        <AlertCircle className="w-4 h-4 text-red-500" />
      )}
    </div>
  );

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Bot className="w-5 h-5 text-violet-600" />
            {t.aiDecision.title}
          </CardTitle>
          <Button
            onClick={() => onGenerateDecision(false)}
            disabled={generating || !email}
            size="sm"
            className="bg-violet-600 hover:bg-violet-700"
          >
            {generating ? (
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Zap className="w-4 h-4 mr-2" />
            )}
            {decision ? t.aiDecision.regenerate : t.aiDecision.generate}
          </Button>
        </div>
      </CardHeader>

      {!decision && !generating && (
        <CardContent>
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-violet-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bot className="w-8 h-8 text-violet-400" />
            </div>
            <h3 className="text-lg font-medium text-slate-900 mb-1">{t.aiDecision.noDecision}</h3>
            <p className="text-slate-500 mb-4">
              {t.aiDecision.noDecisionDesc}
            </p>
          </div>
        </CardContent>
      )}

      {generating && (
        <CardContent>
          <div className="text-center py-8">
            <RefreshCw className="w-12 h-12 text-violet-500 animate-spin mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-1">{t.aiDecision.analyzing}</h3>
            <p className="text-slate-500">{t.aiDecision.analyzingDesc}</p>
          </div>
        </CardContent>
      )}

      {decision && !generating && (
        <CardContent className="p-0">
          <Tabs defaultValue="decision" className="w-full">
            <TabsList className="w-full rounded-none border-b">
              <TabsTrigger value="decision" className="flex-1">{t.aiDecision.tabs.decision}</TabsTrigger>
              <TabsTrigger value="response" className="flex-1">{t.aiDecision.tabs.response}</TabsTrigger>
              <TabsTrigger value="safety" className="flex-1">{t.aiDecision.tabs.safety}</TabsTrigger>
            </TabsList>

            <TabsContent value="decision" className="p-4 space-y-4">
              {/* SOP Selection */}
              <div className="bg-slate-50 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-4 h-4 text-slate-500" />
                  <span className="text-sm font-medium text-slate-700">{t.aiDecision.sopSelection}</span>
                </div>
                {sop ? (
                  <div>
                    <p className="font-medium text-slate-900">{sop.title}</p>
                    <p className="text-sm text-slate-500 mt-1">{decision.sop_selection_reason}</p>
                    <Badge variant="outline" className="mt-2">{t.aiDecision.version} {decision.sop_selected_version}</Badge>
                  </div>
                ) : (
                  <p className="text-amber-600 font-medium">{t.aiDecision.noSOPFound}</p>
                )}
              </div>

              {/* Confidence */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-700">{t.aiDecision.confidence}</span>
                  <span className={cn("font-bold", confidenceColor(decision.confidence))}>
                    {Math.round(decision.confidence * 100)}%
                  </span>
                </div>
                <Progress value={decision.confidence * 100} className="h-2" />
              </div>

              {/* Action */}
              <div className="bg-slate-50 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-slate-500" />
                  <span className="text-sm font-medium text-slate-700">{t.aiDecision.action}</span>
                </div>
                <Badge className={cn("text-sm", actionLabels[decision.action_selected]?.color)}>
                  {actionLabels[decision.action_selected]?.label || decision.action_selected}
                </Badge>
                {decision.action_payload && Object.keys(decision.action_payload).length > 0 && (
                  <div className="mt-2 text-sm text-slate-600">
                    {decision.action_payload.refund_percent && (
                      <p>{t.aiDecision.refund}: {decision.action_payload.refund_percent}%</p>
                    )}
                    {decision.action_payload.refund_amount && (
                      <p>{t.aiDecision.amount}: {decision.action_payload.refund_amount}€</p>
                    )}
                  </div>
                )}
                {decision.compliance_notes && (
                  <p className="text-xs text-slate-500 mt-2">{decision.compliance_notes}</p>
                )}
              </div>

              {/* Classification */}
              {decision.classification_labels && decision.classification_labels.length > 0 && (
                <div>
                  <span className="text-sm font-medium text-slate-700 block mb-2">{t.aiDecision.classification}</span>
                  <div className="flex flex-wrap gap-1">
                    {decision.classification_labels.map((label, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">{label}</Badge>
                    ))}
                  </div>
                  {decision.classification_summary && (
                    <p className="text-sm text-slate-600 mt-2">{decision.classification_summary}</p>
                  )}
                </div>
              )}

              {/* Send Decision */}
              <div className="bg-slate-50 rounded-lg p-3">
                <span className="text-sm font-medium text-slate-700 block mb-2">{t.aiDecision.sendDecision}</span>
                <Badge
                  className={cn(
                    decision.send_decision === 'AutoSendAllowed' && 'bg-green-100 text-green-700',
                    decision.send_decision === 'Draft' && 'bg-amber-100 text-amber-700',
                    decision.send_decision === 'AutoSendBlocked' && 'bg-red-100 text-red-700',
                    decision.send_decision === 'NeedsHuman' && 'bg-orange-100 text-orange-700',
                    decision.send_decision === 'NeedsSOP' && 'bg-purple-100 text-purple-700'
                  )}
                >
                  {decision.send_decision}
                </Badge>
              </div>
            </TabsContent>

            <TabsContent value="response" className="p-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">{t.aiDecision.responseDraft}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsEditing(!isEditing)}
                  >
                    <Edit3 className="w-4 h-4 mr-1" />
                    {isEditing ? t.aiDecision.preview : t.aiDecision.edit}
                  </Button>
                </div>

                {decision.response_subject && (
                  <div className="bg-slate-50 rounded-lg p-3">
                    <span className="text-xs text-slate-500">{t.aiDecision.subject}</span>
                    <p className="font-medium">{decision.response_subject}</p>
                  </div>
                )}

                {isEditing ? (
                  <Textarea
                    value={editedResponse}
                    onChange={(e) => setEditedResponse(e.target.value)}
                    className="min-h-[200px]"
                  />
                ) : (
                  <ScrollArea className="h-[200px] bg-slate-50 rounded-lg p-3">
                    <div className="whitespace-pre-wrap text-sm">
                      {editedResponse || decision.response_body_text}
                    </div>
                  </ScrollArea>
                )}
              </div>
            </TabsContent>

            <TabsContent value="safety" className="p-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="w-5 h-5 text-slate-500" />
                  <span className="font-medium text-slate-700">{t.aiDecision.safetyChecks}</span>
                </div>
                {decision.safety_checks && (
                  <>
                    <SafetyCheck
                      label={t.aiDecision.checks.usedOnlySOPRules}
                      passed={decision.safety_checks.used_only_sop_rules}
                    />
                    <SafetyCheck
                      label={t.aiDecision.checks.actionAllowedBySOP}
                      passed={decision.safety_checks.action_allowed_by_sop}
                    />
                    <SafetyCheck
                      label={t.aiDecision.checks.withinSOPConstraints}
                      passed={decision.safety_checks.within_sop_constraints}
                    />
                    <SafetyCheck
                      label={t.aiDecision.checks.withinGlobalConstraints}
                      passed={decision.safety_checks.within_global_constraints}
                    />
                    <SafetyCheck
                      label={t.aiDecision.checks.hasRequiredFields}
                      passed={decision.safety_checks.has_required_fields}
                    />
                    <SafetyCheck
                      label={t.aiDecision.checks.autoSendAllowed}
                      passed={decision.safety_checks.auto_send_allowed}
                    />
                    {decision.safety_checks.sop_approved !== undefined && (
                      <SafetyCheck
                        label={t.aiDecision.checks.sopApproved}
                        passed={decision.safety_checks.sop_approved}
                      />
                    )}
                    {decision.safety_checks.confidence_met !== undefined && (
                      <SafetyCheck
                        label={t.aiDecision.checks.confidenceMet}
                        passed={decision.safety_checks.confidence_met}
                      />
                    )}
                    {decision.safety_checks.auto_send_gate_passed !== undefined && (
                      <SafetyCheck
                        label={t.aiDecision.checks.autoSendGatePassed}
                        passed={decision.safety_checks.auto_send_gate_passed}
                      />
                    )}
                  </>
                )}
              </div>
            </TabsContent>
          </Tabs>

          <Separator />

          <div className="p-4 flex flex-wrap gap-2">
            <Button
              onClick={() => onSaveDraft(editedResponse)}
              variant="outline"
              size="sm"
            >
              <Save className="w-4 h-4 mr-1" />
              {t.aiDecision.buttons.saveDraft}
            </Button>
            <Button
              onClick={() => onApproveAndSend(editedResponse)}
              size="sm"
              className="bg-green-600 hover:bg-green-700"
            >
              <CheckCircle2 className="w-4 h-4 mr-1" />
              {t.aiDecision.buttons.createDraft}
            </Button>
            <Button
              onClick={() => onSendNow(editedResponse)}
              size="sm"
              className="bg-violet-600 hover:bg-violet-700"
            >
              <Send className="w-4 h-4 mr-1" />
              {t.aiDecision.buttons.sendNow}
            </Button>
            <Button
              onClick={onMarkNeedsSOP}
              variant="outline"
              size="sm"
              className="text-purple-600 border-purple-200 hover:bg-purple-50"
            >
              <FileQuestion className="w-4 h-4 mr-1" />
              {t.aiDecision.buttons.needsSOP}
            </Button>
            <Button
              onClick={onEscalateHuman}
              variant="outline"
              size="sm"
              className="text-orange-600 border-orange-200 hover:bg-orange-50"
            >
              <UserX className="w-4 h-4 mr-1" />
              {t.aiDecision.buttons.escalate}
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
}