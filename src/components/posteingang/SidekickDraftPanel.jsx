import React, { useState, useEffect } from 'react';
import { X, Sparkles, Check, RefreshCw, FileText, Scissors, Languages } from 'lucide-react';
import { applyTokens } from './variableTokens';

// Sidekick-AI-Draft-Panel: generiert Antwort-Entwurf für den Agent
// (Mock-Impl — später an echtes LLM anschließen).
//
// Modi: draft / improve / shorten / translate

const MODES = [
  { key: 'draft',    label: 'Entwurf',    icon: Sparkles, hint: 'Kompletter Antwort-Entwurf basierend auf Kundenfrage' },
  { key: 'improve',  label: 'Verbessern', icon: RefreshCw, hint: 'Bestehenden Text umschreiben und polishen' },
  { key: 'shorten',  label: 'Kürzen',     icon: Scissors, hint: 'Text knackiger formulieren' },
  { key: 'translate',label: 'Übersetzen',  icon: Languages, hint: 'In andere Sprache übersetzen' },
];

// Mock-Generator: pickt einen passenden Template-Entwurf basierend auf Kunden-Nachricht
function generateMockDraft(conversation, mode, existing = '') {
  const lastCustomerMsg = conversation?.messages?.filter(m => m.sender === 'customer').slice(-1)[0]?.text || '';
  const lower = lastCustomerMsg.toLowerCase();

  if (mode === 'improve' && existing) {
    return `Hallo %Vorname%,\n\n${existing.trim()}\n\nFalls du weitere Fragen hast, melde dich einfach.\n\nViele Grüße\n%Shop%-Team`;
  }
  if (mode === 'shorten' && existing) {
    return existing.split('\n').filter(l => l.trim()).slice(0, 3).join('\n');
  }
  if (mode === 'translate' && existing) {
    return `[Übersetzt auf Englisch]\n\n${existing}`;
  }

  // Draft: pick template based on intent
  if (/wo.*paket|tracking|versand|wismo|nicht erhalten/.test(lower)) {
    return 'Hallo %Vorname%,\n\ndein Paket #%Bestellnummer% ist unterwegs mit %Carrier%. Tracking: %Trackingnummer%, voraussichtlich am %ETA% bei dir.\n\nLive verfolgen: %Trackinglink%\n\nViele Grüße\n%Shop%-Team';
  }
  if (/retoure|zurück|rückgabe/.test(lower)) {
    return 'Hallo %Vorname%,\n\ngar kein Problem — hier kommt dein Retouren-Label: %Retourenlabel%\n\nPack die Ware in den Original-Karton und gib sie bei der nächsten %Carrier%-Filiale ab. Sobald sie bei uns angekommen ist, erstatten wir dir den Betrag innerhalb von 3 Werktagen.\n\nViele Grüße\n%Shop%-Team';
  }
  if (/defekt|kaputt|beschädigt|falsch/.test(lower)) {
    return 'Hallo %Vorname%,\n\nentschuldige bitte — um schnell Ersatz zu organisieren, brauche ich 1 Foto vom Defekt. Antworte einfach auf diese Mail und häng das Foto an.\n\nSobald es da ist, geht der Ersatz innerhalb von 24h raus.\n\nViele Grüße\n%Shop%-Team';
  }
  if (/storno|kündig|canceln|rückerstatt/.test(lower)) {
    return 'Hallo %Vorname%,\n\ndanke für deine Nachricht. Ich kann deine Bestellung #%Bestellnummer% für dich stornieren — den vollen Betrag erstatten wir dir dann innerhalb von 3–5 Werktagen zurück.\n\nSoll ich das so durchführen?\n\nViele Grüße\n%Shop%-Team';
  }
  if (/adresse|ändern|umzug/.test(lower)) {
    return 'Hallo %Vorname%,\n\nkein Problem, wir passen die Lieferadresse an. Bitte antworte kurz mit der vollständigen neuen Adresse (Straße, PLZ, Ort) — dann korrigieren wir das direkt.\n\nViele Grüße\n%Shop%-Team';
  }
  // Fallback-Draft
  return 'Hallo %Vorname%,\n\ndanke für deine Nachricht. Ich kümmere mich direkt darum und melde mich in Kürze mit einem Update zurück.\n\nViele Grüße\n%Shop%-Team';
}

