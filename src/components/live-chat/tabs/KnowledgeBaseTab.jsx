import React, { useState, useEffect, useMemo } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import {
  BookOpen, Plus, Search, Eye, Trash2, Edit3, FileText, CheckCircle2, Circle, ArrowLeft,
  Truck, RotateCcw, CreditCard, Package, ShoppingBag, Sparkles, HelpCircle,
  Info, Shield, Headphones, Gift, MessageCircle, Tag, User, Settings, ChevronDown,
  GripVertical, LayoutGrid, Rows3,
} from 'lucide-react';
import {
  loadKBArticles, saveKBArticles, KB_CATEGORIES,
  loadHelpCollections, saveHelpCollections, HELP_ICON_KEYS,
  loadHelpLayout, saveHelpLayout, HELP_WIDGET_TYPES, HELP_WIDGET_MAX,
  DEFAULT_HELP_CONTACT,
} from '../widgetStore';
import { Section, Field, InfoBanner, inputStyle, Toggle } from './_shared.jsx';

// Icon-Map — gleich wie in WidgetPreview, hier für den Icon-Picker.
const ICON_MAP = {
  Truck, RotateCcw, CreditCard, Package, ShoppingBag, Sparkles,
  HelpCircle, BookOpen, Info, Shield, Headphones, Gift,
  MessageCircle, Tag, User, Settings,
};

export default function KnowledgeBaseTab({ onChange }) {
  const [articles, setArticles] = useState(loadKBArticles());
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => { saveKBArticles(articles); onChange?.(articles); }, [articles, onChange]);

  const filtered = useMemo(() => {
    return articles.filter(a => {
      if (catFilter !== 'all' && a.category !== catFilter) return false;
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (query && !(a.title + a.body + a.category).toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [articles, query, catFilter, statusFilter]);

  const update = (id, patch) => setArticles(prev => prev.map(a => a.id === id ? { ...a, ...patch } : a));
  const remove = (id) => setArticles(prev => prev.filter(a => a.id !== id));
  const add = () => {
    const id = `a${Date.now()}`;
    const today = new Date().toISOString().slice(0, 10);
    setArticles(prev => [{
      id, slug: 'neuer-artikel', title: 'Neuer Artikel',
      category: KB_CATEGORIES[0], status: 'draft',
      views: 0, updated: today, body: '',
    }, ...prev]);
    setEditingId(id);
  };

  const editing = articles.find(a => a.id === editingId);

  if (editing) {
    return <ArticleEditor
      article={editing}
      onUpdate={(patch) => update(editing.id, patch)}
      onBack={() => setEditingId(null)}
      onRemove={() => { remove(editing.id); setEditingId(null); }}
    />;
  }

  const published = articles.filter(a => a.status === 'published').length;
  const drafts = articles.filter(a => a.status === 'draft').length;
  const totalViews = articles.reduce((s, a) => s + (a.views || 0), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <InfoBanner icon={BookOpen}>
        Das <strong>Help-Center</strong> zeigt deinen Kunden alle Artikel direkt im Widget — durchsuchbar, kategorisiert, mehrsprachig. Veröffentlichte Artikel sind auch in der öffentlichen Help-Center-URL erreichbar.
      </InfoBanner>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
        <Stat label="Veröffentlicht" value={published} color="#0F172A" />
        <Stat label="Entwürfe" value={drafts} color="#64748B" />
        <Stat label="Aufrufe gesamt" value={totalViews.toLocaleString('de-DE')} color="#645CFF" />
      </div>

      <HelpLayoutEditor />

      <HelpCollectionsEditor />

      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
          <Search size={13} color="#94A3B8" strokeWidth={1.9} style={{ position: 'absolute', top: '50%', left: 10, transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Artikel suchen…"
            style={{ ...inputStyle, paddingLeft: 30 }}
          />
        </div>
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} style={{ ...inputStyle, cursor: 'pointer', width: 160 }}>
          <option value="all">Alle Kategorien</option>
          {KB_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ ...inputStyle, cursor: 'pointer', width: 130 }}>
          <option value="all">Alle Status</option>
          <option value="published">Veröffentlicht</option>
          <option value="draft">Entwurf</option>
        </select>
        <button
          onClick={add}
          className="sh-smooth"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '8px 14px', borderRadius: 8,
            background: '#645CFF', color: '#FFFFFF', border: 'none',
            cursor: 'pointer', fontWeight: 600, fontSize: 12.5, fontFamily: 'inherit',
            marginLeft: 'auto',
          }}
        >
          <Plus size={14} strokeWidth={2.2} /> Artikel
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {filtered.map(a => (
          <div key={a.id} className="sh-smooth" style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '12px 14px', borderRadius: 10,
            border: '1px solid #E5E7EB', background: '#FFFFFF',
          }}>
            <span style={{
              width: 32, height: 32, borderRadius: 8, flexShrink: 0,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              background: '#F1F5F9', color: '#475569',
            }}>
              <FileText size={15} strokeWidth={1.9} />
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{a.title}</div>
                <StatusPill status={a.status} />
              </div>
              <div style={{ fontSize: 11.5, color: '#94A3B8' }}>
                <span style={{ color: '#645CFF', fontWeight: 500 }}>{a.category}</span>
                {' · '}/{a.slug}
                {' · '}<Eye size={10} strokeWidth={2} style={{ display: 'inline', marginRight: 2 }} />{(a.views || 0).toLocaleString('de-DE')}
                {' · '}aktualisiert {formatDate(a.updated)}
              </div>
            </div>
            <button onClick={() => setEditingId(a.id)} className="sh-smooth" style={rowBtnStyle}>
              <Edit3 size={13} strokeWidth={1.9} />
            </button>
            <button onClick={() => remove(a.id)} className="sh-smooth" style={rowBtnStyle}>
              <Trash2 size={13} strokeWidth={1.9} />
            </button>
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ padding: '40px 20px', textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>
            Keine Artikel gefunden.
          </div>
        )}
      </div>
    </div>
  );
}

