import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Save,
  X,
  Plus,
  Trash2,
  CheckCircle2,
  TestTube2,
  AlertCircle,
  History
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import { base44 } from '@/api/base44Client';

const requiredFieldOptions = [
  'order_id',
  'reason',
  'photos',
  'tracking_number',
  'product_sku',
  'customer_email',
  'receipt',
];

export default function SOPEditor({ sop, onSave, onCancel, onStatusChange, onShowHistory }) {
  const { t } = useLanguage();
  
  const actionOptions = [
    { value: 'InfoOnly', label: t.sops.editor.actions.infoOnly },
    { value: 'Replacement', label: t.sops.editor.actions.replacement },
    { value: 'PartialRefund', label: t.sops.editor.actions.partialRefund },
    { value: 'FullRefund', label: t.sops.editor.actions.fullRefund },
    { value: 'RequestMoreInfo', label: t.sops.editor.actions.requestMoreInfo },
    { value: 'EscalateHuman', label: t.sops.editor.actions.escalateHuman },
  ];
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    coverage_criteria: {
      text: '',
      tags: [],
      keywords: [],
      intent_patterns: []
    },
    exclude_keywords: [],
    allowed_actions: [],
    constraints: {
      max_refund_percent: 100,
      max_refund_amount: 500,
      replacement_allowed: false,
      replacement_limit_count: 1,
      required_fields: []
    },
    auto_send_allowed: false,
    auto_send_confidence_threshold: 0.85,
    status: 'Draft',
    response_template: '',
    escalation_rules: {
      escalate_on_repeat: false,
      escalate_on_negative_sentiment: false,
      max_auto_responses: 3
    }
  });

  const [newTag, setNewTag] = useState('');
  const [newKeyword, setNewKeyword] = useState('');
  const [newExcludeKeyword, setNewExcludeKeyword] = useState('');

  useEffect(() => {
    if (sop) {
      setFormData({
        ...formData,
        ...sop,
        coverage_criteria: sop.coverage_criteria || formData.coverage_criteria,
        constraints: sop.constraints || formData.constraints,
        escalation_rules: sop.escalation_rules || formData.escalation_rules
      });
    }
  }, [sop]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNestedChange = (parent, field, value) => {
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      }
    }));
  };

  const addTag = () => {
    if (newTag && !formData.coverage_criteria.tags.includes(newTag)) {
      handleNestedChange('coverage_criteria', 'tags', [...formData.coverage_criteria.tags, newTag]);
      setNewTag('');
    }
  };

  const removeTag = (tag) => {
    handleNestedChange('coverage_criteria', 'tags', formData.coverage_criteria.tags.filter(t => t !== tag));
  };

  const addKeyword = () => {
    if (newKeyword && !formData.coverage_criteria.keywords.includes(newKeyword)) {
      handleNestedChange('coverage_criteria', 'keywords', [...formData.coverage_criteria.keywords, newKeyword]);
      setNewKeyword('');
    }
  };

  const removeKeyword = (keyword) => {
    handleNestedChange('coverage_criteria', 'keywords', formData.coverage_criteria.keywords.filter(k => k !== keyword));
  };

  const addExcludeKeyword = () => {
    if (newExcludeKeyword && !(formData.exclude_keywords || []).includes(newExcludeKeyword)) {
      setFormData(prev => ({ ...prev, exclude_keywords: [...(prev.exclude_keywords || []), newExcludeKeyword] }));
      setNewExcludeKeyword('');
    }
  };

  const removeExcludeKeyword = (kw) => {
    setFormData(prev => ({ ...prev, exclude_keywords: (prev.exclude_keywords || []).filter(k => k !== kw) }));
  };

  const toggleAction = (action) => {
    const actions = formData.allowed_actions || [];
    if (actions.includes(action)) {
      handleChange('allowed_actions', actions.filter(a => a !== action));
    } else {
      handleChange('allowed_actions', [...actions, action]);
    }
  };

  const toggleRequiredField = (field) => {
    const fields = formData.constraints.required_fields || [];
    if (fields.includes(field)) {
      handleNestedChange('constraints', 'required_fields', fields.filter(f => f !== field));
    } else {
      handleNestedChange('constraints', 'required_fields', [...fields, field]);
    }
  };

  const handleSave = async () => {
    // Create version snapshot before saving
    if (sop && sop.id) {
      try {
        await base44.functions.invoke('createSOPVersion', {
          sop_id: sop.id,
          change_summary: 'SOP aktualisiert'
        });
      } catch (e) {
        console.log('Version snapshot failed (non-critical):', e);
      }
    }
    onSave(formData);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          {sop ? `${t.sops.editor.editSOP}: ${sop.title}` : t.sops.editor.createNewSOP}
        </h2>
        <div className="flex items-center gap-2">
          {sop && onShowHistory && (
            <Button variant="outline" onClick={() => onShowHistory(sop)}>
              <History className="w-4 h-4 mr-2" />
              Historie
            </Button>
          )}
          <Button variant="outline" onClick={onCancel}>
            <X className="w-4 h-4 mr-2" />
            {t.sops.form.cancel}
          </Button>
          <Button onClick={handleSave} className="bg-violet-600 hover:bg-violet-700">
            <Save className="w-4 h-4 mr-2" />
            {t.sops.form.save}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t.sops.editor.basicInfo}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>{t.sops.editor.titleLabel}</Label>
              <Input
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                placeholder={t.sops.editor.titlePlaceholder}
              />
            </div>
            <div>
              <Label>{t.sops.editor.descriptionLabel}</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder={t.sops.editor.descriptionPlaceholder}
                rows={3}
              />
            </div>
            <div>
              <Label>{t.sops.editor.statusLabel}</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => handleChange('status', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Draft">{t.sops.editor.statusDraft}</SelectItem>
                  <SelectItem value="Testing">{t.sops.editor.statusTesting}</SelectItem>
                  <SelectItem value="Approved">{t.sops.editor.statusApproved}</SelectItem>
                  <SelectItem value="Archived">{t.sops.editor.statusArchived}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Coverage Criteria */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t.sops.editor.coverageCriteria}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>{t.sops.editor.coverageDescription}</Label>
              <Textarea
                value={formData.coverage_criteria.text}
                onChange={(e) => handleNestedChange('coverage_criteria', 'text', e.target.value)}
                placeholder={t.sops.editor.coveragePlaceholder}
                rows={2}
              />
            </div>

            <div>
              <Label className="mb-2 block">{t.sops.editor.tags}</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder={t.sops.editor.newTag}
                  onKeyPress={(e) => e.key === 'Enter' && addTag()}
                />
                <Button variant="outline" size="icon" onClick={addTag}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-1">
                {formData.coverage_criteria.tags?.map((tag, idx) => (
                  <Badge key={idx} variant="secondary" className="gap-1">
                    {tag}
                    <X className="w-3 h-3 cursor-pointer" onClick={() => removeTag(tag)} />
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <Label className="mb-2 block">{t.sops.editor.keywords}</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  placeholder={t.sops.editor.newKeyword}
                  onKeyPress={(e) => e.key === 'Enter' && addKeyword()}
                />
                <Button variant="outline" size="icon" onClick={addKeyword}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-1">
                {formData.coverage_criteria.keywords?.map((kw, idx) => (
                  <Badge key={idx} variant="outline" className="gap-1">
                    {kw}
                    <X className="w-3 h-3 cursor-pointer" onClick={() => removeKeyword(kw)} />
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Allowed Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t.sops.editor.allowedActionsTitle}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {actionOptions.map((action) => (
                <Button
                  key={action.value}
                  variant={formData.allowed_actions?.includes(action.value) ? "default" : "outline"}
                  className={cn(
                    "justify-start",
                    formData.allowed_actions?.includes(action.value) && "bg-violet-600 hover:bg-violet-700"
                  )}
                  onClick={() => toggleAction(action.value)}
                >
                  {formData.allowed_actions?.includes(action.value) && (
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                  )}
                  {action.label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Constraints */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t.sops.editor.constraints}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>{t.sops.editor.maxRefundPercent}</Label>
                <span className="text-sm font-medium">{formData.constraints.max_refund_percent}%</span>
              </div>
              <Slider
                value={[formData.constraints.max_refund_percent]}
                onValueChange={([value]) => handleNestedChange('constraints', 'max_refund_percent', value)}
                max={100}
                step={5}
              />
            </div>

            <div>
              <Label>{t.sops.editor.maxRefundAmount}</Label>
              <Input
                type="number"
                value={formData.constraints.max_refund_amount}
                onChange={(e) => handleNestedChange('constraints', 'max_refund_amount', parseFloat(e.target.value))}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>{t.sops.editor.replacementAllowed}</Label>
              <Switch
                checked={formData.constraints.replacement_allowed}
                onCheckedChange={(checked) => handleNestedChange('constraints', 'replacement_allowed', checked)}
              />
            </div>

            {formData.constraints.replacement_allowed && (
              <div>
                <Label>{t.sops.editor.maxReplacements}</Label>
                <Input
                  type="number"
                  value={formData.constraints.replacement_limit_count}
                  onChange={(e) => handleNestedChange('constraints', 'replacement_limit_count', parseInt(e.target.value))}
                />
              </div>
            )}

            <Separator />

            <div>
              <Label className="mb-2 block">{t.sops.editor.requiredFields}</Label>
              <div className="flex flex-wrap gap-2">
                {requiredFieldOptions.map((field) => (
                  <Button
                    key={field}
                    variant={formData.constraints.required_fields?.includes(field) ? "default" : "outline"}
                    size="sm"
                    className={cn(
                      formData.constraints.required_fields?.includes(field) && "bg-violet-600 hover:bg-violet-700"
                    )}
                    onClick={() => toggleRequiredField(field)}
                  >
                    {field}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Auto-Send Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t.sops.editor.autoSendSettings}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>{t.sops.editor.enableAutoSend}</Label>
                <p className="text-xs text-slate-500 mt-1">
                  {t.sops.editor.enableAutoSendDesc}
                </p>
              </div>
              <Switch
                checked={formData.auto_send_allowed}
                onCheckedChange={(checked) => handleChange('auto_send_allowed', checked)}
              />
            </div>

            {formData.auto_send_allowed && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>{t.sops.editor.confidenceThreshold}</Label>
                  <span className="text-sm font-medium">{Math.round(formData.auto_send_confidence_threshold * 100)}%</span>
                </div>
                <Slider
                  value={[formData.auto_send_confidence_threshold * 100]}
                  onValueChange={([value]) => handleChange('auto_send_confidence_threshold', value / 100)}
                  max={100}
                  min={50}
                  step={5}
                />
                <p className="text-xs text-slate-500 mt-1">
                  {t.sops.editor.confidenceThresholdDesc}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Response Template */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">{t.sops.editor.responseTemplate}</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={formData.response_template}
              onChange={(e) => handleChange('response_template', e.target.value)}
              placeholder={t.sops.editor.responseTemplatePlaceholder}
              rows={6}
            />
            <p className="text-xs text-slate-500 mt-2">
              {t.sops.editor.availableVariables}: {'{{customer_name}}'}, {'{{order_id}}'}, {'{{product_name}}'}, {'{{tracking_number}}'}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}