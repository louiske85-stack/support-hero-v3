import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/api/apiClient';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';
import {
  Mail,
  Pencil,
  Eye,
  Send,
  Smartphone,
  Monitor,
  Check,
  Clock,
  CheckCircle2,
  XCircle,
  Gift,
  Package,
  ChevronDown,
  Info,
} from 'lucide-react';
import SettingsPageShell, {
  SettingsSection,
  SettingsIsland,
  FieldLabel,
  TextInput,
  T,
} from '@/components/returns-settings/SettingsPageShell';
import {
  FlagLanguageTabs,
  ToggleCheck,
  Badge,
} from '@/components/returns-settings/shared';

/* ============================================================
   Storage
   ============================================================ */
const LOCAL_KEY = 'returns_portal_email_templates';
const loadLocal = () => {
  try { const raw = localStorage.getItem(LOCAL_KEY); return raw ? JSON.parse(raw) : null; }
  catch { return null; }
};
const saveLocalObj = (v) => {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(v)); return true; }
  catch { return false; }
};

/* ============================================================
   NACHRICHTEN — 6 automatische E-Mails im Retouren-Ablauf
   Reihenfolge = Lifecycle: Haupt-Flow zuerst, Abzweige zuletzt.
   ============================================================ */
const TEMPLATE_DEFS = [
  {
    id: 'confirmation',
    icon: Mail,
    name: 'Bestätigung',
    flowKind: 'main',
    trigger: 'Sobald die Retoure angemeldet wurde',
    defaultSubject: 'Retoure #{{return_id}} bestätigt · {{shop_name}}',
    defaultBody: 'Hallo {{customer_name}},\n\ndeine Retoure #{{return_id}} zur Bestellung {{order_id}} wurde erfolgreich angemeldet.\n\nDein Retourenlabel ist in wenigen Minuten unter {{tracking_url}} abrufbar.\n\nVielen Dank!\n{{shop_name}}',
  },
  {
    id: 'arrived',
    icon: Package,
    name: 'Angekommen',
    flowKind: 'main',
    trigger: 'Sobald die Ware im Lager eingegangen ist',
    defaultSubject: 'Deine Retoure #{{return_id}} ist bei uns',
    defaultBody: 'Hallo {{customer_name}},\n\nwir haben dein Paket erhalten. Innerhalb von 48 Stunden beginnen wir mit der Prüfung.',
  },
  {
    id: 'reviewed',
    icon: CheckCircle2,
    name: 'Geprüft',
    flowKind: 'main',
    trigger: 'Wenn die Ware geprüft wurde',
    defaultSubject: 'Deine Retoure #{{return_id}} ist geprüft',
    defaultBody: 'Hallo {{customer_name}},\n\ndeine Retoure wurde erfolgreich geprüft. Die Erstattung folgt in den nächsten Tagen auf {{refund_method}}.',
  },
  {
    id: 'completed',
    icon: CheckCircle2,
    name: 'Abgeschlossen',
    flowKind: 'main',
    trigger: 'Nach Abschluss der Erstattung',
    defaultSubject: 'Erledigt — {{refund_amount}} sind unterwegs',
    defaultBody: 'Hallo {{customer_name}},\n\ndeine Erstattung von {{refund_amount}} wurde heute auf {{refund_method}} freigegeben. Je nach Bank bist du in 3-5 Werktagen wieder im Plus.',
  },
  {
    id: 'voucher',
    icon: Gift,
    name: 'Gutschein',
    flowKind: 'branch',
    trigger: 'Wenn der Kunde Shop-Guthaben gewählt hat',
    defaultSubject: 'Dein Gutscheincode ist da — {{voucher_amount}}',
    defaultBody: 'Hallo {{customer_name}},\n\ndein Gutschein über {{voucher_amount}} ist einlösbar mit dem Code {{voucher_code}}.\n\nGültig bis {{voucher_expires}}.',
  },
  {
    id: 'rejected',
    icon: XCircle,
    name: 'Abgelehnt',
    flowKind: 'branch',
    trigger: 'Wenn die Retoure nicht akzeptiert werden kann',
    defaultSubject: 'Info zu deiner Retoure #{{return_id}}',
    defaultBody: 'Hallo {{customer_name}},\n\nleider können wir deine Retoure #{{return_id}} aus folgendem Grund nicht akzeptieren:\n\n{{rejection_reason}}\n\nBei Fragen antworte einfach auf diese E-Mail.',
  },
];

