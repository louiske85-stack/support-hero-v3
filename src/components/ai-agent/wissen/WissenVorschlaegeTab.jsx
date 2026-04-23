import React, { useState, useEffect, useCallback } from 'react';
import { Lightbulb } from 'lucide-react';
import api from '@/api/apiClient';
import SuggestionCard from './SuggestionCard';
import SuggestionEditModal from './SuggestionEditModal';
import { useToast } from '@/components/ui/use-toast';

export default function WissenVorschlaegeTab({ onCountChange }) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editTarget, setEditTarget] = useState(null);
  const [undoItem, setUndoItem] = useState(null);
  const [undoTimer, setUndoTimer] = useState(null);
  const { toast } = useToast();

  const loadSuggestions = useCallback(async () => {
    setLoading(true);
    try {
      const all = await api.entities.KnowledgeSuggestion.filter({ status: 'pending' }, '-created_date', 50);
      setSuggestions(all || []);
      if (onCountChange) onCountChange((all || []).length);
    } catch (e) {
      // Backend nicht erreichbar — leere Liste zeigen (Beispiel-Vorschau greift automatisch)
      console.warn('[WissenVorschlaege] Konnte Vorschläge nicht laden:', e?.message || e);
      setSuggestions([]);
      if (onCountChange) onCountChange(0);
    } finally {
      setLoading(false);
    }
  }, [onCountChange]);

  useEffect(() => { loadSuggestions(); }, [loadSuggestions]);

  // Cleanup undo timer beim Unmount (ohne undoTimer in deps → echtes once-only cleanup)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => () => { if (undoTimer) clearTimeout(undoTimer); }, []);

  const handleEdit = (s) => setEditTarget(s);

  const handleSaveEdit = async ({ frage, antwort }) => {
    try {
      await api.entities.KnowledgeSuggestion.update(editTarget.id, { frage, antwort });
      setEditTarget(null);
      toast({ title: 'Vorschlag bearbeitet', duration: 3000 });
      loadSuggestions();
    } catch (e) {
      toast({ title: 'Konnte nicht gespeichert werden', description: e?.message || 'Unbekannter Fehler', variant: 'destructive' });
    }
  };

  const handleDiscard = async (s) => {
    // Immediately remove from UI
    setSuggestions(prev => prev.filter(x => x.id !== s.id));
    if (onCountChange) onCountChange(suggestions.length - 1);

    // Set undo state
    setUndoItem(s);
    if (undoTimer) clearTimeout(undoTimer);

    const timer = setTimeout(async () => {
      // Commit discard after 5s
      await api.entities.KnowledgeSuggestion.update(s.id, { status: 'discarded' });
      setUndoItem(null);
    }, 5000);
    setUndoTimer(timer);

    toast({
      title: 'Vorschlag verworfen',
      description: 'Rückgängig machen',
      duration: 5000,
      action: (
        <button
          onClick={async () => {
            clearTimeout(timer);
            setUndoItem(null);
            setUndoTimer(null);
            loadSuggestions();
          }}
          style={{ background: 'none', border: 'none', color: '#645CFF', fontWeight: 600, fontSize: 13, cursor: 'pointer', padding: '4px 8px' }}
        >
          Rückgängig
        </button>
      ),
    });
  };

  const handleAccept = async (s) => {
    // Find or create the "Vorschlag" KnowledgeSource
    const sources = await api.entities.KnowledgeSource.filter({ type: 'qna', name: 'Vorschläge' }, '-created_date', 1);
    let targetSource = sources.length > 0 ? sources[0] : null;

    const newPair = { frage: s.frage, antwort: s.antwort, source_domain: 'Vorschlag' };

    if (targetSource) {
      const existing = targetSource.qa_pairs || [];
      await api.entities.KnowledgeSource.update(targetSource.id, {
        qa_pairs: [...existing, newPair],
        status: 'Aktiv',
      });
    } else {
      await api.entities.KnowledgeSource.create({
        type: 'qna',
        name: 'Vorschläge',
        status: 'Aktiv',
        qa_pairs: [newPair],
      });
    }

    await api.entities.KnowledgeSuggestion.update(s.id, { status: 'accepted' });
    toast({ title: 'Vorschlag als Q&A übernommen', duration: 3000 });
    loadSuggestions();
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
        <div style={{ width: 24, height: 24, border: '3px solid #E2E8F0', borderTopColor: '#645CFF', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const hasReal = suggestions.length > 0;

  const handleSeedSuggestions = async () => {
    const seeds = [
      { frage: 'Wie lange dauert der Versand?', antwort: 'Der Versand dauert in der Regel 2\u20134 Werktage innerhalb Deutschlands. Bei Lieferungen ins Ausland kann es 5\u201310 Werktage dauern. Du erh\u00e4ltst nach Versand eine Tracking-Nummer per E-Mail.', reason: 'H\u00e4ufig gestellte Frage ohne passende Antwort', source: 'faq_gap', status: 'pending' },
      { frage: 'Kann ich meine Bestellung stornieren?', antwort: 'Ja, du kannst deine Bestellung innerhalb von 24 Stunden nach Bestelleingang kostenlos stornieren. Schreib uns einfach eine E-Mail mit deiner Bestellnummer. Nach dem Versand ist eine Stornierung leider nicht mehr m\u00f6glich, aber du kannst die Ware zur\u00fccksenden.', reason: 'Wiederkehrende Anfrage im Posteingang', source: 'email_analysis', status: 'pending' },
      { frage: 'Bietet ihr auch Expressversand an?', antwort: 'Ja, wir bieten Expressversand f\u00fcr 6,99\u00a0\u20ac an. Damit erh\u00e4ltst du deine Bestellung innerhalb von 1\u20132 Werktagen. W\u00e4hle einfach beim Checkout die Option \u201eExpressversand\u201c aus.', reason: 'Verwandte Frage zu Versand-Thema', source: 'topic_gap', status: 'pending' },
    ];
    for (const s of seeds) {
      await api.entities.KnowledgeSuggestion.create(s);
    }
    loadSuggestions();
  };

  return (
    <div>
      {hasReal ? (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {suggestions.map(s => (
              <SuggestionCard key={s.id} suggestion={s} onEdit={handleEdit} onDiscard={handleDiscard} onAccept={handleAccept} />
            ))}
          </div>
        </>
      ) : (
        <div style={{ paddingTop: 60, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Lightbulb size={48} strokeWidth={1.5} color="#CBD5E1" />
          <div style={{ fontSize: 18, fontWeight: 600, color: '#0F172A', marginTop: 16 }}>Keine offenen Vorschläge</div>
          <div style={{ fontSize: 14, color: '#64748B', lineHeight: 1.6, textAlign: 'center', maxWidth: 440, marginTop: 8 }}>
            Wenn der Agent eine Frage aus einem Ticket nicht beantworten kann, erscheint hier ein Antwortvorschlag zum Prüfen. Du kannst den Vorschlag bearbeiten, verwerfen oder in die Wissensdatenbank übernehmen.
          </div>

          {/* Beispiel-Vorschau */}
          <div style={{ width: '100%', maxWidth: 600, marginTop: 32 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 10, textAlign: 'left' }}>
              Beispiel-Vorschau
            </div>
            <div style={{ background: '#FAFBFC', border: '1.5px dashed #CBD5E1', borderRadius: 12, padding: 20, opacity: 0.75 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: '#F0EFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                  <Lightbulb size={16} color="#645CFF" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 600, color: '#1E293B' }}>„Hilft das Seitenschläferkissen auch bei Nackenschmerzen und HWS-Problemen?"</div>
                  <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>
                    Wissenslücke · Produkt: Seitenschläferkissen Premium
                  </div>
                </div>
              </div>

              <div style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 16 }}>
                Vorgeschlagene Antwort
              </div>
              <div style={{ background: '#F1F5F9', borderRadius: 8, padding: 16, marginTop: 8 }}>
                <div style={{ fontSize: 14, color: '#334155', lineHeight: 1.6 }}>
                  Ja, unser Seitenschläferkissen Premium wurde speziell entwickelt, um Nacken und Wirbelsäule optimal zu stützen. Viele Kunden berichten von einer deutlichen Verbesserung bei Nackenschmerzen und HWS-Beschwerden nach wenigen Wochen Nutzung.
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: 'transparent', border: '1px solid #E2E8F0', borderRadius: 6, padding: '6px 12px', fontSize: 13, fontWeight: 500, color: '#CBD5E1' }}>
                  Bearbeiten
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: 'transparent', border: '1px solid #E2E8F0', borderRadius: 6, padding: '6px 12px', fontSize: 13, fontWeight: 500, color: '#CBD5E1' }}>
                  Verwerfen
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: '#CBD5E1', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 500, color: '#FFF' }}>
                  Übernehmen
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {editTarget && (
        <SuggestionEditModal
          suggestion={editTarget}
          onSave={handleSaveEdit}
          onCancel={() => setEditTarget(null)}
        />
      )}
    </div>
  );
}