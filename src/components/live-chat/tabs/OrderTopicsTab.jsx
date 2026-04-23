import React, { useState, useEffect, useMemo } from 'react';
import { Package, Plus, X, ShoppingCart, Truck, CheckCircle2, XCircle, RotateCcw, Clock } from 'lucide-react';
import { loadOrderTopics, saveOrderTopics, loadKBArticles } from '../widgetStore';
import { Section, Field, Toggle, InfoBanner, inputStyle } from './_shared.jsx';

const STATUS_META = {
  unbezahlt:          { label: 'Unbezahlt',          Icon: Clock,       color: '#645CFF' },
  bezahlt:            { label: 'Bezahlt',             Icon: ShoppingCart, color: '#645CFF' },
  versendet:          { label: 'Versendet',           Icon: Truck,       color: '#645CFF' },
  geliefert:          { label: 'Geliefert',           Icon: CheckCircle2, color: '#645CFF' },
  storniert:          { label: 'Storniert',           Icon: XCircle,     color: '#64748B' },
  retoure_angemeldet: { label: 'Retoure angemeldet',  Icon: RotateCcw,   color: '#645CFF' },
};

export default function OrderTopicsTab({ onChange }) {
  const [topics, setTopics] = useState(loadOrderTopics());
  const articles = loadKBArticles();
  useEffect(() => { saveOrderTopics(topics); onChange?.(topics); }, [topics, onChange]);

  const articleMap = useMemo(() => Object.fromEntries(articles.map(a => [a.id, a])), [articles]);
  const availableForAdd = (topic) => articles.filter(a => a.status === 'published' && !topic.articleIds.includes(a.id));

  const update = (id, patch) => setTopics(prev => prev.map(t => t.id === id ? { ...t, ...patch } : t));
  const addArticle = (topicId, articleId) => update(topicId, {
    articleIds: [...topics.find(t => t.id === topicId).articleIds, articleId],
  });
  const removeArticle = (topicId, articleId) => {
    const t = topics.find(x => x.id === topicId);
    update(topicId, { articleIds: t.articleIds.filter(id => id !== articleId) });
  };

  return (
    <Section
      title="Order-Topics"
      hint={'Kontextuelle Artikel pro Bestellstatus. Beispiel: Bei „Versendet" erscheint ein Tracking-Artikel statt FAQ.'}
      icon={Package}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {topics.map(topic => {
          const meta = STATUS_META[topic.status] || { label: topic.status, Icon: Clock, color: '#64748B' };
          const Icon = meta.Icon;
          const linkedArticles = topic.articleIds.map(id => articleMap[id]).filter(Boolean);
          return (
            <div key={topic.id} className="sh-smooth" style={{
              padding: '14px 16px', borderRadius: 12,
              border: '1px solid #E5E7EB', background: '#FFFFFF',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: topic.enabled && linkedArticles.length > 0 ? 12 : 0 }}>
                <button
                  onClick={() => update(topic.id, { enabled: !topic.enabled })}
                  className="sh-smooth"
                  style={{
                    width: 32, height: 18, borderRadius: 999, flexShrink: 0,
                    background: topic.enabled ? '#645CFF' : '#CBD5E1',
                    position: 'relative', border: 'none', cursor: 'pointer',
                  }}
                >
                  <span style={{
                    position: 'absolute', top: 2, left: topic.enabled ? 16 : 2,
                    width: 14, height: 14, borderRadius: '50%', background: '#FFFFFF',
                    transition: 'left 150ms ease', boxShadow: '0 1px 2px rgba(15,23,42,0.15)',
                  }} />
                </button>
                <span style={{
                  width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  background: `${meta.color}15`, color: meta.color,
                }}>
                  <Icon size={15} strokeWidth={1.9} />
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{meta.label}</div>
                  <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 2 }}>
                    {linkedArticles.length} {linkedArticles.length === 1 ? 'Artikel' : 'Artikel'} verlinkt
                  </div>
                </div>
              </div>

              {topic.enabled && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, paddingLeft: 44 }}>
                  {linkedArticles.map(a => (
                    <span key={a.id} className="sh-smooth" style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      padding: '5px 8px 5px 10px', borderRadius: 999,
                      background: '#F8F7FC', border: '1px solid rgba(100,92,255,0.2)',
                      fontSize: 11.5, fontWeight: 500, color: '#334155',
                    }}>
                      {a.title}
                      <button
                        onClick={() => removeArticle(topic.id, a.id)}
                        className="sh-snap"
                        style={{
                          marginLeft: 2, width: 15, height: 15, borderRadius: '50%',
                          border: 'none', background: 'rgba(100,92,255,0.15)', color: '#645CFF',
                          cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        }}
                      >
                        <X size={9} strokeWidth={2.5} />
                      </button>
                    </span>
                  ))}
                  <AddArticleDropdown available={availableForAdd(topic)} onAdd={(id) => addArticle(topic.id, id)} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Section>
  );
}

function AddArticleDropdown({ available, onAdd }) {
  const [open, setOpen] = useState(false);
  if (available.length === 0) {
    return (
      <span style={{ fontSize: 11, color: '#94A3B8', fontStyle: 'italic', padding: '5px 8px' }}>
        Alle verfügbaren Artikel verlinkt
      </span>
    );
  }
  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(o => !o)}
        className="sh-smooth"
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 4,
          padding: '5px 10px', borderRadius: 999,
          background: '#FFFFFF', border: '1px dashed #CBD5E1',
          cursor: 'pointer', color: '#645CFF', fontSize: 11.5, fontWeight: 500, fontFamily: 'inherit',
        }}
      >
        <Plus size={10} strokeWidth={2.2} /> Artikel
      </button>
      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 49 }} />
          <div className="sh-modal-rise" style={{
            position: 'absolute', top: 'calc(100% + 4px)', left: 0,
            width: 280, maxHeight: 280, overflowY: 'auto',
            background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 10,
            boxShadow: '0 8px 24px rgba(15,23,42,0.12)', zIndex: 50,
            padding: 4,
          }}>
            {available.map(a => (
              <button
                key={a.id}
                onClick={() => { onAdd(a.id); setOpen(false); }}
                className="sh-smooth"
                style={{
                  display: 'block', width: '100%', textAlign: 'left',
                  padding: '8px 10px', borderRadius: 6,
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  fontSize: 12, color: '#0F172A', fontFamily: 'inherit',
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#F8FAFC'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ fontWeight: 500 }}>{a.title}</div>
                <div style={{ fontSize: 10.5, color: '#94A3B8', marginTop: 1 }}>{a.category}</div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