export default function SidekickDraftPanel({ conversation, currentText = '', onApply, onClose, position }) {
  const [mode, setMode] = useState('draft');
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);

  // Mock-Latenz: Draft "generiert" sich mit 500ms delay
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      const text = generateMockDraft(conversation, mode, currentText);
      const ctx = {
        conversation,
        agent: { name: 'Dein Support-Team' },
        shop: { name: 'Alovo' },
      };
      setDraft(applyTokens(text, ctx));
      setLoading(false);
    }, 450);
    return () => clearTimeout(t);
  }, [mode, conversation, currentText]);

  return (
    <div style={{
      position: 'absolute',
      bottom: 50, right: 12,
      width: 420, maxHeight: 460,
      background: '#FFFFFF',
      border: '1px solid rgba(226,232,240,0.9)', borderRadius: 12,
      boxShadow: '0 16px 40px rgba(15,23,42,0.16), 0 4px 8px rgba(15,23,42,0.06)',
      display: 'flex', flexDirection: 'column',
      zIndex: 250,
      ...position,
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '12px 14px 10px',
        borderBottom: '1px solid #F1F5F9',
      }}>
        <Sparkles size={14} color="#645CFF" strokeWidth={1.9} />
        <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>Sidekick AI</span>
        <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 400 }}>· GPT-basierter Draft</span>
        <span style={{ flex: 1 }} />
        <button
          onClick={onClose}
          style={{
            width: 22, height: 22, borderRadius: 4, border: 'none',
            background: 'transparent', color: '#94A3B8', cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}
        ><X size={12} strokeWidth={1.8} /></button>
      </div>

      {/* Mode tabs */}
      <div style={{ display: 'flex', gap: 2, padding: '8px 8px', borderBottom: '1px solid #F1F5F9' }}>
        {MODES.map(m => {
          const active = mode === m.key;
          const Icon = m.icon;
          const disabled = (m.key === 'improve' || m.key === 'shorten' || m.key === 'translate') && !currentText;
          return (
            <button
              key={m.key}
              onClick={() => !disabled && setMode(m.key)}
              disabled={disabled}
              title={disabled ? 'Benötigt existierenden Text im Editor' : m.hint}
              style={{
                flex: 1, padding: '6px 4px', borderRadius: 6, border: 'none',
                background: active ? '#F8F7FC' : 'transparent',
                color: active ? '#645CFF' : disabled ? '#CBD5E1' : '#64748B',
                fontSize: 11.5, fontWeight: active ? 600 : 500,
                cursor: disabled ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 4,
              }}
            >
              <Icon size={11} strokeWidth={1.8} />
              {m.label}
            </button>
          );
        })}
      </div>

      {/* Draft output */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px', minHeight: 140 }}>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#94A3B8', fontSize: 12 }}>
            <Sparkles size={12} color="#645CFF" strokeWidth={2}
              style={{ animation: 'sh-pulse 1.2s ease-in-out infinite' }} />
            <span>Sidekick generiert Entwurf…</span>
            <style>{`
              @keyframes sh-pulse { 0%, 100% { opacity: 0.4; } 50% { opacity: 1; } }
            `}</style>
          </div>
        ) : (
          <div style={{
            fontSize: 13, color: '#334155', lineHeight: 1.6,
            whiteSpace: 'pre-wrap', fontFamily: 'inherit',
          }}>{draft}</div>
        )}
      </div>

      {/* Footer actions */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '10px 14px', borderTop: '1px solid #F1F5F9',
        background: '#FAFBFC',
      }}>
        <button
          onClick={() => setMode(mode)}
          title="Neu generieren"
          style={{
            height: 28, padding: '0 10px', borderRadius: 6,
            border: '1px solid #E2E8F0', background: '#FFFFFF',
            color: '#64748B', fontSize: 12, fontWeight: 500,
            cursor: 'pointer', fontFamily: 'inherit',
            display: 'inline-flex', alignItems: 'center', gap: 5,
          }}
        >
          <RefreshCw size={11} strokeWidth={1.8} />
          Neu
        </button>
        <span style={{ flex: 1 }} />
        <button
          onClick={onClose}
          style={{
            height: 28, padding: '0 12px', borderRadius: 6,
            border: '1px solid #E2E8F0', background: '#FFFFFF',
            color: '#475569', fontSize: 12, fontWeight: 500,
            cursor: 'pointer', fontFamily: 'inherit',
          }}
        >Abbrechen</button>
        <button
          onClick={() => { if (!loading) onApply?.(draft); }}
          disabled={loading}
          style={{
            height: 28, padding: '0 14px', borderRadius: 6, border: 'none',
            background: loading ? '#CBD5E1' : '#645CFF',
            color: '#FFFFFF', fontSize: 12, fontWeight: 500,
            cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
            display: 'inline-flex', alignItems: 'center', gap: 5,
            boxShadow: loading ? 'none' : '0 1px 2px rgba(100,92,255,0.3)',
          }}
        >
          <Check size={11} strokeWidth={2} />
          Übernehmen
        </button>
      </div>
    </div>
  );
}
