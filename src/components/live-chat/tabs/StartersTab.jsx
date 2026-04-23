import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, GripVertical, Check, X, Tag, ArrowRight, MessageCircle, Sparkles } from 'lucide-react';
import {
  loadStarters, saveStarters, loadAppearance,
  loadStartersEnabled, saveStartersEnabled,
} from '../widgetStore';
import { Section, Toggle } from './_shared.jsx';

const INTENT_OPTIONS = [
  { key: 'wismo',    label: 'Versand-Status' },
  { key: 'return',   label: 'Retoure' },
  { key: 'address',  label: 'Adresse ändern' },
  { key: 'discount', label: 'Rabattcode' },
  { key: 'product',  label: 'Produkt-Beratung' },
  { key: 'cancel',   label: 'Bestellung stornieren' },
  { key: 'damage',   label: 'Defekt melden' },
  { key: 'other',    label: 'Sonstiges' },
];

export default function StartersTab({ onChange }) {
  const [enabled, setEnabled] = useState(() => loadStartersEnabled());
  const [starters, setStarters] = useState(() => loadStarters());
  const [editingId, setEditingId] = useState(null);
  const [draggedId, setDraggedId] = useState(null);
  const [dropTargetId, setDropTargetId] = useState(null);

  const appearance = loadAppearance();
  const brandName = appearance?.brandName || 'Support Hero';

  useEffect(() => { saveStartersEnabled(enabled); onChange?.({ enabled, starters }); }, [enabled]);
  useEffect(() => { saveStarters(starters); onChange?.({ enabled, starters }); }, [starters]);

  const add = () => {
    const id = `s${Date.now()}`;
    setStarters(prev => [...prev, { id, enabled: true, label: 'Neue Frage', intent: 'other' }]);
    setEditingId(id);
  };
  const update = (id, patch) => setStarters(prev => prev.map(s => s.id === id ? { ...s, ...patch } : s));
  const remove = (id) => setStarters(prev => prev.filter(s => s.id !== id));

  const handleDragStart = (id) => setDraggedId(id);
  const handleDragOver = (e, id) => { e.preventDefault(); if (id !== draggedId) setDropTargetId(id); };
  const handleDrop = (e, targetId) => {
    e.preventDefault();
    if (!draggedId || draggedId === targetId) { setDraggedId(null); setDropTargetId(null); return; }
    setStarters(prev => {
      const from = prev.findIndex(s => s.id === draggedId);
      const to = prev.findIndex(s => s.id === targetId);
      if (from < 0 || to < 0) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    setDraggedId(null); setDropTargetId(null);
  };

  const activeCount = starters.filter(s => s.enabled).length;

  return (
    <>
      <Section
        title="Aktivierung"
        hint="Conversation-Starter-Chips im Widget an- oder ausschalten."
        icon={Sparkles}
      >
        <Toggle
          label="Conversation Starter anzeigen"
          hint="Zeigt vorgefertigte Fragen-Chips auf der Widget-Home-View. Aus = Chips werden komplett ausgeblendet."
          value={enabled}
          onChange={setEnabled}
        />
      </Section>

      {enabled && (
      <Section
        title="Chips & Reihenfolge"
        hint="Welche Starter sichtbar sind und in welcher Reihenfolge."
      >
      {/* Meta-Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontSize: 12.5, color: '#64748B' }}>
          <strong style={{ color: '#0F172A' }}>{activeCount}</strong> aktiv, {starters.length - activeCount} deaktiviert
          <span style={{ color: '#CBD5E1', margin: '0 6px' }}>·</span>
          max. 4 Chips im Widget sichtbar
        </div>
        <button
          onClick={add}
          className="sh-smooth"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '7px 12px', borderRadius: 6,
            background: '#645CFF', color: '#FFFFFF', border: 'none',
            cursor: 'pointer', fontSize: 12.5, fontWeight: 600, fontFamily: 'inherit',
            boxShadow: '0 1px 3px rgba(100,92,255,0.25)',
          }}
        >
          <Plus size={13} strokeWidth={2.3} />
          Neuer Starter
        </button>
      </div>

      {/* Chat-Canvas */}
      <div style={{
        background: 'linear-gradient(180deg, #FAFAF7 0%, #F7F7F5 100%)',
        border: '1px solid #E5E7EB',
        borderRadius: 14,
        padding: '20px 18px 22px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Deko-Kreise */}
        <span style={{ position: 'absolute', top: -60, right: -60, width: 180, height: 180, borderRadius: '50%', background: 'rgba(100,92,255,0.05)', pointerEvents: 'none' }} />
        <span style={{ position: 'absolute', bottom: -40, left: -40, width: 120, height: 120, borderRadius: '50%', background: 'rgba(100,92,255,0.04)', pointerEvents: 'none' }} />

        {/* Canvas-Label */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          marginBottom: 16, position: 'relative', zIndex: 1,
        }}>
          <MessageCircle size={12} color="#645CFF" strokeWidth={2} />
          <span style={{ fontSize: 10.5, fontWeight: 600, color: '#645CFF', textTransform: 'uppercase', letterSpacing: '.06em' }}>
            Chat-Home-Vorschau
          </span>
        </div>

        {/* Agent Welcome Bubble */}
        <div style={{
          display: 'flex', gap: 8, marginBottom: 14, position: 'relative', zIndex: 1,
          alignItems: 'flex-start',
        }}>
          <div style={{
            width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
            background: '#645CFF', color: '#FFFFFF',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 10, fontWeight: 700,
          }}>
            {brandName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div style={{ fontSize: 10.5, color: '#94A3B8', marginBottom: 3 }}>{brandName}</div>
            <div style={{
              padding: '9px 13px', borderRadius: '14px 14px 14px 4px',
              background: '#FFFFFF', border: '1px solid rgba(15,23,42,0.06)',
              fontSize: 13, color: '#0F172A', lineHeight: 1.45,
              maxWidth: 340, boxShadow: '0 1px 2px rgba(15,23,42,0.03)',
            }}>
              Hi! Worum geht's? Wähle eine Option oder schreib uns einfach.
            </div>
          </div>
        </div>

        {/* Starter-Bubbles (user-side, editierbar) */}
        <div style={{
          display: 'flex', flexDirection: 'column', gap: 6,
          position: 'relative', zIndex: 1,
          paddingLeft: 34,
        }}>
          {starters.map(s => (
            <StarterBubble
              key={s.id}
              starter={s}
              editing={editingId === s.id}
              dragged={draggedId === s.id}
              dropTarget={dropTargetId === s.id && draggedId !== s.id}
              onStartEdit={() => setEditingId(s.id)}
              onFinishEdit={() => setEditingId(null)}
              onUpdate={(patch) => update(s.id, patch)}
              onRemove={() => remove(s.id)}
              onDragStart={() => handleDragStart(s.id)}
              onDragOver={(e) => handleDragOver(e, s.id)}
              onDrop={(e) => handleDrop(e, s.id)}
              onDragEnd={() => { setDraggedId(null); setDropTargetId(null); }}
            />
          ))}

          {/* Add-Button */}
          <button
            onClick={add}
            className="sh-smooth"
            style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              padding: '10px 14px', borderRadius: 999,
              border: '1px dashed rgba(100,92,255,0.35)',
              background: 'transparent',
              cursor: 'pointer', color: '#645CFF', fontSize: 12.5, fontWeight: 500, fontFamily: 'inherit',
              alignSelf: 'flex-start',
              transition: 'all 150ms ease',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(100,92,255,0.06)'; e.currentTarget.style.borderColor = '#645CFF'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(100,92,255,0.35)'; }}
          >
            <Plus size={13} strokeWidth={2.2} />
            Starter hinzufügen
          </button>
        </div>

        {starters.length === 0 && (
          <div style={{
            padding: 24, textAlign: 'center', color: '#94A3B8', fontSize: 12.5,
            fontStyle: 'italic', position: 'relative', zIndex: 1,
          }}>
            Noch keine Starter — der Chat-Builder wartet auf dich.
          </div>
        )}
      </div>

      {/* Sub-Info */}
      <div style={{ fontSize: 11.5, color: '#94A3B8', lineHeight: 1.5 }}>
        Klicke auf einen Chip, um Label und Intent zu bearbeiten. Ziehe am Griff, um die Reihenfolge zu ändern.
        Deaktivierte Chips werden im Widget ausgeblendet.
      </div>
      </Section>
      )}
    </>
  );
}

function StarterBubble({ starter, editing, dragged, dropTarget, onStartEdit, onFinishEdit, onUpdate, onRemove, onDragStart, onDragOver, onDrop, onDragEnd }) {
  const [hov, setHov] = useState(false);
  const [intentOpen, setIntentOpen] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const intentDef = INTENT_OPTIONS.find(o => o.key === starter.intent) || INTENT_OPTIONS[7];
  const disabled = !starter.enabled;

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      draggable={!editing}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 4,
        alignSelf: 'flex-start',
        maxWidth: '100%',
        position: 'relative',
        opacity: dragged ? 0.4 : (disabled ? 0.5 : 1),
        transform: dropTarget ? 'translateY(2px)' : 'none',
        transition: 'all 150ms ease',
      }}
    >
      {/* Drag-Handle */}
      <button
        className="sh-smooth"
        style={{
          width: 18, height: 28, border: 'none', background: 'transparent',
          color: '#CBD5E1', cursor: 'grab', flexShrink: 0,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          opacity: hov ? 1 : 0,
          transition: 'opacity 120ms ease',
        }}
        onMouseDown={(e) => e.currentTarget.style.cursor = 'grabbing'}
        onMouseUp={(e) => e.currentTarget.style.cursor = 'grab'}
        tabIndex={-1}
      >
        <GripVertical size={13} strokeWidth={1.9} />
      </button>

      {/* The Chip/Bubble */}
      <div
        className="sh-smooth"
        onClick={() => { if (!editing) onStartEdit(); }}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: editing ? '7px 10px' : '9px 14px 9px 14px',
          borderRadius: 999,
          background: disabled ? '#F1F5F9' : '#FFFFFF',
          border: `1px solid ${editing ? '#645CFF' : (disabled ? '#E2E8F0' : 'rgba(15,23,42,0.08)')}`,
          color: disabled ? '#94A3B8' : '#0F172A',
          fontSize: 13, fontWeight: 500, fontFamily: 'inherit',
          cursor: editing ? 'default' : 'pointer',
          boxShadow: editing ? '0 0 0 3px rgba(100,92,255,0.1)' : '0 1px 2px rgba(15,23,42,0.04)',
          minHeight: 36, boxSizing: 'border-box',
          transition: 'all 150ms ease',
        }}
        onMouseEnter={(e) => { if (!editing && !disabled) e.currentTarget.style.borderColor = 'rgba(100,92,255,0.35)'; }}
        onMouseLeave={(e) => { if (!editing && !disabled) e.currentTarget.style.borderColor = 'rgba(15,23,42,0.08)'; }}
      >
        {editing ? (
          <>
            <input
              ref={inputRef}
              value={starter.label}
              onChange={(e) => onUpdate({ label: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onFinishEdit();
                if (e.key === 'Escape') onFinishEdit();
              }}
              placeholder="Label…"
              style={{
                border: 'none', outline: 'none', background: 'transparent',
                fontSize: 13, fontWeight: 500, color: '#0F172A',
                fontFamily: 'inherit', minWidth: 180, width: `${Math.max(starter.label.length, 12)}ch`,
                padding: 0,
              }}
            />
            <button
              onClick={(e) => { e.stopPropagation(); onFinishEdit(); }}
              className="sh-smooth"
              style={{
                width: 22, height: 22, borderRadius: '50%', border: 'none',
                background: '#645CFF', color: '#FFFFFF', cursor: 'pointer', flexShrink: 0,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <Check size={11} strokeWidth={2.6} />
            </button>
          </>
        ) : (
          <>
            <span style={{ flex: 1, minWidth: 0, textDecoration: disabled ? 'line-through' : 'none' }}>
              {starter.label}
            </span>
            <ArrowRight size={12} color={disabled ? '#CBD5E1' : '#94A3B8'} strokeWidth={2} style={{ flexShrink: 0 }} />
          </>
        )}
      </div>

      {/* Intent-Pill (inline hover, rechts vom Chip) */}
      {!editing && (
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <button
            onClick={(e) => { e.stopPropagation(); setIntentOpen(o => !o); }}
            className="sh-smooth"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              padding: '4px 8px', borderRadius: 999,
              border: '1px solid rgba(100,92,255,0.18)',
              background: 'rgba(100,92,255,0.06)',
              color: '#645CFF', fontSize: 11, fontWeight: 600,
              cursor: 'pointer', fontFamily: 'inherit',
              opacity: hov || intentOpen ? 1 : 0.5,
              transition: 'opacity 120ms ease',
            }}
            title="Intent ändern"
          >
            <Tag size={9} strokeWidth={2.2} />
            {intentDef.label}
          </button>
          {intentOpen && (
            <>
              <div onClick={() => setIntentOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 49 }} />
              <div className="sh-modal-rise" style={{
                position: 'absolute', top: 'calc(100% + 4px)', left: 0,
                width: 200, background: '#FFFFFF', borderRadius: 8,
                border: '1px solid #E5E7EB', boxShadow: '0 8px 24px rgba(15,23,42,0.12)',
                padding: 4, zIndex: 50,
              }}>
                {INTENT_OPTIONS.map(o => {
                  const active = o.key === starter.intent;
                  return (
                    <button
                      key={o.key}
                      onClick={() => { onUpdate({ intent: o.key }); setIntentOpen(false); }}
                      className="sh-smooth"
                      style={{
                        display: 'block', width: '100%', textAlign: 'left',
                        padding: '7px 10px', borderRadius: 5,
                        background: active ? '#F8F7FC' : 'transparent', border: 'none',
                        fontSize: 12, fontWeight: active ? 600 : 500,
                        color: active ? '#645CFF' : '#334155', fontFamily: 'inherit', cursor: 'pointer',
                      }}
                      onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = '#F8FAFC'; }}
                      onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = 'transparent'; }}
                    >
                      {o.label}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* Right-side Actions (revealed on hover) */}
      {!editing && (
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 2,
          opacity: hov ? 1 : 0,
          transition: 'opacity 120ms ease',
          flexShrink: 0,
        }}>
          <button
            onClick={(e) => { e.stopPropagation(); onUpdate({ enabled: !starter.enabled }); }}
            className="sh-smooth"
            title={starter.enabled ? 'Deaktivieren' : 'Aktivieren'}
            style={actionBtnStyle}
          >
            {starter.enabled
              ? <svg width="12" height="12" viewBox="0 0 12 12"><circle cx="6" cy="6" r="3.5" fill="#645CFF" /></svg>
              : <svg width="12" height="12" viewBox="0 0 12 12"><circle cx="6" cy="6" r="4" stroke="#CBD5E1" strokeWidth="1.5" fill="none" /></svg>
            }
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onRemove(); }}
            className="sh-smooth"
            title="Löschen"
            style={actionBtnStyle}
          >
            <Trash2 size={11} strokeWidth={1.9} />
          </button>
        </div>
      )}
    </div>
  );
}

const actionBtnStyle = {
  width: 22, height: 22, borderRadius: 5, border: 'none',
  background: 'transparent', cursor: 'pointer',
  color: '#64748B',
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  fontFamily: 'inherit',
};
