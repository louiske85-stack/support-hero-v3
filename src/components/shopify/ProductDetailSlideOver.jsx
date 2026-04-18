import React, { useState } from 'react';
import { X, Package, Sparkles, Pencil, Trash2, RefreshCw, Loader2, ChevronDown } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';

function formatPriceEur(p) {
  if (p == null) return '—';
  return p.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
}

function hasMultipleRealVariants(variants) {
  if (!variants || variants.length <= 1) return false;
  if (variants.length === 1 && (variants[0].title === 'Default Title' || !variants[0].title)) return false;
  return true;
}

function QaSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {[1, 2, 3].map(i => (
        <div key={i}>
          <div style={{ height: 14, width: `${55 + i * 10}%`, background: '#E2E8F0', borderRadius: 4, animation: 'pulse 1.5s ease-in-out infinite' }} />
          <div style={{ height: 10, width: '80%', background: '#F1F5F9', borderRadius: 4, marginTop: 8, animation: 'pulse 1.5s ease-in-out infinite', animationDelay: '0.2s' }} />
          <div style={{ height: 10, width: '60%', background: '#F1F5F9', borderRadius: 4, marginTop: 4, animation: 'pulse 1.5s ease-in-out infinite', animationDelay: '0.4s' }} />
        </div>
      ))}
    </div>
  );
}

