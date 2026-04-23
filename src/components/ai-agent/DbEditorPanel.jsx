import React, { useState, useEffect, useRef } from "react";
import { X, Check, Search, ChevronLeft, ChevronRight, ChevronUp, Edit3, Save, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DbEditorPanel({ document, onSave, onDelete, onClose, panelRef }) {
  const [title, setTitle] = useState(document?.title || '');
  const [content, setContent] = useState(document?.content || '');
  const [description, setDescription] = useState(document?.subtitle || '');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (document) {
      setTitle(document.title || '');
      setContent(document.content || '');
      setDescription(document.subtitle || '');
      setSearchTerm('');
      setSearchOpen(false);
      setCurrentMatchIndex(0);
    }
  }, [document?.id]);

  const getMatches = () => {
    if (!searchTerm.trim()) return [];
    const regex = new RegExp(searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    const matches = [];
    let match;
    while ((match = regex.exec(content)) !== null) {
      matches.push({ index: match.index, text: match[0] });
    }
    return matches;
  };

  const matches = getMatches();
  const matchCount = matches.length;

  useEffect(() => { setCurrentMatchIndex(0); }, [searchTerm]);

  const jumpToMatch = (index) => {
    if (matches.length === 0 || !textareaRef.current) return;
    const match = matches[index];
    if (!match) return;
    textareaRef.current.focus();
    textareaRef.current.setSelectionRange(match.index, match.index + match.text.length);
    const textBefore = content.substring(0, match.index);
    const lines = textBefore.split('\n').length;
    textareaRef.current.scrollTop = Math.max(0, (lines - 3) * 20);
    setCurrentMatchIndex(index);
  };

  const goToNextMatch = () => { if (matchCount) jumpToMatch((currentMatchIndex + 1) % matchCount); };
  const goToPrevMatch = () => { if (matchCount) jumpToMatch((currentMatchIndex - 1 + matchCount) % matchCount); };

  const handleSave = () => {
    if (!title.trim()) return;
    setIsSaving(true);
    onSave({ ...document, title: title.trim(), content: content.trim(), subtitle: description.trim() });
    setIsSaving(false);
  };

  return (
    <div ref={panelRef} style={{ background: '#FFFFFF', border: '1px solid #E3E3E0', borderRadius: 8, overflow: 'hidden' }}>
      {/* Header */}
      <div
        onClick={() => setIsCollapsed(!isCollapsed)}
        style={{ padding: '16px 24px', borderBottom: '1px solid #E3E3E0', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, background: '#F6F8FA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Edit3 size={18} color="#697386" />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#0A2540' }}>{document?.title || 'Dokument bearbeiten'}</div>
            <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
              {(document?.labels || []).slice(0, 2).map((l, i) => (
                <span key={i} style={{ fontSize: 11, fontWeight: 500, color: '#697386', background: '#F6F8FA', padding: '2px 6px', borderRadius: 4 }}>{l.label}</span>
              ))}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={(e) => { e.stopPropagation(); onClose(); }} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={16} color="#697386" />
          </button>
          <ChevronUp size={16} color="#697386" style={{ transform: isCollapsed ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
        </div>
      </div>

      {!isCollapsed && (
        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#425466', marginBottom: 6 }}>Titel</label>
              <input type="text" value={title} onChange={e => setTitle(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', border: '1px solid #E3E3E0', borderRadius: 6, fontSize: 14, outline: 'none' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#425466', marginBottom: 6 }}>Kurzbeschreibung</label>
              <input type="text" value={description} onChange={e => setDescription(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', border: '1px solid #E3E3E0', borderRadius: 6, fontSize: 14, outline: 'none' }} />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#425466' }}>Inhalt / Anleitung</label>
              {searchOpen ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#F6F8FA', borderRadius: 6, padding: '4px 8px', border: '1px solid #E3E3E0' }}>
                  <Search size={14} color="#697386" />
                  <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); goToNextMatch(); } }}
                    placeholder="Suchen..." style={{ width: 120, background: 'transparent', border: 'none', outline: 'none', fontSize: 13 }} autoFocus />
                  {searchTerm && matchCount > 0 && (
                    <>
                      <span style={{ fontSize: 11, color: '#697386' }}>{currentMatchIndex + 1}/{matchCount}</span>
                      <button onClick={goToPrevMatch} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}><ChevronLeft size={14} color="#697386" /></button>
                      <button onClick={goToNextMatch} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}><ChevronRight size={14} color="#697386" /></button>
                    </>
                  )}
                  <button onClick={() => { setSearchOpen(false); setSearchTerm(''); }} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}>
                    <X size={14} color="#697386" />
                  </button>
                </div>
              ) : (
                <button onClick={() => setSearchOpen(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
                  <Search size={14} color="#697386" />
                </button>
              )}
            </div>
            <textarea ref={textareaRef} value={content} onChange={e => setContent(e.target.value)} rows={10}
              style={{ width: '100%', padding: 12, border: '1px solid #E3E3E0', borderRadius: 6, fontSize: 14, lineHeight: 1.6, resize: 'vertical', outline: 'none' }} />
            <div style={{ fontSize: 12, color: '#8898AA', marginTop: 4 }}>{content.length} Zeichen</div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 8 }}>
            <button onClick={onDelete} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 6, border: '1px solid #E3E3E0', background: '#FFFFFF', color: '#DC2626', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
              <Trash2 size={14} /> Löschen
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button onClick={onClose} style={{ padding: '8px 16px', borderRadius: 6, border: '1px solid #E3E3E0', background: '#FFFFFF', color: '#425466', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>Abbrechen</button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving || !title.trim()}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  height: 32, padding: '0 12px',
                  fontSize: 12, fontWeight: 500,
                  color: (isSaving || !title.trim()) ? '#94A3B8' : '#FFFFFF',
                  background: (isSaving || !title.trim()) ? '#F1F5F9' : '#6366F1',
                  border: 'none', borderRadius: 6,
                  cursor: (isSaving || !title.trim()) ? 'not-allowed' : 'pointer',
                  boxShadow: (isSaving || !title.trim()) ? 'none' : '0 1px 2px rgba(99,102,241,0.25)',
                  transition: 'background 120ms ease, color 120ms ease',
                }}
                onMouseEnter={(e) => { if (!isSaving && title.trim()) e.currentTarget.style.background = '#4F46E5'; }}
                onMouseLeave={(e) => { if (!isSaving && title.trim()) e.currentTarget.style.background = '#6366F1'; }}
              >
                {isSaving ? (
                  <><Loader2 size={14} strokeWidth={1.8} className="animate-spin" /> Speichert …</>
                ) : (
                  <><Save size={14} strokeWidth={1.8} /> Speichern</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}