/* Verfügbare Platzhalter — als „Smart-Placeholder"-Picker */
const PLACEHOLDERS = [
  { key: 'customer_name',   label: 'Kunden-Name', example: 'Max Mustermann' },
  { key: 'customer_email',  label: 'Kunden-E-Mail', example: 'max@kunde.de' },
  { key: 'return_id',       label: 'Retouren-ID', example: 'RET-2024-1337' },
  { key: 'order_id',        label: 'Bestellnummer', example: '#1042' },
  { key: 'tracking_url',    label: 'Tracking-Link', example: 'https://deinshop.de/ret/…' },
  { key: 'refund_amount',   label: 'Erstattungsbetrag', example: '49,99 €' },
  { key: 'refund_method',   label: 'Erstattungsart', example: 'PayPal' },
  { key: 'voucher_code',    label: 'Gutschein-Code', example: 'THANKYOU-23' },
  { key: 'voucher_amount',  label: 'Gutschein-Wert', example: '50,00 €' },
  { key: 'voucher_expires', label: 'Gutschein-Ablauf', example: '31.12.2026' },
  { key: 'shop_name',       label: 'Shop-Name', example: 'Mein Shop' },
  { key: 'rejection_reason',label: 'Ablehnungsgrund', example: 'Artikel beschädigt' },
];

const buildDefaults = () => {
  const out = { provider: 'sendgrid', fromName: '', fromEmail: '', testEmail: '', templates: {} };
  TEMPLATE_DEFS.forEach((t) => {
    out.templates[t.id] = {
      active: true,
      subject: { de: t.defaultSubject },
      body:    { de: t.defaultBody },
    };
  });
  return out;
};

/* ============================================================
   Platzhalter-Picker — Dropdown mit Beispielen.
   ============================================================ */
function PlaceholderPicker({ onInsert }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          height: 28, padding: '0 10px',
          background: '#FFFFFF',
          border: `1px solid ${T.line}`,
          borderRadius: 6,
          fontSize: 12, fontWeight: 500,
          color: T.textBody,
          cursor: 'pointer', fontFamily: 'inherit',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = T.soft)}
        onMouseLeave={(e) => (e.currentTarget.style.background = '#FFFFFF')}
      >
        <span style={{
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          color: T.textMuted,
        }}>{'{{}}'}</span>
        Platzhalter
        <ChevronDown size={11} strokeWidth={2} color={T.textMuted} />
      </button>
      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{
            position: 'fixed', inset: 0, zIndex: 20,
          }} />
          <div style={{
            position: 'absolute', top: 34, right: 0,
            width: 280, maxHeight: 320, overflowY: 'auto',
            background: '#FFFFFF',
            border: `1px solid ${T.line}`,
            borderRadius: 8,
            boxShadow: '0 8px 24px rgba(15,23,42,0.12)',
            zIndex: 30,
            padding: 6,
          }}>
            {PLACEHOLDERS.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => { onInsert(`{{${p.key}}}`); setOpen(false); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  width: '100%', textAlign: 'left',
                  padding: '8px 10px',
                  background: 'transparent',
                  border: 'none', borderRadius: 6,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = T.soft)}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: 12, fontWeight: 500,
                    color: T.text,
                    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                  }}>
                    {`{{${p.key}}}`}
                  </div>
                  <div style={{
                    fontSize: 10.5, color: T.textMuted, marginTop: 2,
                  }}>
                    {p.label} · {p.example}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ============================================================
   Absender-E-Mail-Picker
   Verhält sich wie ein normales Input, wenn noch keine E-Mail-Konten
   verbunden sind. Sobald ≥ 1 Account verbunden ist (aus den Integrationen),
   wird daraus ein Dropdown mit Auswahl + „Andere eingeben…"-Fallback.
   ============================================================ */
const CONNECTED_EMAIL_ACCOUNTS_KEY = 'sh:connected_email_accounts';

function readConnectedEmailAccounts() {
  try {
    const raw = localStorage.getItem(CONNECTED_EMAIL_ACCOUNTS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr
      .map((a) => (typeof a === 'string' ? { email: a } : a))
      .filter((a) => a && typeof a.email === 'string' && a.email.includes('@'));
  } catch {
    return [];
  }
}

function useConnectedEmailAccounts() {
  const [accounts, setAccounts] = useState(readConnectedEmailAccounts);
  useEffect(() => {
    const reload = () => setAccounts(readConnectedEmailAccounts());
    const onStorage = (e) => { if (!e.key || e.key === CONNECTED_EMAIL_ACCOUNTS_KEY) reload(); };
    window.addEventListener('storage', onStorage);
    window.addEventListener('integrations:email-accounts-changed', reload);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('integrations:email-accounts-changed', reload);
    };
  }, []);
  return accounts;
}

