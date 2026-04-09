import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Palette,
  Plus,
  Edit,
  Trash2,
  Eye,
  Save,
  X,
  Code,
  Type
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/i18n/LanguageProvider';

const defaultVariables = [
  { name: 'customer_name', description: 'Name des Kunden', example: 'Max Mustermann', required: false },
  { name: 'order_id', description: 'Bestellnummer', example: '12345', required: false },
  { name: 'product_name', description: 'Produktname', example: 'Blaues T-Shirt', required: false },
  { name: 'tracking_number', description: 'Tracking-Nummer', example: 'DHL123456789', required: false },
  { name: 'company_name', description: 'Firmenname', example: 'Ihr Shop', required: true },
  { name: 'support_email', description: 'Support E-Mail', example: 'support@shop.de', required: true },
];

export default function EmailDesign() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [previewData, setPreviewData] = useState({});
  const [showPreview, setShowPreview] = useState(false);

  const { data: templates = [], isLoading } = useQuery({
    queryKey: ['emailTemplates'],
    queryFn: () => base44.entities.EmailTemplate.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.EmailTemplate.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emailTemplates'] });
      setEditingTemplate(null);
      toast.success(t.emailDesign.templateCreated);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.EmailTemplate.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emailTemplates'] });
      setEditingTemplate(null);
      toast.success(t.emailDesign.templateUpdated);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.EmailTemplate.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emailTemplates'] });
      toast.success(t.emailDesign.templateDeleted);
    },
  });

  const handleSave = (data) => {
    if (editingTemplate?.id) {
      updateMutation.mutate({ id: editingTemplate.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const renderPreview = (template) => {
    if (!template) return '';
    
    let html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        ${template.header_html || ''}
        <div style="padding: 20px;">
          <p>Sehr geehrte/r {{customer_name}},</p>
          <p>Dies ist ein Beispiel-Inhalt, der von der KI generiert wird.</p>
          <p>Ihre Bestellnummer: {{order_id}}</p>
          <p>Mit freundlichen Grüßen</p>
        </div>
        ${template.signature_html || ''}
        ${template.footer_html || ''}
      </div>
    `;

    // Replace variables with preview data
    Object.entries(previewData).forEach(([key, value]) => {
      html = html.replace(new RegExp(`{{${key}}}`, 'g'), value || `[${key}]`);
    });

    return html;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {t.emailDesign.title}
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            {t.emailDesign.subtitle}
          </p>
        </div>
        <Button
          onClick={() => setEditingTemplate({
            name: '',
            header_html: '',
            footer_html: '',
            signature_html: '',
            tone_guidelines: '',
            variables_schema: defaultVariables,
            active: true,
            category: 'general'
          })}
          className="bg-slate-900 hover:bg-slate-800"
        >
          <Plus className="w-4 h-4 mr-2" />
          {t.emailDesign.createTemplate}
        </Button>
      </div>

      {editingTemplate ? (
        <TemplateEditor
          template={editingTemplate}
          onSave={handleSave}
          onCancel={() => setEditingTemplate(null)}
          previewData={previewData}
          setPreviewData={setPreviewData}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <Card key={template.id} className={cn(!template.active && "opacity-60")}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{template.name}</CardTitle>
                    <div className="flex gap-2 mt-2">
                      <Badge variant="outline" className="text-xs">{template.category}</Badge>
                      <Badge className={template.active ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}>
                        {template.active ? t.emailDesign.active : t.emailDesign.inactive}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 mb-4 line-clamp-2">
                  {template.tone_guidelines || 'Keine Tone Guidelines definiert'}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingTemplate(template)}
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    {t.emailDesign.edit}
                  </Button>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4 mr-1" />
                        {t.emailDesign.preview}
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>{t.emailDesign.preview}: {template.name}</DialogTitle>
                      </DialogHeader>
                      <ScrollArea className="h-[500px]">
                        <div
                          className="border rounded-lg p-4"
                          dangerouslySetInnerHTML={{ __html: renderPreview(template) }}
                        />
                      </ScrollArea>
                    </DialogContent>
                  </Dialog>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deleteMutation.mutate(template.id)}
                    className="text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {templates.length === 0 && !isLoading && (
            <Card className="col-span-full p-12 text-center">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Palette className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-medium text-slate-900 mb-1">{t.emailDesign.noTemplates}</h3>
              <p className="text-slate-500">{t.emailDesign.noTemplatesDesc}</p>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

function TemplateEditor({ template, onSave, onCancel, previewData, setPreviewData }) {
  const { t } = useLanguage();
  const [formData, setFormData] = useState(template);
  const [activeTab, setActiveTab] = useState('general');

  const handleSave = () => {
    if (!formData.name) {
      toast.error(t.emailDesign.nameRequired);
      return;
    }
    onSave(formData);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          {template.id ? t.emailDesign.editTemplate : t.emailDesign.newTemplate}
        </h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onCancel}>
            <X className="w-4 h-4 mr-2" />
            {t.emailDesign.cancel}
          </Button>
          <Button onClick={handleSave} className="bg-slate-900 hover:bg-slate-800">
            <Save className="w-4 h-4 mr-2" />
            {t.emailDesign.save}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Editor */}
        <Card>
          <CardContent className="p-0">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="w-full rounded-none border-b">
                <TabsTrigger value="general">{t.emailDesign.general}</TabsTrigger>
                <TabsTrigger value="header">{t.emailDesign.header}</TabsTrigger>
                <TabsTrigger value="footer">{t.emailDesign.footer}</TabsTrigger>
                <TabsTrigger value="signature">{t.emailDesign.signature}</TabsTrigger>
                <TabsTrigger value="tone">{t.emailDesign.tone}</TabsTrigger>
              </TabsList>

              <TabsContent value="general" className="p-4 space-y-4">
                <div>
                  <Label>{t.emailDesign.name} *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={t.emailDesign.namePlaceholder}
                  />
                </div>
                <div>
                  <Label>{t.emailDesign.category}</Label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full border rounded-md p-2"
                  >
                    <option value="general">General</option>
                    <option value="refund">Refund</option>
                    <option value="replacement">Replacement</option>
                    <option value="info">Info</option>
                    <option value="escalation">Escalation</option>
                  </select>
                </div>
                <div className="flex items-center justify-between">
                  <Label>{t.emailDesign.active}</Label>
                  <Switch
                    checked={formData.active}
                    onCheckedChange={(checked) => setFormData({ ...formData, active: checked })}
                  />
                </div>
              </TabsContent>

              <TabsContent value="header" className="p-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Code className="w-4 h-4" />
                    <Label>{t.emailDesign.headerHtml}</Label>
                  </div>
                  <Textarea
                    value={formData.header_html}
                    onChange={(e) => setFormData({ ...formData, header_html: e.target.value })}
                    placeholder={t.emailDesign.headerPlaceholder}
                    rows={10}
                    className="font-mono text-sm"
                  />
                </div>
              </TabsContent>

              <TabsContent value="footer" className="p-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Code className="w-4 h-4" />
                    <Label>{t.emailDesign.footerHtml}</Label>
                  </div>
                  <Textarea
                    value={formData.footer_html}
                    onChange={(e) => setFormData({ ...formData, footer_html: e.target.value })}
                    placeholder={t.emailDesign.footerPlaceholder}
                    rows={10}
                    className="font-mono text-sm"
                  />
                </div>
              </TabsContent>

              <TabsContent value="signature" className="p-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Code className="w-4 h-4" />
                    <Label>{t.emailDesign.signatureHtml}</Label>
                  </div>
                  <Textarea
                    value={formData.signature_html}
                    onChange={(e) => setFormData({ ...formData, signature_html: e.target.value })}
                    placeholder={t.emailDesign.signaturePlaceholder}
                    rows={6}
                    className="font-mono text-sm"
                  />
                </div>
              </TabsContent>

              <TabsContent value="tone" className="p-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Type className="w-4 h-4" />
                    <Label>{t.emailDesign.toneGuidelines}</Label>
                  </div>
                  <Textarea
                    value={formData.tone_guidelines}
                    onChange={(e) => setFormData({ ...formData, tone_guidelines: e.target.value })}
                    placeholder="- Friendly and professional&#10;- Formal/Informal: You&#10;- No emojis&#10;- Short, clear sentences"
                    rows={10}
                  />
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Preview */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Eye className="w-4 h-4" />
              {t.emailDesign.preview}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 mb-4">
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="Kundenname"
                  value={previewData.customer_name || ''}
                  onChange={(e) => setPreviewData({ ...previewData, customer_name: e.target.value })}
                />
                <Input
                  placeholder="Bestellnummer"
                  value={previewData.order_id || ''}
                  onChange={(e) => setPreviewData({ ...previewData, order_id: e.target.value })}
                />
              </div>
            </div>
            <ScrollArea className="h-[400px] border rounded-lg p-4">
              <div
                dangerouslySetInnerHTML={{
                  __html: `
                    <div style="font-family: Arial, sans-serif;">
                      ${formData.header_html || '<div style="background: #f8f9fa; padding: 20px; text-align: center;"><strong>Ihr Shop</strong></div>'}
                      <div style="padding: 20px;">
                        <p>Sehr geehrte/r ${previewData.customer_name || '[Kundenname]'},</p>
                        <p>vielen Dank für Ihre Nachricht. Hier ist der KI-generierte Inhalt.</p>
                        <p>Ihre Bestellnummer: ${previewData.order_id || '[Bestellnummer]'}</p>
                      </div>
                      ${formData.signature_html || '<p style="padding: 0 20px;"><br>Mit freundlichen Grüßen<br>Ihr Support-Team</p>'}
                      ${formData.footer_html || '<div style="background: #f8f9fa; padding: 20px; font-size: 12px; text-align: center;">© 2024 Ihr Shop</div>'}
                    </div>
                  `
                }}
              />
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}