function ArticleEditor({ article, onUpdate, onBack, onRemove }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <button
        onClick={onBack}
        className="sh-smooth"
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          background: 'transparent', border: 'none', cursor: 'pointer',
          color: '#64748B', fontSize: 12.5, fontFamily: 'inherit',
          alignSelf: 'flex-start', padding: 0,
        }}
      >
        <ArrowLeft size={13} strokeWidth={1.9} /> Zurück zur Liste
      </button>

      <Section title="Artikel-Basics">
        <Field label="Titel">
          <input value={article.title} onChange={(e) => onUpdate({ title: e.target.value })} style={{ ...inputStyle, height: 40, fontSize: 14, fontWeight: 600 }} />
        </Field>
        <Field label="URL-Slug" hint='Wird Teil der URL — z.B. "/help/versand-dauer".'>
          <input value={article.slug} onChange={(e) => onUpdate({ slug: e.target.value.replace(/[^a-z0-9-]/gi, '-').toLowerCase() })} style={{ ...inputStyle, fontFamily: 'monospace' }} />
        </Field>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <Field label="Kategorie">
            <select value={article.category} onChange={(e) => onUpdate({ category: e.target.value })} style={{ ...inputStyle, cursor: 'pointer' }}>
              {KB_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Status">
            <div style={{ display: 'flex', gap: 6 }}>
              {[
                { key: 'draft',     label: 'Entwurf',       Icon: Circle },
                { key: 'published', label: 'Veröffentlicht', Icon: CheckCircle2 },
              ].map(s => {
                const active = article.status === s.key;
                const Icon = s.Icon;
                return (
                  <button
                    key={s.key}
                    onClick={() => onUpdate({ status: s.key })}
                    className="sh-smooth"
                    style={{
                      flex: 1, padding: '8px 10px', borderRadius: 8,
                      border: `1px solid ${active ? '#645CFF' : '#E5E7EB'}`,
                      background: active ? '#F8F7FC' : '#FFFFFF',
                      fontSize: 12, fontWeight: active ? 600 : 500,
                      color: active ? '#645CFF' : '#334155',
                      cursor: 'pointer', fontFamily: 'inherit',
                      display: 'inline-flex', alignItems: 'center', gap: 6, justifyContent: 'center',
                    }}
                  >
                    <Icon size={12} strokeWidth={1.9} /> {s.label}
                  </button>
                );
              })}
            </div>
          </Field>
        </div>
      </Section>

      <Section title="Inhalt">
        <Field label="Artikel-Text" hint="Markdown wird später gerendert.">
          <textarea
            value={article.body}
            onChange={(e) => onUpdate({ body: e.target.value })}
            rows={14}
            style={{ ...inputStyle, height: 'auto', padding: '12px 14px', resize: 'vertical', lineHeight: 1.6, fontSize: 13 }}
            placeholder="Schreibe hier den Artikel…"
          />
        </Field>
      </Section>

      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 16px', borderRadius: 10, background: '#FAFBFC', border: '1px solid #F1F5F9',
      }}>
        <div style={{ fontSize: 12, color: '#64748B' }}>
          <Eye size={12} strokeWidth={2} style={{ display: 'inline', verticalAlign: '-1px', marginRight: 4 }} />
          {(article.views || 0).toLocaleString('de-DE')} Aufrufe · zuletzt {formatDate(article.updated)}
        </div>
        <button
          onClick={onRemove}
          className="sh-smooth"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '7px 12px', borderRadius: 6,
            background: '#FFFFFF', border: '1px solid #FECACA',
            cursor: 'pointer', color: '#DC2626', fontWeight: 500, fontSize: 12, fontFamily: 'inherit',
          }}
        >
          <Trash2 size={12} strokeWidth={1.9} /> Artikel löschen
        </button>
      </div>
    </div>
  );
}

