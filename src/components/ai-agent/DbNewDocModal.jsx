import React, { useState } from "react";
import { X, Check, Loader2 } from "lucide-react";

const CATEGORIES_LIST = [
  { id: 'allgemein', name: 'Allgemein' },
  { id: 'retouren', name: 'Retouren & Erstattungen' },
  { id: 'versand', name: 'Versand & Lieferung' },
  { id: 'zahlungen', name: 'Zahlungen & Bestellungen' },
  { id: 'produkte', name: 'Produkte & Nutzung' },
  { id: 'eskalation', name: 'Eskalation & Spezialfälle' },
];

export default function DbNewDocModal({ defaultCategory, onSave, onClose }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(defaultCategory || 'allgemein');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSave = () => {
    if (!title.trim()) { setErrors({ title: 'Titel ist erforderlich' }); return; }
    setSaving(true);
    onSave({
      id: Date.now(),
      title: title.trim(),
      subtitle: description.trim(),
      content: content.trim(),
      category,
      type: 'SOP',
      labels: tags.map(t => ({ label: t, color: 'gray' })),
      confidence: 0,
      updatedAt: 'gerade eben',
      createdBy: 'User',
    });
  };

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #E3E3E0', borderRadius: 6, fontSize: 14, outline: 'none' };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}
      onClick={onClose} className="b44-overlay">
      <div style={{ background: '#FFFFFF', borderRadius: 12, width: '100%', maxWidth: 600, maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}
        onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 24, borderBottom: '1px solid #E3E3E0' }}>
          <span style={{ fontSize: 18, fontWeight: 600, color: '#0A2540' }}>Neues Dokument erstellen</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}><X size={20} color="#697386" /></button>
        </div>

        {/* Content */}
        <div style={{ padding: 24, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#425466', marginBottom: 6 }}>Titel *</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="z.B. Rückerstattung initiieren"
              style={{ ...inputStyle, borderColor: errors.title ? '#DC2626' : '#E3E3E0' }} />
            {errors.title && <p style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>{errors.title}</p>}
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#425466', marginBottom: 6 }}>Kategorie</label>
            <select value={category} onChange={e => setCategory(e.target.value)} style={{ ...inputStyle, background: '#FFFFFF' }}>
              {CATEGORIES_LIST.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#425466', marginBottom: 6 }}>Tags</label>
            {tags.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                {tags.map((tag, i) => (
                  <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '3px 8px', background: '#F6F8FA', color: '#697386', borderRadius: 4, fontSize: 12 }}>
                    {tag}
                    <button onClick={() => setTags(tags.filter((_, j) => j !== i))} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}><X size={10} color="#697386" /></button>
                  </span>
                ))}
              </div>
            )}
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="text" value={tagInput} onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                placeholder="Tag hinzufügen..." style={{ ...inputStyle, flex: 1 }} />
              <button onClick={addTag} style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #E3E3E0', background: '#F6F8FA', color: '#425466', fontSize: 14, cursor: 'pointer' }}>+</button>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#425466', marginBottom: 6 }}>Beschreibung</label>
            <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="Kurze Beschreibung..." style={inputStyle} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#425466', marginBottom: 6 }}>Inhalt / Anleitung</label>
            <textarea value={content} onChange={e => setContent(e.target.value)} rows={6} placeholder="Anleitung für den Agenten..."
              style={{ ...inputStyle, resize: 'none', lineHeight: 1.6 }} />
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, padding: 24, borderTop: '1px solid #E3E3E0' }}>
          <button onClick={onClose} style={{ padding: '8px 16px', borderRadius: 6, border: '1px solid #E3E3E0', background: '#FFFFFF', color: '#425466', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>Abbrechen</button>
          <button onClick={handleSave} disabled={saving || !title.trim()}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 6, border: 'none', background: '#635BFF', color: '#FFFFFF', fontSize: 13, fontWeight: 500, cursor: 'pointer', opacity: saving || !title.trim() ? 0.5 : 1 }}>
            {saving ? <><Loader2 size={14} className="animate-spin" /> Speichert...</> : <><Check size={14} /> Dokument erstellen</>}
          </button>
        </div>
      </div>
    </div>
  );
}