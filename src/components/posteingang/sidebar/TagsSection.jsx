import React, { useState } from 'react';
import { Tag, Plus, X } from 'lucide-react';
import AccordionSection from './AccordionSection';

function TagPill({ label, onRemove }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 10px', borderRadius: 9999,
      background: '#F1F5F9', fontSize: 12, color: '#334155', fontWeight: 500,
    }}>
      {label}
      <button
        onClick={onRemove}
        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}
      >
        <X size={10} color="#94A3B8" strokeWidth={2} />
      </button>
    </span>
  );
}

export default function TagsSection({ conversation }) {
  const [tags, setTags] = useState(conversation?.tags || []);
  const removeTag = (tag) => setTags(prev => prev.filter(t => t !== tag));

  return (
    <AccordionSection
      title="Tags"
      icon={Tag}
      rightAction={{
        element: <Plus size={13} color="#94A3B8" strokeWidth={2} />,
        onClick: () => {},
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {tags.length === 0 && (
          <span style={{ fontSize: 12, color: '#94A3B8' }}>Keine Tags</span>
        )}
        {tags.map(tag => (
          <TagPill key={tag} label={tag} onRemove={() => removeTag(tag)} />
        ))}
      </div>
    </AccordionSection>
  );
}