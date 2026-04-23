import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Tag, Plus, X, Search } from 'lucide-react';
import AccordionSection from './AccordionSection';
import { filterTags } from '../tagsLibrary';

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

function TagPicker({ open, onClose, onAdd, existingTags }) {
  const [query, setQuery] = useState('');
  const ref = useRef(null);
  const inputRef = useRef(null);
  const categories = useMemo(() => filterTags(query, existingTags), [query, existingTags]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setTimeout(() => inputRef.current?.focus(), 0);
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose?.();
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open, onClose]);

  const canCreate = query.trim().length > 0 && !existingTags.includes(query.trim()) && !categories.some(c => c.tags.includes(query.trim()));

  if (!open) return null;

  return (
    <div
      ref={ref}
      style={{
        position: 'absolute', top: '100%', right: 0, marginTop: 6,
        width: 280, maxHeight: 340, overflow: 'hidden',
        background: '#FFFFFF',
        border: '1px solid rgba(226,232,240,0.9)', borderRadius: 10,
        boxShadow: '0 12px 32px rgba(15,23,42,0.12), 0 2px 6px rgba(15,23,42,0.04)',
        zIndex: 200,
        display: 'flex', flexDirection: 'column',
      }}
    >
      {/* Search */}
      <div style={{ padding: 10, borderBottom: '1px solid #F1F5F9', flexShrink: 0 }}>
        <div style={{ position: 'relative' }}>
          <Search size={12} color="#94A3B8" strokeWidth={1.8}
            style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && canCreate) {
                onAdd(query.trim());
                setQuery('');
              }
            }}
            placeholder="Tag suchen oder erstellen…"
            style={{
              width: '100%', height: 30, fontSize: 12.5,
              border: '1px solid #E2E8F0', borderRadius: 6,
              padding: '0 10px 0 30px', color: '#334155', outline: 'none',
              fontFamily: 'inherit', boxSizing: 'border-box',
              background: '#FFFFFF',
            }}
          />
        </div>
      </div>

      {/* List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 0' }}>
        {canCreate && (
          <button
            onClick={() => { onAdd(query.trim()); setQuery(''); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              width: '100%', padding: '8px 12px', border: 'none', cursor: 'pointer',
              fontSize: 12.5, color: '#645CFF', fontWeight: 500, textAlign: 'left',
              background: 'transparent',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#F8F7FC'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <Plus size={12} strokeWidth={2} />
            „{query.trim()}" als Tag erstellen
          </button>
        )}

        {categories.length === 0 && !canCreate && (
          <div style={{ padding: '20px 16px', textAlign: 'center', color: '#94A3B8', fontSize: 12 }}>
            Alle Tags sind schon vergeben.
          </div>
        )}

        {categories.map(cat => (
          <div key={cat.key}>
            <div style={{
              padding: '8px 12px 4px', fontSize: 10, fontWeight: 600,
              color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.06em',
            }}>{cat.label}</div>
            {cat.tags.map(tag => (
              <button
                key={tag}
                onClick={() => onAdd(tag)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  width: '100%', padding: '6px 12px', border: 'none', cursor: 'pointer',
                  fontSize: 12.5, color: '#334155', textAlign: 'left',
                  background: 'transparent',
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#F8FAFC'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              >
                <Tag size={10} color="#94A3B8" strokeWidth={1.8} />
                {tag}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TagsSection({ conversation }) {
  const [tags, setTags] = useState(conversation?.tags || []);
  const [pickerOpen, setPickerOpen] = useState(false);
  const removeTag = (tag) => setTags(prev => prev.filter(t => t !== tag));
  const addTag = (tag) => {
    setTags(prev => prev.includes(tag) ? prev : [...prev, tag]);
    setPickerOpen(false);
  };

  return (
    <AccordionSection
      title="Tags"
      icon={Tag}
      rightAction={{
        element: <Plus size={13} color="#94A3B8" strokeWidth={2} />,
        onClick: () => setPickerOpen(o => !o),
      }}
    >
      <div style={{ position: 'relative' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {tags.length === 0 && (
            <span style={{ fontSize: 12, color: '#94A3B8' }}>Keine Tags</span>
          )}
          {tags.map(tag => (
            <TagPill key={tag} label={tag} onRemove={() => removeTag(tag)} />
          ))}
        </div>
        <TagPicker
          open={pickerOpen}
          onClose={() => setPickerOpen(false)}
          onAdd={addTag}
          existingTags={tags}
        />
      </div>
    </AccordionSection>
  );
}