function StatusPill({ status }) {
  const config = status === 'published'
    ? { bg: '#F8F7FC', color: '#645CFF', label: 'Live' }
    : { bg: '#F1F5F9', color: '#64748B', label: 'Entwurf' };
  return (
    <span style={{
      padding: '2px 7px', borderRadius: 999,
      background: config.bg, color: config.color,
      fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.04em',
    }}>{config.label}</span>
  );
}

function Stat({ label, value, color }) {
  return (
    <div style={{
      padding: '12px 14px', borderRadius: 10,
      border: '1px solid #E5E7EB', background: '#FFFFFF',
    }}>
      <div style={{ fontSize: 10.5, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 700, color }}>{value}</div>
    </div>
  );
}

function formatDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('de-DE', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch { return iso; }
}

const rowBtnStyle = {
  width: 28, height: 28, borderRadius: 6, flexShrink: 0,
  background: '#FFFFFF', border: '1px solid #E5E7EB', cursor: 'pointer',
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  color: '#64748B',
};

/* =====================================================================
   HelpCollectionsEditor — konfigurierbare Kacheln im Hilfe-Tab des Widgets.
   Titel + Icon + Sichtbarkeit pro Collection.
   ===================================================================== */

function HelpCollectionsEditor() {
  const [collections, setCollections] = useState(() => loadHelpCollections());
  const [pickerOpenId, setPickerOpenId] = useState(null);

  const persist = (next) => {
    setCollections(next);
    saveHelpCollections(next);
    try { window.dispatchEvent(new CustomEvent('sh:help-collections:updated')); } catch {}
  };

  const update = (id, patch) => persist(collections.map(c => c.id === id ? { ...c, ...patch } : c));
  const remove = (id) => persist(collections.filter(c => c.id !== id));
  const add = () => {
    const id = `hc${Date.now()}`;
    persist([...collections, {
      id, title: 'Neue Kategorie', count: 0, iconKey: 'HelpCircle', enabled: true,
    }]);
  };
  const move = (id, direction) => {
    const idx = collections.findIndex(c => c.id === id);
    const newIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || newIdx < 0 || newIdx >= collections.length) return;
    const next = [...collections];
    [next[idx], next[newIdx]] = [next[newIdx], next[idx]];
    persist(next);
  };

  return (
    <Section
      title="Hilfe-Kategorien"
      hint="Kacheln, die deine Kunden im Hilfe-Tab des Widgets sehen. Titel, Icon und Sichtbarkeit sind frei einstellbar."
    >
      <div style={{
        background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 10,
        overflow: 'hidden',
      }}>
        {collections.length === 0 ? (
          <div style={{ padding: '28px 20px', textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>
            Noch keine Kategorien. Lege unten eine an.
          </div>
        ) : collections.map((c, i) => {
          const Icon = ICON_MAP[c.iconKey] || HelpCircle;
          const first = i === 0;
          const last = i === collections.length - 1;
          const pickerOpen = pickerOpenId === c.id;
          return (
            <div key={c.id} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px',
              borderBottom: last ? 'none' : '1px solid #F1F5F9',
              opacity: c.enabled === false ? 0.6 : 1,
              position: 'relative',
            }}>
              {/* Re-order */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flexShrink: 0 }}>
                <button onClick={() => move(c.id, 'up')} disabled={first}
                  style={{ background: 'transparent', border: 'none', cursor: first ? 'default' : 'pointer', padding: 0, color: first ? '#CBD5E1' : '#64748B', fontSize: 9 }}>▲</button>
                <button onClick={() => move(c.id, 'down')} disabled={last}
                  style={{ background: 'transparent', border: 'none', cursor: last ? 'default' : 'pointer', padding: 0, color: last ? '#CBD5E1' : '#64748B', fontSize: 9 }}>▼</button>
              </div>

              {/* Icon-Picker trigger */}
              <button
                onClick={() => setPickerOpenId(pickerOpen ? null : c.id)}
                title="Icon wählen"
                style={{
                  width: 34, height: 34, borderRadius: 8, flexShrink: 0,
                  background: pickerOpen ? '#EEF2FF' : '#F8FAFC',
                  border: `1px solid ${pickerOpen ? 'rgba(99,102,241,0.4)' : '#E5E7EB'}`,
                  color: pickerOpen ? '#6366F1' : '#475569',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', fontFamily: 'inherit',
                  transition: 'all 120ms ease',
                }}
              >
                <Icon size={15} strokeWidth={1.9} />
              </button>

              {/* Title + Count */}
              <div style={{ flex: 1, minWidth: 0, display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  value={c.title}
                  onChange={(e) => update(c.id, { title: e.target.value })}
                  placeholder="Kategorie-Name"
                  style={{
                    flex: 1, minWidth: 0,
                    height: 32, padding: '0 10px',
                    fontSize: 13, fontFamily: 'inherit',
                    border: '1px solid #E5E7EB', borderRadius: 7,
                    background: '#FFFFFF', color: '#0F172A', outline: 'none',
                  }}
                />
                <input
                  type="number"
                  min={0}
                  value={c.count}
                  onChange={(e) => update(c.id, { count: Math.max(0, parseInt(e.target.value) || 0) })}
                  title="Anzahl Artikel in dieser Kategorie"
                  style={{
                    width: 60, height: 32, padding: '0 10px',
                    fontSize: 12.5, fontFamily: 'inherit',
                    border: '1px solid #E5E7EB', borderRadius: 7,
                    background: '#FFFFFF', color: '#475569', outline: 'none',
                    textAlign: 'right', fontVariantNumeric: 'tabular-nums',
                  }}
                />
              </div>

              {/* Enable toggle */}
              <button
                onClick={() => update(c.id, { enabled: !c.enabled })}
                title={c.enabled === false ? 'Aktivieren' : 'Ausblenden'}
                style={{
                  width: 32, height: 18, borderRadius: 999, flexShrink: 0,
                  background: c.enabled === false ? '#CBD5E1' : '#6366F1',
                  border: 'none', cursor: 'pointer', position: 'relative',
                }}
              >
                <span style={{
                  position: 'absolute', top: 2, left: c.enabled === false ? 2 : 16,
                  width: 14, height: 14, borderRadius: '50%', background: '#FFFFFF',
                  transition: 'left 150ms ease',
                  boxShadow: '0 1px 2px rgba(15,23,42,0.15)',
                }} />
              </button>

              {/* Delete */}
              <button onClick={() => remove(c.id)} title="Entfernen"
                style={{
                  ...rowBtnStyle, width: 28, height: 28,
                  background: '#FFFFFF', color: '#94A3B8',
                }}>
                <Trash2 size={13} strokeWidth={1.9} />
              </button>

              {/* Icon-Picker-Dropdown */}
              {pickerOpen && (
                <div style={{
                  position: 'absolute',
                  top: '100%', left: 46,
                  marginTop: 6,
                  width: 280,
                  background: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: 10,
                  boxShadow: '0 12px 28px -10px rgba(15,23,42,0.2)',
                  padding: 10,
                  zIndex: 20,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(8, 1fr)',
                  gap: 4,
                }}>
                  {HELP_ICON_KEYS.map(key => {
                    const I = ICON_MAP[key];
                    const active = c.iconKey === key;
                    if (!I) return null;
                    return (
                      <button
                        key={key}
                        onClick={() => { update(c.id, { iconKey: key }); setPickerOpenId(null); }}
                        title={key}
                        style={{
                          width: 30, height: 30, borderRadius: 7,
                          border: `1px solid ${active ? 'rgba(99,102,241,0.4)' : 'transparent'}`,
                          background: active ? '#EEF2FF' : 'transparent',
                          color: active ? '#6366F1' : '#475569',
                          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                          cursor: 'pointer',
                          transition: 'all 120ms ease',
                        }}
                        onMouseEnter={(e) => { if (!active) { e.currentTarget.style.background = '#F1F5F9'; } }}
                        onMouseLeave={(e) => { if (!active) { e.currentTarget.style.background = 'transparent'; } }}
                      >
                        <I size={14} strokeWidth={1.9} />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        onClick={add}
        className="sh-smooth"
        style={{
          alignSelf: 'flex-start',
          display: 'inline-flex', alignItems: 'center', gap: 6,
          padding: '8px 13px', marginTop: 10,
          borderRadius: 8,
          background: '#FFFFFF', color: '#475569',
          border: '1px solid #E5E7EB', cursor: 'pointer',
          fontSize: 12.5, fontWeight: 500, fontFamily: 'inherit',
        }}
      >
        <Plus size={13} strokeWidth={2.2} /> Kategorie hinzufügen
      </button>
    </Section>
  );
}

/* =====================================================================
   HelpLayoutEditor — Widget-Builder für den Hilfe-Tab.
   Drag-&-Drop-Anordnung von 1–3 Blöcken aus einem Widget-Katalog.
   Jeder Block hat eigene Inline-Config (Heading, Layout, etc.).
   ===================================================================== */

const BLOCK_TYPE_ICON = {
  collections: LayoutGrid,
  articles:    FileText,
  contact:     Headphones,
};

function HelpLayoutEditor() {
  const [layout, setLayout] = useState(() => loadHelpLayout());
  const [pickerOpen, setPickerOpen] = useState(false);

  const persist = (next) => {
    setLayout(next);
    saveHelpLayout(next);
    try { window.dispatchEvent(new CustomEvent('sh:help-layout:updated')); } catch {}
  };

  const onDragEnd = (result) => {
    if (!result.destination) return;
    const next = Array.from(layout);
    const [moved] = next.splice(result.source.index, 1);
    next.splice(result.destination.index, 0, moved);
    persist(next);
  };

  const addBlock = (type) => {
    if (layout.length >= HELP_WIDGET_MAX) return;
    const typeDef = HELP_WIDGET_TYPES.find(t => t.type === type);
    const id = `blk${Date.now()}`;
    const config = (() => {
      if (type === 'collections') return { heading: 'Kategorien', layout: 'list' };
      if (type === 'articles')    return { heading: 'Beliebte Artikel', articleIds: [] };
      if (type === 'contact')     return { ...DEFAULT_HELP_CONTACT };
      return {};
    })();
    persist([...layout, { id, type, config }]);
    setPickerOpen(false);
  };

  const updateBlock = (id, patch) => persist(
    layout.map(b => b.id === id ? { ...b, config: { ...b.config, ...patch } } : b)
  );
  const removeBlock = (id) => persist(layout.filter(b => b.id !== id));

  const availableTypes = HELP_WIDGET_TYPES.filter(t =>
    // Nur 1x Contact-Block zulassen; Collections + Articles beliebig (aber wir clampen via HELP_WIDGET_MAX)
    !(t.type === 'contact' && layout.some(b => b.type === 'contact'))
  );
  const canAdd = layout.length < HELP_WIDGET_MAX && availableTypes.length > 0;

  return (
    <Section
      title="Hilfe-Layout"
      hint="Stelle die Hilfe-Seite mit bis zu 3 Widgets zusammen. Zieh die Blöcke, um sie neu zu sortieren."
    >
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="help-layout">
          {(provided) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              {layout.length === 0 && (
                <div style={{
                  padding: '24px 18px', textAlign: 'center',
                  border: '1px dashed #E5E7EB', borderRadius: 10,
                  background: '#FAFBFC',
                  fontSize: 12.5, color: '#94A3B8', lineHeight: 1.5,
                }}>
                  Noch kein Widget. Füge unten das erste hinzu.
                </div>
              )}
              {layout.map((block, idx) => (
                <Draggable key={block.id} draggableId={block.id} index={idx}>
                  {(prov, snapshot) => (
                    <div
                      ref={prov.innerRef}
                      {...prov.draggableProps}
                      style={{
                        ...prov.draggableProps.style,
                        background: '#FFFFFF',
                        border: `1px solid ${snapshot.isDragging ? 'rgba(99,102,241,0.45)' : '#E5E7EB'}`,
                        borderRadius: 10,
                        boxShadow: snapshot.isDragging
                          ? '0 14px 32px -10px rgba(15,23,42,0.2)'
                          : '0 1px 2px rgba(15,23,42,0.02)',
                        transition: 'box-shadow 150ms ease, border-color 150ms ease',
                      }}
                    >
                      <HelpBlockEditor
                        block={block}
                        dragHandleProps={prov.dragHandleProps}
                        onChange={(patch) => updateBlock(block.id, patch)}
                        onRemove={() => removeBlock(block.id)}
                      />
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {/* Add-Picker */}
      <div style={{ position: 'relative', marginTop: 10 }}>
        <button
          onClick={() => setPickerOpen((o) => !o)}
          disabled={!canAdd}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '8px 13px', borderRadius: 8,
            background: canAdd ? '#FFFFFF' : '#F8FAFC',
            color: canAdd ? '#475569' : '#CBD5E1',
            border: '1px solid #E5E7EB',
            cursor: canAdd ? 'pointer' : 'not-allowed',
            fontSize: 12.5, fontWeight: 500, fontFamily: 'inherit',
          }}
          title={!canAdd
            ? (layout.length >= HELP_WIDGET_MAX
                ? `Max. ${HELP_WIDGET_MAX} Widgets — zuerst eins entfernen.`
                : 'Alle Widget-Typen schon verwendet.')
            : 'Widget hinzufügen'}
        >
          <Plus size={13} strokeWidth={2.2} />
          Widget hinzufügen
          {layout.length > 0 && (
            <span style={{ color: '#94A3B8', marginLeft: 4 }}>
              · {layout.length} / {HELP_WIDGET_MAX}
            </span>
          )}
        </button>

        {pickerOpen && (
          <div style={{
            position: 'absolute', top: '100%', left: 0,
            marginTop: 6, width: 340,
            background: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: 10,
            boxShadow: '0 14px 32px -10px rgba(15,23,42,0.18)',
            padding: 6,
            zIndex: 20,
            display: 'flex', flexDirection: 'column', gap: 2,
          }}>
            {availableTypes.map((t) => {
              const Icon = BLOCK_TYPE_ICON[t.type] || HelpCircle;
              return (
                <button
                  key={t.type}
                  onClick={() => addBlock(t.type)}
                  style={{
                    display: 'flex', alignItems: 'flex-start', gap: 10,
                    padding: '10px 12px',
                    borderRadius: 7,
                    background: 'transparent', border: 'none',
                    cursor: 'pointer', textAlign: 'left',
                    fontFamily: 'inherit',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#F8FAFC')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <span style={{
                    width: 30, height: 30, borderRadius: 8, flexShrink: 0,
                    background: '#F1F5F9', color: '#475569',
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Icon size={14} strokeWidth={1.9} />
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                      {t.label}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2, lineHeight: 1.45 }}>
                      {t.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Section>
  );
}

function HelpBlockEditor({ block, dragHandleProps, onChange, onRemove }) {
  const typeDef = HELP_WIDGET_TYPES.find(t => t.type === block.type);
  const Icon = BLOCK_TYPE_ICON[block.type] || HelpCircle;
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '10px 12px',
      }}>
        <span
          {...dragHandleProps}
          title="Ziehen zum Neu-Sortieren"
          style={{
            width: 24, height: 28, borderRadius: 5,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'grab', color: '#94A3B8', flexShrink: 0,
          }}
        >
          <GripVertical size={14} strokeWidth={1.9} />
        </span>
        <span style={{
          width: 32, height: 32, borderRadius: 8, flexShrink: 0,
          background: '#EEF2FF', color: '#6366F1',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={14} strokeWidth={1.9} />
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
            {typeDef?.label || block.type}
          </div>
          <div style={{
            fontSize: 11.5, color: '#94A3B8', marginTop: 2,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {block.config?.heading || typeDef?.description}
          </div>
        </div>
        <button
          onClick={() => setExpanded((e) => !e)}
          title={expanded ? 'Zuklappen' : 'Aufklappen'}
          style={{
            width: 28, height: 28, borderRadius: 6,
            background: 'transparent', border: 'none', cursor: 'pointer',
            color: '#64748B',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            transition: 'background 100ms ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#F1F5F9')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <ChevronDown size={14} strokeWidth={1.9} style={{
            transform: expanded ? 'rotate(180deg)' : 'none',
            transition: 'transform 150ms ease',
          }} />
        </button>
        <button
          onClick={onRemove}
          title="Widget entfernen"
          style={{
            width: 28, height: 28, borderRadius: 6,
            background: 'transparent', border: 'none', cursor: 'pointer',
            color: '#94A3B8',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            transition: 'background 100ms ease, color 100ms ease',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#FEE2E2'; e.currentTarget.style.color = '#DC2626'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94A3B8'; }}
        >
          <Trash2 size={13} strokeWidth={1.9} />
        </button>
      </div>

      {expanded && (
        <div style={{
          padding: '12px 14px 14px 46px',
          borderTop: '1px solid #F1F5F9',
          display: 'flex', flexDirection: 'column', gap: 10,
        }}>
          {block.type === 'collections' && (
            <CollectionsBlockConfig block={block} onChange={onChange} />
          )}
          {block.type === 'articles' && (
            <ArticlesBlockConfig block={block} onChange={onChange} />
          )}
          {block.type === 'contact' && (
            <ContactBlockConfig block={block} onChange={onChange} />
          )}
        </div>
      )}
    </>
  );
}

function CollectionsBlockConfig({ block, onChange }) {
  return (
    <>
      <Field label="Überschrift" hint="Leer lassen, um keinen Titel anzuzeigen.">
        <input
          type="text"
          value={block.config.heading || ''}
          onChange={(e) => onChange({ heading: e.target.value })}
          style={inputStyle}
          placeholder="z. B. Kategorien"
        />
      </Field>
      <Field label="Darstellung">
        <div style={{ display: 'inline-flex', gap: 6 }}>
          <LayoutOption
            active={block.config.layout !== 'grid'}
            icon={Rows3} label="Liste"
            onClick={() => onChange({ layout: 'list' })}
          />
          <LayoutOption
            active={block.config.layout === 'grid'}
            icon={LayoutGrid} label="Kachel-Grid"
            onClick={() => onChange({ layout: 'grid' })}
          />
        </div>
      </Field>
      <div style={{
        padding: '8px 10px', borderRadius: 7,
        background: '#F8FAFC', border: '1px solid #F1F5F9',
        fontSize: 11.5, color: '#64748B', lineHeight: 1.5,
      }}>
        Inhalte (Titel, Icon, Anzahl) werden unten im Abschnitt <strong>Hilfe-Kategorien</strong> gepflegt.
      </div>
    </>
  );
}

function LayoutOption({ active, icon: Icon, label, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '6px 11px', borderRadius: 7,
        background: active ? '#EEF2FF' : '#FFFFFF',
        color: active ? '#4338CA' : '#475569',
        border: `1px solid ${active ? 'rgba(99,102,241,0.35)' : '#E5E7EB'}`,
        cursor: 'pointer', fontSize: 12, fontWeight: active ? 600 : 500,
        fontFamily: 'inherit',
      }}
    >
      <Icon size={13} strokeWidth={1.9} />
      {label}
    </button>
  );
}

function ArticlesBlockConfig({ block, onChange }) {
  const allArticles = loadKBArticles();
  const selected = new Set(block.config.articleIds || []);
  const toggle = (id) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    onChange({ articleIds: Array.from(next) });
  };

  return (
    <>
      <Field label="Überschrift">
        <input
          type="text"
          value={block.config.heading || ''}
          onChange={(e) => onChange({ heading: e.target.value })}
          style={inputStyle}
          placeholder="z. B. Beliebte Artikel"
        />
      </Field>
      <Field label="Artikel auswählen" hint={
        selected.size === 0
          ? 'Bei leerer Auswahl zeigt das Widget Platzhalter-Artikel.'
          : `${selected.size} Artikel ausgewählt.`
      }>
        <div style={{
          maxHeight: 200, overflowY: 'auto',
          border: '1px solid #E5E7EB', borderRadius: 8,
          background: '#FFFFFF',
          display: 'flex', flexDirection: 'column',
        }}>
          {allArticles.filter(a => a.status !== 'draft').length === 0 ? (
            <div style={{ padding: 14, fontSize: 12, color: '#94A3B8', textAlign: 'center' }}>
              Keine veröffentlichten Artikel verfügbar.
            </div>
          ) : allArticles.filter(a => a.status !== 'draft').map((a, i, arr) => (
            <label key={a.id} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '9px 12px',
              borderBottom: i === arr.length - 1 ? 'none' : '1px solid #F1F5F9',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}>
              <input
                type="checkbox"
                checked={selected.has(a.id)}
                onChange={() => toggle(a.id)}
                style={{ accentColor: '#6366F1', cursor: 'pointer' }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 500, color: '#0F172A' }}>
                  {a.title}
                </div>
                <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 1 }}>
                  {a.category}
                </div>
              </div>
            </label>
          ))}
        </div>
      </Field>
    </>
  );
}

function ContactBlockConfig({ block, onChange }) {
  const cfg = { ...DEFAULT_HELP_CONTACT, ...(block.config || {}) };
  return (
    <>
      <Field label="Überschrift">
        <input
          type="text"
          value={cfg.heading}
          onChange={(e) => onChange({ heading: e.target.value })}
          style={inputStyle}
        />
      </Field>
      <Field label="Untertitel">
        <input
          type="text"
          value={cfg.subtitle}
          onChange={(e) => onChange({ subtitle: e.target.value })}
          style={inputStyle}
        />
      </Field>
      <Field label="Button-Text">
        <input
          type="text"
          value={cfg.ctaLabel}
          onChange={(e) => onChange({ ctaLabel: e.target.value })}
          style={inputStyle}
        />
      </Field>
      <div style={{
        padding: '8px 10px', borderRadius: 7,
        background: '#F8FAFC', border: '1px solid #F1F5F9',
        fontSize: 11.5, color: '#64748B', lineHeight: 1.5,
      }}>
        Team-Fotos kommen automatisch aus <strong>/Team</strong> — die ersten 3 Mitglieder werden angezeigt.
      </div>
    </>
  );
}