function FromEmailPicker({ value, onChange, placeholder }) {
  const accounts = useConnectedEmailAccounts();
  const [open, setOpen] = useState(false);
  const [customMode, setCustomMode] = useState(false);
  const wrapRef = useRef(null);

  // Wenn der gespeicherte Wert keinem verbundenen Account entspricht,
  // gilt er als „eigene Eingabe" — Input-Modus.
  const matchedAccount = accounts.find((a) => a.email === value);
  const forceCustom = !!value && !matchedAccount;

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Kein Account verbunden → klassisches Input (wie vorher).
  if (accounts.length === 0) {
    return (
      <TextInput value={value} onChange={onChange} placeholder={placeholder} />
    );
  }

  // „Andere eingeben"-Modus: Input + „Zurück zur Auswahl"
  if (customMode || forceCustom) {
    return (
      <div style={{ display: 'flex', gap: 6 }}>
        <div style={{ flex: 1 }}>
          <TextInput value={value} onChange={onChange} placeholder={placeholder} />
        </div>
        <button
          type="button"
          onClick={() => { setCustomMode(false); onChange?.(accounts[0].email); }}
          title="Verbundene E-Mail wählen"
          style={{
            height: 34, padding: '0 10px',
            background: '#FFFFFF',
            border: `1px solid #E2E8F0`,
            borderRadius: 7,
            fontSize: 12, fontWeight: 500, color: T.textMuted,
            cursor: 'pointer', fontFamily: 'inherit',
            whiteSpace: 'nowrap',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = T.soft; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = '#FFFFFF'; }}
        >
          Aus Liste wählen
        </button>
      </div>
    );
  }

  const selected = matchedAccount || accounts[0];

  return (
    <div ref={wrapRef} style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        style={{
          width: '100%',
          height: 34,
          padding: '0 34px 0 11px',
          fontSize: 13,
          color: value ? T.text : T.textFaint,
          background: '#FFFFFF',
          border: `1px solid ${open ? '#94A3B8' : '#E2E8F0'}`,
          borderRadius: 7,
          cursor: 'pointer',
          fontFamily: 'inherit',
          textAlign: 'left',
          display: 'flex', alignItems: 'center',
          boxShadow: open ? '0 0 0 3px #F1F5F9' : 'none',
          transition: 'border-color 100ms, box-shadow 100ms',
        }}
      >
        <span style={{
          flex: 1, minWidth: 0,
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {selected ? selected.email : (placeholder || 'E-Mail wählen')}
        </span>
        {selected?.label && (
          <span style={{
            marginLeft: 8, flexShrink: 0,
            fontSize: 10.5, fontWeight: 500,
            color: T.textMuted,
            background: T.softer,
            padding: '2px 6px', borderRadius: 4,
          }}>
            {selected.label}
          </span>
        )}
        <ChevronDown
          size={13} strokeWidth={2} color={T.textMuted}
          style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)' }}
        />
      </button>

      {open && (
        <div
          role="listbox"
          style={{
            position: 'absolute', top: 38, left: 0, right: 0,
            background: '#FFFFFF',
            border: `1px solid ${T.line}`,
            borderRadius: 8,
            boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
            zIndex: 30,
            padding: 4,
            maxHeight: 280, overflowY: 'auto',
          }}
        >
          <div style={{
            padding: '6px 8px 4px',
            fontSize: 11, fontWeight: 500, color: T.textFaint,
            letterSpacing: '-0.005em',
          }}>
            Verbundene E-Mails
          </div>
          {accounts.map((a) => {
            const isActive = selected?.email === a.email;
            return (
              <button
                key={a.email}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => { onChange?.(a.email); setOpen(false); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  width: '100%', padding: '8px 10px',
                  background: 'transparent',
                  border: 'none', borderRadius: 6,
                  cursor: 'pointer', textAlign: 'left',
                  fontFamily: 'inherit',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = T.soft)}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: 13, fontWeight: 500, color: T.text,
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>
                    {a.email}
                  </div>
                  {(a.label || a.provider) && (
                    <div style={{ fontSize: 10.5, color: T.textMuted, marginTop: 2 }}>
                      {[a.label, a.provider].filter(Boolean).join(' · ')}
                    </div>
                  )}
                </div>
                {isActive && <Check size={13} strokeWidth={2.2} color={T.accent} />}
              </button>
            );
          })}

          <div style={{ height: 1, background: T.lineFaint, margin: '4px 0' }} />
          <button
            type="button"
            onClick={() => { setCustomMode(true); setOpen(false); onChange?.(''); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              width: '100%', padding: '8px 10px',
              background: 'transparent',
              border: 'none', borderRadius: 6,
              cursor: 'pointer', textAlign: 'left',
              fontFamily: 'inherit',
              fontSize: 12.5, fontWeight: 500, color: T.textMuted,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = T.soft)}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            Andere E-Mail eingeben…
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   Placeholder-Renderer + Sample-Werte
   ============================================================ */
const SAMPLE_VALUES = Object.fromEntries(PLACEHOLDERS.map((p) => [p.key, p.example]));
const renderWithSamples = (tpl) =>
  (tpl || '').replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => SAMPLE_VALUES[k] ?? `{{${k}}}`);

/* ============================================================
   MessageCard — kompakte Karten in der Übersicht.
   Zeigt: Icon, Name, aktueller Betreff (2-zeilig), Auslöser.
   ============================================================ */
function MessageCard({ def, data, active, onClick }) {
  const Icon = def.icon;
  const deSubject = data?.subject?.de || '';
  const isActive = data?.active !== false;
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
        gap: 8,
        padding: 14,
        background: active ? '#EEF2FF' : '#FFFFFF',
        border: `1px solid ${active ? 'rgba(99,102,241,0.35)' : T.line}`,
        borderRadius: 10,
        cursor: 'pointer',
        textAlign: 'left',
        fontFamily: 'inherit',
        transition: 'background 120ms ease, border-color 120ms ease',
        minWidth: 0,
      }}
    >
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        width: '100%', minWidth: 0,
      }}>
        <span style={{
          width: 28, height: 28, borderRadius: 7,
          background: '#FFFFFF',
          border: `1px solid ${T.lineFaint}`,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Icon size={13} color={T.textMuted} strokeWidth={2} />
        </span>
        <div style={{
          flex: 1, minWidth: 0,
          fontSize: 13, fontWeight: 600, color: T.text,
          letterSpacing: '-0.005em',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {def.name}
        </div>
        <span
          title={isActive ? 'Aktiv' : 'Inaktiv'}
          style={{
            width: 7, height: 7, borderRadius: '50%',
            background: isActive ? '#10B981' : '#CBD5E1',
            flexShrink: 0,
          }}
        />
      </div>
      <div style={{
        fontSize: 11.5, color: T.textMuted, lineHeight: 1.45,
        overflow: 'hidden', textOverflow: 'ellipsis',
        display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
        width: '100%',
      }}>
        {deSubject || def.defaultSubject}
      </div>
      <div style={{
        fontSize: 10.5, color: T.textFaint,
        display: 'inline-flex', alignItems: 'center', gap: 5,
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        width: '100%',
      }}>
        <Clock size={10} strokeWidth={2} style={{ flexShrink: 0 }} />
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {def.trigger}
        </span>
      </div>
    </button>
  );
}

/* ============================================================
   MailCanvas — einheitlicher E-Mail-Rahmen für Bearbeiten & Vorschau.
   Zwei Modi im gleichen Frame:
   • edit: styled Input + Textarea sehen aus wie eine Mail
   • preview: gerenderte, read-only Mail mit Beispielwerten
   ============================================================ */
function MailHeader({ fromName, fromEmail, mode }) {
  const avatarInitial = (fromName || 'S').trim().charAt(0).toUpperCase();
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '12px 18px',
      borderBottom: `1px solid ${T.lineFaint}`,
      background: '#FFFFFF',
    }}>
      <div style={{
        width: 32, height: 32, borderRadius: '50%',
        background: T.softer, color: T.textMuted,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 12, fontWeight: 600, flexShrink: 0,
      }}>
        {avatarInitial}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12.5, fontWeight: 600, color: T.text, letterSpacing: '-0.005em' }}>
          {fromName || 'Mein Shop'}{' '}
          <span style={{ fontWeight: 400, color: T.textFaint }}>
            &lt;{fromEmail || 'retoure@deinshop.de'}&gt;
          </span>
        </div>
        <div style={{ fontSize: 11, color: T.textMuted, marginTop: 1 }}>
          An: {mode === 'preview' ? 'Max Mustermann <max@kunde.de>' : (
            <span style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', color: T.accent }}>
              {'{{customer_name}}'}
            </span>
          )} {mode !== 'preview' && (
            <span style={{ color: T.textFaint }}>
              &lt;<span style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', color: T.accent }}>{'{{customer_email}}'}</span>&gt;
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// Zeigt die tatsächlich verwendeten Platzhalter als kompakte Chip-Leiste.
// Gibt dem Author Live-Feedback, welche Variablen gerade in Betreff + Body stecken.
function UsedPlaceholdersBar({ text }) {
  const used = [];
  const seen = new Set();
  const re = /\{\{\s*(\w+)\s*\}\}/g;
  let m;
  while ((m = re.exec(text || ''))) {
    if (!seen.has(m[1])) { seen.add(m[1]); used.push(m[1]); }
  }
  if (used.length === 0) return null;
  return (
    <div style={{
      padding: '10px 18px',
      background: T.soft,
      borderTop: `1px solid ${T.lineFaint}`,
      display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6,
    }}>
      <span style={{
        fontSize: 10.5, fontWeight: 500, color: T.textFaint,
        letterSpacing: '0.02em', textTransform: 'uppercase',
        marginRight: 4,
      }}>
        Platzhalter
      </span>
      {used.map((k) => (
        <span key={k} style={{
          display: 'inline-flex', alignItems: 'center',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: 10.5,
          color: T.accent,
          background: '#EEF2FF',
          border: '1px solid rgba(99,102,241,0.25)',
          padding: '1px 6px',
          borderRadius: 4,
          lineHeight: 1.4,
        }}>
          {`{{${k}}}`}
        </span>
      ))}
    </div>
  );
}

/* ============================================================
   MAIN PAGE
   ============================================================ */
export default function ReturnsEmailTemplates() {
  const qc = useQueryClient();
  const ws = useWorkspace();

  const data = useQuery({
    queryKey: ['rps', ws.data?.id],
    enabled: !!ws.data?.id,
    queryFn: async () => (await api.entities.ReturnsPortalSettings.filter({ workspace_id: ws.data.id }))[0],
  });

  const [state, setState] = useState(buildDefaults);
  const [activeId, setActiveId] = useState('confirmation');
  const [activeLang, setActiveLang] = useState('de');
  const [mode, setMode] = useState('edit'); // 'edit' | 'preview'
  const [device, setDevice] = useState('desktop');
  const [testSending, setTestSending] = useState(false);
  const subjectRef = useRef(null);
  const bodyRef = useRef(null);
  const lastFocusedRef = useRef('body'); // 'subject' | 'body' — wohin der Platzhalter eingefügt wird

  useEffect(() => {
    const local = loadLocal();
    if (local) setState((s) => ({ ...s, ...local }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (data.data?.emailTemplates) setState((s) => ({ ...s, ...data.data.emailTemplates }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.data?.id]);

  const activeDef = TEMPLATE_DEFS.find((t) => t.id === activeId);
  const tData = state.templates?.[activeId] || {};
  const subject = tData.subject?.[activeLang] || '';
  const body = tData.body?.[activeLang] || '';
  const deSubject = tData.subject?.de || activeDef?.defaultSubject || '';
  const deBody = tData.body?.de || activeDef?.defaultBody || '';

  const updateTemplate = (patch) => {
    setState((s) => ({
      ...s,
      templates: {
        ...s.templates,
        [activeId]: { ...(s.templates?.[activeId] || {}), ...patch },
      },
    }));
  };
  const updateField = (field, value) => {
    setState((s) => ({
      ...s,
      templates: {
        ...s.templates,
        [activeId]: {
          ...(s.templates?.[activeId] || {}),
          [field]: {
            ...((s.templates?.[activeId] || {})[field] || {}),
            [activeLang]: value,
          },
        },
      },
    }));
  };

  // Fügt einen Placeholder an der Cursor-Position im zuletzt fokussierten Feld ein.
  // Fällt bei fehlendem Fokus auf „Body am Ende" zurück.
  const insertPlaceholder = (text) => {
    const target = lastFocusedRef.current === 'subject' ? 'subject' : 'body';
    const el = target === 'subject' ? subjectRef.current : bodyRef.current;
    const currentVal = target === 'subject' ? subject : body;
    if (!el) {
      updateField(target, (currentVal || '') + text);
      return;
    }
    const start = el.selectionStart ?? currentVal.length;
    const end = el.selectionEnd ?? currentVal.length;
    const next = currentVal.slice(0, start) + text + currentVal.slice(end);
    updateField(target, next);
    setTimeout(() => {
      try {
        el.focus();
        el.selectionStart = el.selectionEnd = start + text.length;
      } catch {}
    }, 0);
  };

  const sendTest = async () => {
    if (!state.testEmail) { toast.error('Bitte Test-E-Mail eintragen.'); return; }
    setTestSending(true);
    try {
      // Mock: in dev wird keine echte Mail geschickt — wir simulieren.
      await new Promise((r) => setTimeout(r, 900));
      toast.success(`Test-Mail an ${state.testEmail} gesendet (Mock)`);
    } finally {
      setTestSending(false);
    }
  };

  const save = useMutation({
    mutationFn: async () => {
      saveLocalObj(state);
      try {
        window.dispatchEvent(new CustomEvent('returns-portal:settings-updated', {
          detail: { emailTemplates: state },
        }));
      } catch {}
      let wid = ws.data?.id;
      if (!wid) return { local: true };
      try {
        const payload = { emailTemplates: state };
        if (data.data) await api.entities.ReturnsPortalSettings.update(data.data.id, payload);
        else await api.entities.ReturnsPortalSettings.create({ ...payload, workspace_id: wid });
        return { local: true, remote: true };
      } catch {
        return { local: true, remote: false };
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['rps', ws.data?.id] });
      baselineRef.current = JSON.stringify(state);
      toast.success('Einstellungen gespeichert');
    },
    onError: (err) => toast.error(err?.message || 'Speichern fehlgeschlagen'),
  });

  const baselineRef = useRef(null);
  if (baselineRef.current === null) baselineRef.current = JSON.stringify(state);
  const hasChanges = JSON.stringify(state) !== baselineRef.current;

  const translationsHint = {};
  Object.values(state.templates || {}).forEach((t) => {
    Object.keys(t.subject || {}).forEach((l) => { if (l !== 'de' && (t.subject[l] || '').trim()) translationsHint[l] = true; });
  });

  return (
    <SettingsPageShell
      eyebrow="Einstellungen · Kommunikation"
      title="Automatische E-Mails"
      description="Sechs Nachrichten, die dein Shop automatisch verschickt — bei jedem Schritt im Retouren-Ablauf."
      onSave={() => save.mutate()}
      isSaving={save.isPending}
      hasChanges={hasChanges}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>

        {/* Absender */}
        <SettingsSection
          title="Absender"
          description="Name und Adresse, unter denen alle Retouren-E-Mails beim Kunden ankommen."
        >
          <SettingsIsland padding={18}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 14,
              marginBottom: 12,
            }}>
              <div>
                <FieldLabel hint="erscheint im Posteingang als Absender">Absender-Name</FieldLabel>
                <TextInput
                  value={state.fromName || ''}
                  onChange={(v) => setState({ ...state, fromName: v })}
                  placeholder="z. B. Mein Shop"
                />
              </div>
              <div>
                <FieldLabel hint="muss bei deinem E-Mail-Provider verifiziert sein">Absender-E-Mail</FieldLabel>
                <FromEmailPicker
                  value={state.fromEmail || ''}
                  onChange={(v) => setState({ ...state, fromEmail: v })}
                  placeholder="retoure@deinshop.de"
                />
              </div>
            </div>

            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '10px 12px',
              background: T.soft,
              border: `1px solid ${T.lineFaint}`,
              borderRadius: 8,
              fontSize: 11.5, color: T.textMuted, lineHeight: 1.5,
            }}>
              <Info size={12} color={T.textFaint} strokeWidth={2} style={{ flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                Versand läuft über deinen verbundenen E-Mail-Dienst. Konfiguriere API-Keys und Domain-Verifikation in den{' '}
                <Link to={createPageUrl('Integrations')} style={{ color: T.accent, fontWeight: 500, textDecoration: 'none' }}>
                  Integrationen
                </Link>.
              </div>
            </div>
          </SettingsIsland>
        </SettingsSection>

        {/* Nachrichten-Grid */}
        <SettingsSection
          title="Nachrichten im Retouren-Ablauf"
          description="Klick eine Mail an, um Betreff und Text anzupassen."
        >
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 10,
          }}>
            {TEMPLATE_DEFS.map((t) => (
              <MessageCard
                key={t.id}
                def={t}
                data={state.templates?.[t.id]}
                active={activeId === t.id}
                onClick={() => setActiveId(t.id)}
              />
            ))}
          </div>
        </SettingsSection>

        {/* Editor + Preview */}
        {activeDef && (
          <SettingsSection
            title={
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                {activeDef.name}
                <Badge tone={tData.active !== false ? 'green' : 'neutral'}>
                  {tData.active !== false ? 'Aktiv' : 'Aus'}
                </Badge>
              </span>
            }
            description={activeDef.trigger}
            action={
              <ToggleCheck
                checked={tData.active !== false}
                onChange={(v) => updateTemplate({ active: v })}
              />
            }
          >
            <SettingsIsland padding={16}>
              {/* Top bar: Sprache + Modus-Toggle + (optional Device) + Platzhalter */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 10,
                flexWrap: 'wrap',
                marginBottom: 12,
              }}>
                <FlagLanguageTabs
                  value={activeLang}
                  onChange={setActiveLang}
                  translations={translationsHint}
                  size="sm"
                />
                <div style={{ flex: 1 }} />

                {/* Modus-Toggle: Bearbeiten ↔ Vorschau */}
                <div style={{
                  display: 'inline-flex',
                  padding: 2,
                  background: T.soft,
                  border: `1px solid ${T.line}`,
                  borderRadius: 7,
                  gap: 1,
                }}>
                  {[
                    { k: 'edit',    label: 'Bearbeiten', icon: Pencil },
                    { k: 'preview', label: 'Vorschau',   icon: Eye },
                  ].map((m) => (
                    <button
                      key={m.k}
                      type="button"
                      onClick={() => setMode(m.k)}
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 5,
                        height: 24, padding: '0 10px',
                        background: mode === m.k ? '#FFFFFF' : 'transparent',
                        color: mode === m.k ? T.text : T.textMuted,
                        border: 'none', borderRadius: 5,
                        fontSize: 11, fontWeight: mode === m.k ? 600 : 500,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        boxShadow: mode === m.k ? '0 1px 2px rgba(15,23,42,0.06)' : 'none',
                        transition: 'background 120ms, color 120ms',
                      }}
                    >
                      <m.icon size={11} strokeWidth={2} />
                      {m.label}
                    </button>
                  ))}
                </div>

                {/* Device-Toggle nur im Vorschau-Modus sichtbar */}
                {mode === 'preview' && (
                  <div style={{
                    display: 'inline-flex',
                    padding: 2,
                    background: T.soft,
                    border: `1px solid ${T.line}`,
                    borderRadius: 7,
                    gap: 1,
                  }}>
                    {[
                      { k: 'desktop', label: 'Desktop', icon: Monitor },
                      { k: 'mobile',  label: 'Mobile',  icon: Smartphone },
                    ].map((m) => (
                      <button
                        key={m.k}
                        type="button"
                        onClick={() => setDevice(m.k)}
                        title={m.label}
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: 4,
                          width: 26, height: 24,
                          justifyContent: 'center',
                          background: device === m.k ? '#FFFFFF' : 'transparent',
                          color: device === m.k ? T.text : T.textMuted,
                          border: 'none', borderRadius: 5,
                          cursor: 'pointer',
                        }}
                      >
                        <m.icon size={12} strokeWidth={2} />
                      </button>
                    ))}
                  </div>
                )}

                {mode === 'edit' && <PlaceholderPicker onInsert={insertPlaceholder} />}
              </div>

              {/* Unified Mail-Canvas — ein Rahmen, zwei Modi */}
              <div style={{
                background: mode === 'preview' ? T.soft : '#FFFFFF',
                padding: mode === 'preview' ? 22 : 0,
                borderRadius: 10,
                display: 'flex', justifyContent: 'center',
                transition: 'background 160ms, padding 160ms',
              }}>
                <div style={{
                  width: '100%',
                  maxWidth: mode === 'preview' ? (device === 'mobile' ? 360 : 560) : 'none',
                  background: '#FFFFFF',
                  border: `1px solid ${mode === 'preview' ? T.lineFaint : T.line}`,
                  borderRadius: 10,
                  overflow: 'hidden',
                  boxShadow: mode === 'preview'
                    ? '0 4px 12px rgba(15,23,42,0.06)'
                    : '0 1px 2px rgba(15,23,42,0.03)',
                  transition: 'max-width 200ms, border-color 160ms, box-shadow 160ms',
                }}>
                  <MailHeader
                    fromName={state.fromName}
                    fromEmail={state.fromEmail}
                    mode={mode}
                  />

                  {mode === 'edit' ? (
                    <>
                      {/* Subject-Zeile: groß, email-artig */}
                      <div style={{
                        padding: '14px 18px 6px',
                        borderBottom: `1px solid ${T.lineFaint}`,
                      }}>
                        <div style={{
                          fontSize: 10, color: T.textFaint, marginBottom: 4,
                          letterSpacing: '0.04em', textTransform: 'uppercase',
                          fontWeight: 500,
                        }}>
                          Betreff
                          {activeLang !== 'de' && !subject && (
                            <span style={{ marginLeft: 8, textTransform: 'none', letterSpacing: 0, color: T.textFaint }}>
                              · DE: {deSubject}
                            </span>
                          )}
                        </div>
                        <input
                          ref={subjectRef}
                          value={subject}
                          onChange={(e) => updateField('subject', e.target.value)}
                          onFocus={() => { lastFocusedRef.current = 'subject'; }}
                          placeholder={activeLang === 'de' ? activeDef.defaultSubject : deSubject}
                          style={{
                            width: '100%',
                            padding: '4px 0 10px',
                            fontSize: 15, fontWeight: 600, color: T.text,
                            letterSpacing: '-0.005em',
                            background: 'transparent',
                            border: 'none', outline: 'none',
                            fontFamily: 'inherit',
                          }}
                        />
                      </div>

                      {/* Body: wie Mail-Body, aber editierbar */}
                      <div style={{ padding: '14px 18px 18px' }}>
                        <textarea
                          ref={bodyRef}
                          value={body}
                          onChange={(e) => updateField('body', e.target.value)}
                          onFocus={() => { lastFocusedRef.current = 'body'; }}
                          placeholder={activeLang === 'de' ? activeDef.defaultBody : deBody}
                          rows={12}
                          style={{
                            width: '100%',
                            padding: 0,
                            fontSize: 13.5, color: T.textBody, lineHeight: 1.65,
                            background: 'transparent',
                            border: 'none', outline: 'none',
                            fontFamily: 'inherit',
                            resize: 'vertical',
                            minHeight: 220,
                          }}
                        />
                        {activeLang !== 'de' && !body && (
                          <div style={{ marginTop: 8, fontSize: 11, color: T.textFaint }}>
                            Leer → fällt auf den deutschen Text zurück.
                          </div>
                        )}
                      </div>

                      {/* Footer: verwendete Platzhalter als Zusammenfassung */}
                      <UsedPlaceholdersBar text={`${subject}\n${body}`} />
                    </>
                  ) : (
                    <>
                      {/* Subject rendered */}
                      <div style={{
                        padding: '14px 18px',
                        borderBottom: `1px solid ${T.lineFaint}`,
                      }}>
                        <div style={{
                          fontSize: 15, fontWeight: 600, color: T.text,
                          letterSpacing: '-0.005em', lineHeight: 1.4,
                        }}>
                          {renderWithSamples(subject || deSubject) || '—'}
                        </div>
                      </div>

                      {/* Body rendered */}
                      <div style={{
                        padding: 18,
                        fontSize: 13.5, color: T.textBody, lineHeight: 1.65,
                        whiteSpace: 'pre-wrap',
                        minHeight: 220,
                      }}>
                        {renderWithSamples(body || deBody) || 'Noch kein Text.'}
                      </div>

                      {/* Preview-Fußleiste: „So sieht's der Kunde" */}
                      <div style={{
                        padding: '10px 18px',
                        background: T.soft,
                        borderTop: `1px solid ${T.lineFaint}`,
                        display: 'flex', alignItems: 'center', gap: 6,
                        fontSize: 10.5, color: T.textFaint,
                      }}>
                        <span style={{
                          width: 6, height: 6, borderRadius: '50%', background: '#10B981',
                        }} />
                        Vorschau mit Beispielwerten · So sieht's der Kunde
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Test-Mail-Leiste */}
              <div style={{
                marginTop: 14,
                padding: '10px 12px',
                background: T.soft,
                border: `1px solid ${T.lineFaint}`,
                borderRadius: 8,
                display: 'flex', alignItems: 'center', gap: 8,
                flexWrap: 'wrap',
              }}>
                <Send size={13} color={T.textMuted} strokeWidth={2} />
                <span style={{ fontSize: 12, color: T.textMuted, marginRight: 4 }}>
                  Test senden an
                </span>
                <input
                  type="email"
                  value={state.testEmail || ''}
                  onChange={(e) => setState({ ...state, testEmail: e.target.value })}
                  placeholder="du@beispiel.de"
                  style={{
                    flex: 1, minWidth: 160,
                    height: 28,
                    padding: '0 10px',
                    border: `1px solid ${T.line}`,
                    borderRadius: 6,
                    background: '#FFFFFF',
                    fontSize: 12.5, color: T.text, outline: 'none',
                    fontFamily: 'inherit',
                  }}
                />
                <button
                  type="button"
                  onClick={sendTest}
                  disabled={testSending || !state.testEmail}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                    height: 28, padding: '0 12px',
                    background: state.testEmail ? T.accent : T.soft,
                    color: state.testEmail ? '#FFFFFF' : T.textFaint,
                    border: state.testEmail ? 'none' : `1px solid ${T.line}`,
                    borderRadius: 6,
                    fontSize: 12, fontWeight: 500,
                    cursor: state.testEmail ? 'pointer' : 'not-allowed',
                    fontFamily: 'inherit',
                  }}
                >
                  {testSending ? 'Sende …' : 'Test-Mail'}
                </button>
              </div>
            </SettingsIsland>
          </SettingsSection>
        )}
      </div>
    </SettingsPageShell>
  );
}
