import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Plus, 
  Mail, 
  Edit2, 
  Trash2, 
  Copy,
  FileText,
  CheckCircle2
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const TEMPLATE_CATEGORIES = [
  { value: 'refund', label: 'Rückerstattung', icon: '💰' },
  { value: 'tracking', label: 'Sendungsverfolgung', icon: '📦' },
  { value: 'replacement', label: 'Ersatzlieferung', icon: '🔄' },
  { value: 'info', label: 'Information', icon: 'ℹ️' },
  { value: 'apology', label: 'Entschuldigung', icon: '🙏' },
  { value: 'custom', label: 'Benutzerdefiniert', icon: '✨' },
];

export default function EmailTemplates({ onSelect }) {
  const [showDialog, setShowDialog] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'custom',
    subject: '',
    body: '',
    variables: []
  });
  
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: templates = [] } = useQuery({
    queryKey: ['emailTemplates', user?.email],
    queryFn: async () => {
      if (!user) return [];
      // Using GlobalSettings to store templates for now
      const settings = await base44.entities.GlobalSettings.filter({ 
        created_by: user.email 
      });
      return settings[0]?.email_templates || [];
    },
    enabled: !!user,
  });

  const saveMutation = useMutation({
    mutationFn: async (template) => {
      const settings = await base44.entities.GlobalSettings.filter({ 
        created_by: user.email 
      });
      const currentTemplates = settings[0]?.email_templates || [];
      
      let updatedTemplates;
      if (editingTemplate) {
        updatedTemplates = currentTemplates.map(t => 
          t.id === editingTemplate.id ? { ...template, id: t.id } : t
        );
      } else {
        updatedTemplates = [...currentTemplates, { ...template, id: Date.now().toString() }];
      }

      if (settings[0]) {
        await base44.entities.GlobalSettings.update(settings[0].id, {
          email_templates: updatedTemplates
        });
      } else {
        await base44.entities.GlobalSettings.create({
          email_templates: updatedTemplates
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emailTemplates'] });
      setShowDialog(false);
      resetForm();
      toast.success(editingTemplate ? 'Vorlage aktualisiert' : 'Vorlage erstellt');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (templateId) => {
      const settings = await base44.entities.GlobalSettings.filter({ 
        created_by: user.email 
      });
      const updatedTemplates = settings[0]?.email_templates?.filter(t => t.id !== templateId) || [];
      
      await base44.entities.GlobalSettings.update(settings[0].id, {
        email_templates: updatedTemplates
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emailTemplates'] });
      toast.success('Vorlage gelöscht');
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      category: 'custom',
      subject: '',
      body: '',
      variables: []
    });
    setEditingTemplate(null);
  };

  const handleCreate = () => {
    resetForm();
    setShowDialog(true);
  };

  const handleEdit = (template) => {
    setEditingTemplate(template);
    setFormData(template);
    setShowDialog(true);
  };

  const handleSave = () => {
    if (!formData.name || !formData.subject || !formData.body) {
      toast.error('Bitte alle Felder ausfüllen');
      return;
    }
    saveMutation.mutate(formData);
  };

  const handleUse = (template) => {
    if (onSelect) {
      onSelect(template);
    }
    toast.success('Vorlage wurde eingefügt');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <Mail className="w-5 h-5 text-violet-600" />
          E-Mail Vorlagen
        </h3>
        <Button onClick={handleCreate} size="sm">
          <Plus className="w-4 h-4 mr-2" />
          Neue Vorlage
        </Button>
      </div>

      <ScrollArea className="h-[400px]">
        <div className="grid gap-3">
          {templates.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500">Noch keine Vorlagen erstellt</p>
              </CardContent>
            </Card>
          ) : (
            templates.map((template) => {
              const category = TEMPLATE_CATEGORIES.find(c => c.value === template.category);
              
              return (
                <Card key={template.id} className="hover:border-violet-300 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-lg">{category?.icon}</span>
                          <h4 className="font-semibold text-slate-900 dark:text-white truncate">
                            {template.name}
                          </h4>
                          <Badge variant="outline" className="text-xs">
                            {category?.label}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-2 line-clamp-1">
                          <strong>Betreff:</strong> {template.subject}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-500 line-clamp-2">
                          {template.body}
                        </p>
                      </div>
                      <div className="flex gap-1 flex-shrink-0">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleUse(template)}
                          title="Vorlage verwenden"
                        >
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleEdit(template)}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => {
                            if (confirm('Vorlage wirklich löschen?')) {
                              deleteMutation.mutate(template.id);
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </ScrollArea>

      {/* Create/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingTemplate ? 'Vorlage bearbeiten' : 'Neue Vorlage'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="z.B. Rückerstattung bei defektem Produkt"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Kategorie</label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TEMPLATE_CATEGORIES.map(cat => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.icon} {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Betreff</label>
              <Input
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="E-Mail Betreff"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Nachricht</label>
              <Textarea
                value={formData.body}
                onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                placeholder="E-Mail Text..."
                rows={10}
              />
              <p className="text-xs text-slate-500 mt-1">
                Tipp: Verwende Platzhalter wie {'{customer_name}'}, {'{order_number}'}, {'{product_name}'}
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleSave}>
              {editingTemplate ? 'Aktualisieren' : 'Erstellen'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}