export default function ProductDetailSlideOver({ product, knowledgeSource, onClose, onUpdate, onGenerateKnowledge }) {
  const [editingQa, setEditingQa] = useState(null);
  const [editFrage, setEditFrage] = useState('');
  const [editAntwort, setEditAntwort] = useState('');
  const [generating, setGenerating] = useState(false);
  const [collapsedQas, setCollapsedQas] = useState({});
  const { toast } = useToast();

  if (!product) return null;

  const variants = product.variants || [];
  const qaPairs = knowledgeSource?.qa_pairs || [];
  const showVariants = hasMultipleRealVariants(variants);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await onGenerateKnowledge();
    } finally {
      setGenerating(false);
    }
  };

  const handleEditQa = (idx) => {
    setEditingQa(idx);
    setEditFrage(qaPairs[idx].frage);
    setEditAntwort(qaPairs[idx].antwort);
  };

  const handleSaveQa = async () => {
    if (!knowledgeSource || editingQa == null) return;
    const updated = [...qaPairs];
    updated[editingQa] = { ...updated[editingQa], frage: editFrage, antwort: editAntwort };
    await base44.entities.KnowledgeSource.update(knowledgeSource.id, { qa_pairs: updated });
    toast({ title: 'Frage aktualisiert' });
    setEditingQa(null);
    onUpdate && onUpdate();
  };

  const handleDeleteQa = async (idx) => {
    if (!knowledgeSource) return;
    const updated = qaPairs.filter((_, i) => i !== idx);
    await base44.entities.KnowledgeSource.update(knowledgeSource.id, { qa_pairs: updated });
    toast({ title: 'Frage gelöscht' });
    onUpdate && onUpdate();
  };

  const handleDeleteAll = async () => {
    if (!knowledgeSource) return;
    await base44.entities.KnowledgeSource.delete(knowledgeSource.id);
    toast({ title: 'Wissen für dieses Produkt gelöscht' });
    onUpdate && onUpdate();
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', justifyContent: 'flex-end' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.25)' }} onClick={onClose} />
      <div style={{ position: 'relative', width: 520, maxWidth: '100%', background: '#FFF', height: '100%', overflow: 'auto', boxShadow: '-4px 0 24px rgba(0,0,0,0.08)' }}>

        {/* Close */}
        <button onClick={onClose} style={{
          position: 'absolute', top: 16, right: 16, zIndex: 2,
          background: 'none', border: 'none', cursor: 'pointer', padding: 4,
        }}>
          <X size={20} color="#94A3B8" />
        </button>

        {/* Header: Bild + Name + Vendor */}
        <div style={{ padding: '24px 24px 20px', display: 'flex', alignItems: 'flex-start', gap: 16 }}>
          <div style={{
            width: 72, height: 72, borderRadius: 10, overflow: 'hidden',
            background: '#F8FAFC', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {product.featured_image_url ? (
              <img src={product.featured_image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <Package size={26} color="#CBD5E1" />
            )}
          </div>
          <div style={{ flex: 1, minWidth: 0, paddingRight: 28 }}>
            <h2 style={{ fontSize: 17, fontWeight: 600, color: '#0F172A', margin: 0, lineHeight: 1.35 }}>{product.title}</h2>
            {product.vendor && (
              <div style={{ fontSize: 13, color: '#94A3B8', marginTop: 4 }}>{product.vendor}</div>
            )}
          </div>
        </div>

        <div style={{ padding: '0 24px 24px', display: 'flex', flexDirection: 'column', gap: 24 }}>

          {/* Varianten — nur bei echten Mehrfach-Varianten */}
          {showVariants && (
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#64748B', marginBottom: 8 }}>
                {variants.length} Varianten
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {variants.map((v, i) => {
                  const name = [v.option1, v.option2, v.option3].filter(Boolean).join(' / ') || v.title;
                  return (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12,
                      padding: '8px 12px', background: '#F8FAFC', borderRadius: 6,
                    }}>
                      <span style={{ fontSize: 13, color: '#334155', lineHeight: 1.4, flex: 1, minWidth: 0 }}>{name}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', flexShrink: 0 }}>{formatPriceEur(v.price)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Generierte Fragen & Antworten */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>
                Generiertes Wissen
              </span>
              {qaPairs.length > 0 && !generating && (
                <button onClick={handleGenerate}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    fontSize: 12, fontWeight: 500, color: '#645CFF',
                    background: 'none', border: '1px solid #DDD6FE', borderRadius: 6,
                    padding: '5px 12px', cursor: 'pointer',
                  }}>
                  <RefreshCw size={12} /> Neu generieren
                </button>
              )}
            </div>

            {/* Loading */}
            {generating && (
              <div>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px',
                  background: '#F5F3FF', border: '1px solid #DDD6FE', borderRadius: 8, marginBottom: 14,
                }}>
                  <Loader2 size={15} color="#645CFF" style={{ animation: 'spin 1s linear infinite' }} />
                  <span style={{ fontSize: 13, fontWeight: 500, color: '#645CFF' }}>Wissen wird generiert...</span>
                </div>
                <QaSkeleton />
              </div>
            )}

            {/* Leer */}
            {!generating && qaPairs.length === 0 && (
              <div style={{ textAlign: 'center', padding: '28px 16px', background: '#FAFAFA', borderRadius: 8, border: '1px dashed #E2E8F0' }}>
                <div style={{ fontSize: 13, color: '#64748B', marginBottom: 14 }}>
                  Noch kein Wissen für dieses Produkt generiert
                </div>
                <button onClick={handleGenerate}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 18px',
                    fontSize: 13, fontWeight: 500, color: '#FFF', background: '#645CFF',
                    border: 'none', borderRadius: 6, cursor: 'pointer',
                  }}>
                  <Sparkles size={14} /> Wissen generieren
                </button>
              </div>
            )}

            {/* Q&A Liste — standardmäßig ausgeklappt, einzeln einklappbar */}
            {!generating && qaPairs.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0, animation: 'fadeIn 250ms ease-out' }}>
                {qaPairs.map((qa, idx) => {
                  const isCollapsed = !!collapsedQas[idx];
                  const toggleCollapse = () => setCollapsedQas(prev => ({ ...prev, [idx]: !prev[idx] }));
                  return (
                    <div key={idx}>
                      {editingQa === idx ? (
                        <div style={{ padding: '12px 0' }}>
                          <input value={editFrage} onChange={e => setEditFrage(e.target.value)}
                            style={{ width: '100%', padding: '8px 10px', fontSize: 13, border: '1px solid #E2E8F0', borderRadius: 6, outline: 'none', marginBottom: 6 }}
                            placeholder="Frage..." />
                          <textarea value={editAntwort} onChange={e => setEditAntwort(e.target.value)} rows={3}
                            style={{ width: '100%', padding: '8px 10px', fontSize: 13, border: '1px solid #E2E8F0', borderRadius: 6, outline: 'none', resize: 'vertical' }}
                            placeholder="Antwort..." />
                          <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                            <button onClick={handleSaveQa}
                              style={{ fontSize: 12, fontWeight: 500, color: '#FFF', background: '#645CFF', border: 'none', borderRadius: 6, padding: '6px 14px', cursor: 'pointer' }}>
                              Speichern
                            </button>
                            <button onClick={() => setEditingQa(null)}
                              style={{ fontSize: 12, fontWeight: 500, color: '#64748B', background: 'none', border: '1px solid #E2E8F0', borderRadius: 6, padding: '6px 14px', cursor: 'pointer' }}>
                              Abbrechen
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div style={{ padding: '14px 0' }}>
                          <button onClick={toggleCollapse}
                            style={{ display: 'flex', alignItems: 'flex-start', gap: 8, width: '100%', background: 'none', border: 'none', cursor: 'pointer', padding: 0, textAlign: 'left' }}>
                            <ChevronDown size={14} color="#94A3B8" style={{ marginTop: 2, flexShrink: 0, transition: 'transform 150ms', transform: isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)' }} />
                            <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', lineHeight: 1.45 }}>{qa.frage}</span>
                          </button>
                          {!isCollapsed && (
                            <>
                              <div style={{ fontSize: 13, color: '#475569', lineHeight: 1.55, marginTop: 4, paddingLeft: 22 }}>
                                {qa.antwort}
                              </div>
                              <div style={{ display: 'flex', gap: 10, marginTop: 8, paddingLeft: 22 }}>
                                <button onClick={() => handleEditQa(idx)}
                                  style={{ fontSize: 11, color: '#94A3B8', background: 'none', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 3, padding: 0 }}>
                                  <Pencil size={11} /> Bearbeiten
                                </button>
                                <button onClick={() => handleDeleteQa(idx)}
                                  style={{ fontSize: 11, color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 3, padding: 0 }}>
                                  <Trash2 size={11} /> Löschen
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      )}
                      {idx < qaPairs.length - 1 && <div style={{ height: 1, background: '#F1F5F9' }} />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Löschen Button — ganz unten, dezent */}
          {knowledgeSource && qaPairs.length > 0 && !generating && (
            <div style={{ paddingTop: 8, borderTop: '1px solid #F1F5F9' }}>
              <button onClick={handleDeleteAll}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  fontSize: 12, fontWeight: 500, color: '#EF4444',
                  background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                }}>
                <Trash2 size={12} /> Gesamtes Wissen für dieses Produkt löschen
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes pulse { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }
      `}</style>
    </div>
  );
}