import React, { useState } from 'react';
import { toast } from 'sonner';
import RulesListPage from '@/components/comments/rules/RulesListPage';
import RuleEditor from '@/components/comments/rules/RuleEditor';
import { DEFAULT_HIDE_RULES } from '@/components/comments/rules/rulesData';

export default function CommentsAutoHide() {
  const [rules, setRules] = useState(DEFAULT_HIDE_RULES);
  const [editing, setEditing] = useState(null); // null | rule

  const handleToggle = (id, next) => {
    setRules(rs => rs.map(r => r.id === id ? { ...r, enabled: next } : r));
    toast.success(next ? 'Regel aktiviert' : 'Regel pausiert');
  };

  const handleEdit = (rule) => setEditing(rule);

  const handleCreate = () => {
    const ts = Date.now();
    setEditing({
      id: `new-${ts}`,
      type: 'hide',
      name: '',
      description: '',
      enabled: false,
      trigger: 'comment_created',
      conditions: [
        { id: `c-${ts}`, field: 'channel', operator: 'is_one_of', value: [] },
      ],
      actions: [
        { id: `a-${ts}`, type: 'hide_on_platform', delayMinutes: 0 },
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
      return [...rs, { ...rule, id: rule.id.replace(/^new-/, 'r-h-') }];
    });
    setEditing(null);
  };

  const handleDuplicate = () => {
    if (!editing) return;
    const copy = { ...editing, id: `new-${Date.now()}`, name: `${editing.name} (Kopie)`, enabled: false };
    setEditing(copy);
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
      title="Auto-Hide-Regeln"
      subtitle="Lege fest, wann Kommentare automatisch auf der Plattform ausgeblendet werden — Spam, Beleidigungen, Off-Topic. Regeln laufen in der angezeigten Reihenfolge."
      rules={rules}
      onCreate={handleCreate}
      onEdit={handleEdit}
      onToggle={handleToggle}
      actionLabel="versteckt"
    />
  );
}
