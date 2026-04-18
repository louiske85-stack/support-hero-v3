import React, { useState } from 'react';
import { Plus, X, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';

const labelStyle = { fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 };
const inputStyle = { width: '100%', padding: '10px 12px', fontSize: 14, color: '#1E293B', border: '1px solid #E2E8F0', borderRadius: 8, outline: 'none', fontFamily: 'Inter, sans-serif', boxSizing: 'border-box' };
const errorInputStyle = { ...inputStyle, borderColor: '#EF4444' };
const errorText = { fontSize: 12, color: '#EF4444', marginTop: 4 };

function emptyPair() {
  return { frage: '', antwort: '' };
}

export default function WissenAddFormQA({ onSuccess, onCancel }) {
  const [pairs, setPairs] = useState([emptyPair()]);
  const [sourceName, setSourceName] = useState('');
  const [saving, setSaving] = useState(false);
  const [touched, setTouched] = useState({});
  const { toast } = useToast();

  const updatePair = (idx, field, value) => {
    setPairs(prev => prev.map((p, i) => i === idx ? { ...p, [field]: value } : p));
  };

  const addPair = () => setPairs(prev => [...prev, emptyPair()]);

  const removePair = (idx) => {
    if (pairs.length <= 1) return;
    setPairs(prev => prev.filter((_, i) => i !== idx));
    setTouched(prev => {
      const next = { ...prev };
      delete next[`${idx}_frage`];
      delete next[`${idx}_antwort`];
      return next;
    });
  };

  const markTouched = (idx, field) => {
    setTouched(prev => ({ ...prev, [`${idx}_${field}`]: true }));
  };

  const allValid = pairs.every(p => p.frage.trim() && p.antwort.trim());

  const handleSave = async () => {
    // Mark all as touched to show errors
    const allTouched = {};
    pairs.forEach((_, i) => {
      allTouched[`${i}_frage`] = true;
      allTouched[`${i}_antwort`] = true;
    });
    setTouched(allTouched);

    if (!allValid) return;

    setSaving(true);

    const newQaPairs = pairs.map(p => ({
      frage: p.frage.trim(),
      antwort: p.antwort.trim(),
      source_domain: 'Manuell',
      is_active: true,
    }));

    const name = sourceName.trim() || 'Eigene Q&A';

    try {
      // Check if a "qna" source with this name already exists
      const allSources = await base44.entities.KnowledgeSource.filter({ type: 'qna', name }, '-created_date', 1);
      
      if (allSources.length > 0) {
        // Append to existing source
        const existing = allSources[0];
        const merged = [...(existing.qa_pairs || []), ...newQaPairs];
        await base44.entities.KnowledgeSource.update(existing.id, {
          qa_pairs: merged,
          status: 'Aktiv',
        });
      } else {
        // Create new source
        await base44.entities.KnowledgeSource.create({
          type: 'qna',
          name,
          status: 'Aktiv',
          qa_pairs: newQaPairs,
        });
      }

      toast({ title: `${newQaPairs.length} Q&A erfolgreich hinzugefügt` });
      onSuccess && onSuccess();
    } catch (err) {
      console.error('Save Q&A error:', err);
      toast({ title: 'Fehler beim Speichern. Bitte versuche es erneut.', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <p style={{ fontSize: 14, fontWeight: 400, color: '#64748B', margin: '0 0 20px' }}>
        Erstelle Fragen mit passenden Antworten. Der Agent nutzt diese direkt für den Support.
      </p>

      {/* Source name (optional) */}
      <div style={{ marginBottom: 20 }}>
        <div style={labelStyle}>Name der Quelle (optional)</div>
        <input
          value={sourceName}
          onChange={e => setSourceName(e.target.value)}
          placeholder='z.B. "FAQ", "Rückgabe-Infos" — Standard: Eigene Q&A'
          style={inputStyle}
        />
      </div>

      {/* Q&A Pairs */}
      {pairs.map((pair, idx) => {
        const frageError = touched[`${idx}_frage`] && !pair.frage.trim();
        const antwortError = touched[`${idx}_antwort`] && !pair.antwort.trim();

        return (
          <div key={idx} style={{ position: 'relative', padding: 16, background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0', marginBottom: 12 }}>
            {/* Remove button */}
            {pairs.length > 1 && (
              <button
                onClick={() => removePair(idx)}
                title="Entfernen"
                style={{ position: 'absolute', top: 10, right: 10, background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex', borderRadius: 4 }}
              >
                <X size={14} color="#94A3B8" />
              </button>
            )}

            {pairs.length > 1 && (
              <div style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', marginBottom: 10 }}>
                Q&A {idx + 1}
              </div>
            )}

            <div style={{ marginBottom: 12 }}>
              <div style={labelStyle}>Frage *</div>
              <input
                value={pair.frage}
                onChange={e => updatePair(idx, 'frage', e.target.value)}
                onBlur={() => markTouched(idx, 'frage')}
                placeholder="z.B. Wie kann ich meine Bestellung stornieren?"
                style={frageError ? errorInputStyle : inputStyle}
              />
              {frageError && <div style={errorText}>Bitte gib eine Frage ein</div>}
            </div>

            <div>
              <div style={labelStyle}>Antwort *</div>
              <textarea
                value={pair.antwort}
                onChange={e => updatePair(idx, 'antwort', e.target.value)}
                onBlur={() => markTouched(idx, 'antwort')}
                placeholder="Die Antwort, die der Agent geben soll..."
                rows={4}
                style={{ ...(antwortError ? errorInputStyle : inputStyle), minHeight: 100, resize: 'vertical' }}
              />
              {antwortError && <div style={errorText}>Bitte gib eine Antwort ein</div>}
            </div>
          </div>
        );
      })}

      {/* Add another pair */}
      <button
        onClick={addPair}
        style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: '1px dashed #CBD5E1', borderRadius: 8, padding: '10px 14px', fontSize: 13, fontWeight: 500, color: '#645CFF', cursor: 'pointer', width: '100%', justifyContent: 'center', marginBottom: 20 }}
      >
        <Plus size={14} /> Weitere Frage hinzufügen
      </button>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 10 }}>
        <button
          onClick={onCancel}
          disabled={saving}
          style={{ flex: 1, padding: '10px 20px', fontSize: 14, fontWeight: 500, color: '#64748B', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, cursor: saving ? 'default' : 'pointer', opacity: saving ? 0.5 : 1 }}
        >
          Abbrechen
        </button>
        <button
          onClick={handleSave}
          disabled={saving || !allValid}
          style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '10px 20px', fontSize: 14, fontWeight: 500, color: '#FFF', background: (saving || !allValid) ? '#CBD5E1' : '#645CFF', border: 'none', borderRadius: 8, cursor: (saving || !allValid) ? 'default' : 'pointer' }}
        >
          {saving && <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />}
          {saving ? 'Speichere...' : `${pairs.length > 1 ? pairs.length + ' ' : ''}Q&A speichern`}
        </button>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}