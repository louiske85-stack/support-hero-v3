import React, { useState } from 'react';
import { toast } from 'sonner';
import RulesListPage from '@/components/comments/rules/RulesListPage';
import RuleEditor from '@/components/comments/rules/RuleEditor';
import { DEFAULT_REPLY_RULES } from '@/components/comments/rules/rulesData';

export default function CommentsAutoReply() {
  const [rules, setRules] = useState(DEFAULT_REPLY_RULES);
  const [editing, setEditing] = useState(null);

  const handleToggle = (id, next) => {
    setRules(rs => rs.map(r => r.id === id ? { ...r, enabled: next } : r));
    toast.success(next ? 'Regel aktiviert' : 'Regel pausiert');
  };

  const handleEdit = (rule) => setEditing(rule);

  const handleCreate = () => {
    const ts = Date.now();
    setEditing({
      id: `new-${ts}`,
      type: 'reply',
      name: '',
      description: '',
      enabled: false,
      trigger: 'comment_created',
      conditions: [
        { id: `c-${ts}`, field: 'intent', operator: 'is', value: 'question' },
      ],
      actions: [
        { id: `a-${ts}`, type: 'reply_public', delayMinutes: 5, template: '' },
      ],
      lastRun: null,
      matchCount30d: 0,
      joinOp: 'AND',
    });
  };

  const handleSave = (rule) => {
    setRules(rs => {
      const exists = rs.find(r => r.id === rule.id);
      if (exists) return rs.map(r => r.id === rule.id ? rule : r);
      return [...rs, { ...rule, id: rule.id.replace(/^new-/, 'r-r-') }];
    });
    setEditing(null);
  };

  const handleDuplicate = () => {
    if (!editing) return;
    setEditing({ ...editing, id: `new-${Date.now()}`, name: `${editing.name} (Kopie)`, enabled: false });
    toast.info('Regel als Entwurf dupliziert');
  };

  const handleDelete = () => {
    if (!editing) return;
    setRules(rs => rs.filter(r => r.id !== editing.id));
    setEditing(null);
    toast.success('Regel gelöscht');
  };

  if (editing) {
    return (
      <RuleEditor
        rule={editing}
        onSave={handleSave}
        onCancel={() => setEditing(null)}
        onDuplicate={handleDuplicate}
        onDelete={handleDelete}
      />
    );
  }

  return (
    <RulesListPage
      title="Auto-Antworten"
      subtitle="Erkenne typische Fragen und antworte automatisch — öffentlich oder als DM. Mit Verzögerung, damit Antworten nicht roboterhaft wirken."
      rules={rules}
      onCreate={handleCreate}
      onEdit={handleEdit}
      onToggle={handleToggle}
      actionLabel="geantwortet"
    />
  );
}
