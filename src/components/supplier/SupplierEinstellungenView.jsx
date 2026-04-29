import React, { useState, useMemo, useRef } from 'react';
import {
  Truck, Plus, Search, MessageCircle, Mail, ChevronRight,
  X, Trash2, ShieldCheck, RefreshCw,
  Send, Image as ImageIcon, EyeOff,
  Receipt, Inbox, BadgeCheck,
} from 'lucide-react';
import { supplierContactsStore, useSupplierContacts } from './supplierContactsStore';
import { supplierAccountStore, useSupplierAccount } from './supplierAccountStore';

// Lieferanten-Einstellungen — alles, was zum Lieferanten-Stamm gehört.
// Bewusst NICHT hier: Reminder, SLAs, Auto-Aktionen, Quiet-Hours.
// Das alles ist Flow- bzw. Auto-Pilot-Sache und lebt dort.
//
// Drei Bereiche:
//   1. WhatsApp Business — Account-Level Connection (eine Nummer, viele Lieferanten)
//   2. Lieferanten — die Kontakte, die im Posteingang als Forward-Ziel auftauchen
//   3. Forward-Standards — was beim Weiterleiten standardmäßig mitgesendet wird

const LANGUAGES = [
  { code: 'de', label: 'Deutsch' },
  { code: 'en', label: 'English' },
  { code: 'zh', label: '中文' },
  { code: 'fr', label: 'Français' },
  { code: 'es', label: 'Español' },
];

const PRODUCT_CATALOG = [
  { id: 'p-1', sku: 'KLR-001', name: 'klair Filter Duschkopf' },
  { id: 'p-2', sku: 'KLR-002', name: 'klair Filter-Cartridge' },
  { id: 'p-3', sku: 'NRD-101', name: 'NordFlex Yoga-Matte Premium' },
  { id: 'p-4', sku: 'NRD-102', name: 'NordFlex Pulse-Roller' },
  { id: 'p-5', sku: 'AIR-201', name: 'Airwell Luftbefeuchter Pro' },
  { id: 'p-6', sku: 'AIR-202', name: 'Airwell Filter-Set 3er' },
];

const QUALITY_LABEL = { high: 'Hoch', medium: 'Mittel', low: 'Niedrig', unknown: 'Unbekannt' };
const QUALITY_COLOR = {
  high:    { dot: '#16A34A', bg: '#F0FDF4', text: '#15803D' },
  medium:  { dot: '#D97706', bg: '#FFFBEB', text: '#B45309' },
  low:     { dot: '#DC2626', bg: '#FEF2F2', text: '#B91C1C' },
  unknown: { dot: '#94A3B8', bg: '#F8FAFC', text: '#475569' },
};

/* ── Atoms ──────────────────────────────────────────────────────────────── */

function GhostButton({ children, onClick, danger }) {
  const [hov, setHov] = useState(false);
  return (
    <button type="button" onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        height: 28, padding: '0 10px',
        border: '1px solid ' + (danger ? (hov ? '#FCA5A5' : '#E2E8F0') : (hov ? '#CBD5E1' : '#E2E8F0')),
        borderRadius: 6,
        background: hov ? (danger ? '#FEF2F2' : '#F8FAFC') : '#FFFFFF',
        color: danger ? '#DC2626' : '#475569',
        fontSize: 11.5, fontWeight: 500,
        cursor: 'pointer', fontFamily: 'inherit',
        display: 'inline-flex', alignItems: 'center', gap: 5,
        transition: 'background 120ms, border-color 120ms, color 120ms',
      }}>{children}</button>
  );
}

function PrimaryButton({ children, onClick, disabled }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      style={{
        height: 30, padding: '0 14px', borderRadius: 6, border: 'none',
        background: disabled ? '#CBD5E1' : '#0F172A',
        color: '#FFFFFF', fontSize: 12, fontWeight: 500,
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontFamily: 'inherit',
        display: 'inline-flex', alignItems: 'center', gap: 5,
        transition: 'background 120ms',
      }}>{children}</button>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      style={{
        width: 34, height: 20, borderRadius: 10, border: 'none', cursor: 'pointer',
        background: checked ? '#0F172A' : '#CBD5E1',
        position: 'relative', flexShrink: 0,
        transition: 'background 150ms',
      }}>
      <span style={{
        position: 'absolute', top: 2, left: checked ? 16 : 2,
        width: 16, height: 16, borderRadius: '50%', background: '#FFFFFF',
        boxShadow: '0 1px 2px rgba(0,0,0,0.15)', transition: 'left 150ms',
      }} />
    </button>
  );
}

function SegmentedControl({ value, onChange, options }) {
  return (
    <div style={{
      display: 'inline-flex', padding: 2, borderRadius: 7,
      background: '#F1F5F9', border: '1px solid rgba(226,232,240,0.8)',
    }}>
      {options.map(opt => {
        const active = opt.value === value;
        return (
          <button key={opt.value} type="button" onClick={() => onChange(opt.value)}
            style={{
              height: 24, padding: '0 10px', border: 'none', cursor: 'pointer',
              borderRadius: 5, fontFamily: 'inherit',
              fontSize: 11.5, fontWeight: active ? 600 : 500,
              color: active ? '#0F172A' : '#64748B',
              background: active ? '#FFFFFF' : 'transparent',
              boxShadow: active ? '0 1px 2px rgba(15,23,42,0.08)' : 'none',
              transition: 'all 120ms',
            }}>{opt.label}</button>
        );
      })}
    </div>
  );
}

function FieldLabel({ children }) {
  return (
    <div style={{
      fontSize: 10, fontWeight: 600, color: '#64748B',
      textTransform: 'uppercase', letterSpacing: '0.05em',
      marginBottom: 6,
    }}>{children}</div>
  );
}

function TextInput({ value, onChange, placeholder, type = 'text' }) {
  return (
    <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        width: '100%', height: 32, padding: '0 10px', boxSizing: 'border-box',
        border: '1px solid #E2E8F0', borderRadius: 6, background: '#FFFFFF',
        fontSize: 12.5, color: '#0F172A', outline: 'none', fontFamily: 'inherit',
        transition: 'border-color 120ms',
      }}
      onFocus={(e) => { e.currentTarget.style.borderColor = '#94A3B8'; }}
      onBlur={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; }}
    />
  );
}

function SectionHeader({ icon: Icon, title, description, action, anchorId }) {
  return (
    <div id={anchorId} style={{
      display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
      gap: 16, marginBottom: 14, scrollMarginTop: 24,
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, minWidth: 0, flex: 1 }}>
        {Icon && (
          <span style={{
            width: 28, height: 28, borderRadius: 8, flexShrink: 0,
            background: '#F1F5F9', color: '#475569',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            marginTop: 2,
          }}>
            <Icon size={14} strokeWidth={2} />
          </span>
        )}
        <div style={{ minWidth: 0 }}>
          <h2 style={{
            fontSize: 14, fontWeight: 600, color: '#0F172A',
            margin: 0, letterSpacing: '-0.01em', lineHeight: 1.3,
          }}>{title}</h2>
          {description && (
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 3, lineHeight: 1.5 }}>{description}</div>
          )}
        </div>
      </div>
      {action && <div style={{ flexShrink: 0 }}>{action}</div>}
    </div>
  );
}

/* ── WhatsApp Connection Hero ───────────────────────────────────────────── */

function WhatsAppCard({ wa, contacts, onSync }) {
  const q = QUALITY_COLOR[wa.quality] || QUALITY_COLOR.unknown;
  const waContacts = contacts.filter(c => c.defaultChannel === 'whatsapp' && c.active !== false).length;
  const minutesAgo = Math.max(1, Math.round((Date.now() - (wa.lastSyncedAt || 0)) / 60000));
  const tierLabel = wa.tier >= 100000 ? 'Unlimited' : `${(wa.tier / 1000).toFixed(0)}k / 24h`;

  return (
    <div style={{
      position: 'relative', overflow: 'hidden',
      background: 'linear-gradient(135deg, #FFFFFF 0%, #F0FDF4 100%)',
      border: '1px solid rgba(22,163,74,0.18)',
      borderRadius: 14,
      padding: 18,
      marginBottom: 28,
      boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 8px 24px rgba(22,163,74,0.06)',
    }}>
      {/* Decorative WhatsApp glyph */}
      <div style={{
        position: 'absolute', top: -40, right: -40,
        width: 200, height: 200, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(37,211,102,0.08) 0%, rgba(37,211,102,0) 70%)',
        pointerEvents: 'none',
      }} />

      {/* Top row: logo + name + status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, position: 'relative' }}>
        <span style={{
          width: 44, height: 44, borderRadius: 12, flexShrink: 0,
          background: '#FFFFFF', border: '1px solid rgba(22,163,74,0.15)',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 1px 2px rgba(15,23,42,0.04)',
          overflow: 'hidden',
        }}>
          <img src="/logos/channels/whatsapp.webp" alt="WhatsApp"
            style={{ width: 26, height: 26, objectFit: 'contain' }} />
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.01em' }}>
              WhatsApp Business
            </span>
            {wa.connected && (
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                fontSize: 10.5, fontWeight: 600, color: '#15803D',
                padding: '2px 7px', borderRadius: 999,
                background: '#DCFCE7', border: '1px solid rgba(22,163,74,0.2)',
              }}>
                <span className="sh-pulse-live" style={{
                  width: 5, height: 5, borderRadius: '50%', background: '#16A34A',
                }} />
                Live
              </span>
            )}
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 3,
              fontSize: 10.5, fontWeight: 500, color: '#475569',
              padding: '2px 7px', borderRadius: 999,
              background: '#FFFFFF', border: '1px solid rgba(226,232,240,0.8)',
            }}>
              <BadgeCheck size={10} strokeWidth={2} color="#0EA5E9" />
              Verifiziert
            </span>
          </div>
          <div style={{ fontSize: 12, color: '#475569', marginTop: 3 }}>
            {wa.verifiedName} · <span style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', color: '#64748B' }}>{wa.phoneNumber}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
          <GhostButton onClick={onSync}>
            <RefreshCw size={11} strokeWidth={2} /> Sync
          </GhostButton>
          <GhostButton>Verwalten <ChevronRight size={11} /></GhostButton>
        </div>
      </div>

      {/* Stats grid */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10,
        marginTop: 16, position: 'relative',
      }}>
        <Stat
          label="Quality-Rating"
          value={QUALITY_LABEL[wa.quality]}
          dot={q.dot}
        />
        <Stat
          label="Messaging-Tier"
          value={tierLabel}
        />
        <Stat
          label="Templates"
          value={`${wa.approvedTemplates} aktiv`}
          sub={wa.pendingTemplates ? `${wa.pendingTemplates} in Prüfung` : null}
        />
        <Stat
          label="Aktive Empfänger"
          value={`${waContacts} Lieferant${waContacts === 1 ? '' : 'en'}`}
        />
      </div>

      {/* Footer hint */}
      <div style={{
        marginTop: 14, paddingTop: 12, position: 'relative',
        borderTop: '1px dashed rgba(22,163,74,0.18)',
        fontSize: 11.5, color: '#475569',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: 10, flexWrap: 'wrap',
      }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Inbox size={12} strokeWidth={1.8} color="#64748B" />
          Nachrichten landen direkt im Posteingang.
        </span>
        <span style={{ color: '#94A3B8', fontSize: 11 }}>
          Letzter Sync vor {minutesAgo} Min.
        </span>
      </div>
    </div>
  );
}

function Stat({ label, value, sub, dot }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(2px)',
      border: '1px solid rgba(226,232,240,0.7)',
      borderRadius: 10, padding: '10px 12px',
    }}>
      <div style={{ fontSize: 10, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
        {dot && <span style={{ width: 7, height: 7, borderRadius: '50%', background: dot, flexShrink: 0 }} />}
        <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.01em' }}>{value}</span>
      </div>
      {sub && <div style={{ fontSize: 10.5, color: '#94A3B8', marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

/* ── Stats-Bar ──────────────────────────────────────────────────────────── */

function StatsBar({ contacts, wa }) {
  const total = contacts.length;
  const active = contacts.filter(c => c.active !== false).length;
  const paused = total - active;
  const wAct = contacts.filter(c => c.defaultChannel === 'whatsapp' && c.active !== false).length;
  const mAct = contacts.filter(c => c.defaultChannel === 'mail' && c.active !== false).length;

  const items = [
    { label: 'Lieferanten', value: total },
    { label: 'Aktiv', value: active, accent: '#16A34A' },
    ...(paused > 0 ? [{ label: 'Pausiert', value: paused, accent: '#94A3B8' }] : []),
    { label: 'WhatsApp', value: wAct },
    { label: 'E-Mail', value: mAct },
    { label: 'Templates', value: wa.approvedTemplates },
  ];

  return (
    <div style={{
      display: 'flex', gap: 0, marginBottom: 22,
      background: '#FFFFFF', border: '1px solid rgba(226,232,240,0.7)',
      borderRadius: 10, overflow: 'hidden',
      boxShadow: '0 0 0 1px rgba(226,232,240,0.3)',
    }}>
      {items.map((it, idx) => (
        <div key={it.label} style={{
          flex: 1, padding: '11px 14px',
          borderRight: idx < items.length - 1 ? '1px solid rgba(226,232,240,0.6)' : 'none',
        }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {it.label}
          </div>
          <div style={{
            fontSize: 18, fontWeight: 600, color: it.accent || '#0F172A',
            letterSpacing: '-0.02em', marginTop: 2, lineHeight: 1.1,
            fontVariantNumeric: 'tabular-nums',
          }}>
            {it.value}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Lieferanten-Liste ──────────────────────────────────────────────────── */

function ContactRow({ c, onClick }) {
  const [hov, setHov] = useState(false);
  const ChannelIcon = c.defaultChannel === 'whatsapp' ? MessageCircle : Mail;
  const contact = c.defaultChannel === 'whatsapp' ? c.phone : c.email;
  const productCount = c.productIds?.length || 0;
  const channelTint = c.defaultChannel === 'whatsapp' ? '#16A34A' : '#0EA5E9';

  return (
    <button type="button" onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '12px 16px', width: '100%',
        background: hov ? '#FAFBFD' : 'transparent',
        border: 'none', borderBottom: '1px solid rgba(226,232,240,0.5)',
        cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
        transition: 'background 150ms ease',
      }}>
      <span style={{
        width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
        background: c.active === false ? '#F1F5F9' : '#EEF2FF',
        color: c.active === false ? '#94A3B8' : '#4F46E5',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 12.5, fontWeight: 600,
      }}>
        {c.name?.charAt(0) || '?'}
      </span>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{
            fontSize: 13, fontWeight: 500,
            color: c.active === false ? '#94A3B8' : '#0F172A',
          }}>{c.name || 'Unbenannt'}</span>
          {c.region && (
            <span style={{
              fontSize: 10, fontWeight: 500, color: '#94A3B8',
              padding: '1px 6px', borderRadius: 3, background: '#F8FAFC',
              border: '1px solid rgba(226,232,240,0.7)',
            }}>{c.region}</span>
          )}
          {c.active === false && (
            <span style={{
              fontSize: 10, fontWeight: 500, color: '#64748B',
              padding: '1px 6px', borderRadius: 3, background: '#F1F5F9',
            }}>Pausiert</span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#64748B', marginTop: 3 }}>
          <ChannelIcon size={10} strokeWidth={1.8} color={channelTint} />
          <span style={{ color: '#475569' }}>{contact || '—'}</span>
          <span style={{ color: '#CBD5E1' }}>·</span>
          <span>{c.language?.toUpperCase() || 'DE'}</span>
          <span style={{ color: '#CBD5E1' }}>·</span>
          <span>{productCount === 0 ? 'Alle Produkte' : `${productCount} ${productCount === 1 ? 'Produkt' : 'Produkte'}`}</span>
        </div>
      </div>

      <ChevronRight size={14} color="#CBD5E1" strokeWidth={1.8} style={{ flexShrink: 0 }} />
    </button>
  );
}

/* ── Edit-Drawer ────────────────────────────────────────────────────────── */

function EditDrawer({ contact, onClose }) {
  const isNew = !contact?.id;
  const [draft, setDraft] = useState(() => ({
    id: contact?.id,
    name: contact?.name || '',
    defaultChannel: contact?.defaultChannel || 'whatsapp',
    phone: contact?.phone || '',
    email: contact?.email || '',
    language: contact?.language || 'de',
    region: contact?.region || '',
    productIds: contact?.productIds || [],
    active: contact?.active !== false,
    notes: contact?.notes || '',
  }));
  const [confirmDelete, setConfirmDelete] = useState(false);

  const set = (patch) => setDraft(prev => ({ ...prev, ...patch }));
  const toggleProduct = (id) => {
    set({
      productIds: draft.productIds.includes(id)
        ? draft.productIds.filter(p => p !== id)
        : [...draft.productIds, id],
    });
  };

  const canSave = draft.name.trim().length > 0
    && (draft.defaultChannel === 'whatsapp' ? draft.phone.trim() : draft.email.trim()).length > 0;

  const handleSave = () => {
    if (!canSave) return;
    if (isNew) supplierContactsStore.add(draft);
    else supplierContactsStore.update(draft.id, draft);
    onClose();
  };

  const handleDelete = () => {
    supplierContactsStore.remove(draft.id);
    onClose();
  };

  return (
    <>
      <div onClick={onClose} className="sh-fade-in"
        style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', zIndex: 90 }} />
      <div role="dialog" aria-modal="true" className="sh-slide-in-right"
        style={{
          position: 'fixed', top: 0, right: 0, bottom: 0,
          width: 'min(94vw, 480px)',
          background: '#FFFFFF',
          boxShadow: '-12px 0 40px rgba(15,23,42,0.18)',
          zIndex: 91, display: 'flex', flexDirection: 'column',
          fontFamily: 'inherit',
        }}>
        <div style={{
          height: 52, flexShrink: 0, padding: '0 16px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '1px solid rgba(226,232,240,0.7)',
        }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>
            {isNew ? 'Neuer Lieferant' : 'Lieferant bearbeiten'}
          </div>
          <button onClick={onClose} aria-label="Schließen" style={{
            width: 28, height: 28, border: 'none', background: 'transparent',
            borderRadius: 6, cursor: 'pointer', color: '#64748B',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <X size={15} strokeWidth={1.8} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '18px 18px 24px' }}>
          <div style={{ marginBottom: 16 }}>
            <FieldLabel>Name</FieldLabel>
            <TextInput value={draft.name} onChange={(v) => set({ name: v })}
              placeholder="z. B. EU-Warehouse · Mike" />
          </div>

          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '12px 14px', marginBottom: 16,
            background: '#F8FAFC', border: '1px solid rgba(226,232,240,0.7)',
            borderRadius: 8,
          }}>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 500, color: '#0F172A' }}>Aktiv</div>
              <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
                Pausierte Lieferanten erscheinen nicht in der Posteingang-Auswahl.
              </div>
            </div>
            <Toggle checked={draft.active} onChange={(v) => set({ active: v })} />
          </div>

          <div style={{ marginBottom: 16 }}>
            <FieldLabel>Kanal</FieldLabel>
            <SegmentedControl
              value={draft.defaultChannel}
              onChange={(v) => set({ defaultChannel: v })}
              options={[
                { value: 'whatsapp', label: 'WhatsApp' },
                { value: 'mail', label: 'E-Mail' },
              ]}
            />
          </div>

          {draft.defaultChannel === 'whatsapp' ? (
            <div style={{ marginBottom: 16 }}>
              <FieldLabel>Telefonnummer</FieldLabel>
              <TextInput value={draft.phone} onChange={(v) => set({ phone: v })}
                placeholder="+49 151 23 45 67" />
            </div>
          ) : (
            <div style={{ marginBottom: 16 }}>
              <FieldLabel>E-Mail</FieldLabel>
              <TextInput type="email" value={draft.email} onChange={(v) => set({ email: v })}
                placeholder="kontakt@lieferant.de" />
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <FieldLabel>Sprache der Nachrichten</FieldLabel>
            <select value={draft.language} onChange={(e) => set({ language: e.target.value })}
              style={{
                width: '100%', height: 32, padding: '0 10px',
                border: '1px solid #E2E8F0', borderRadius: 6,
                background: '#FFFFFF', color: '#0F172A',
                fontSize: 12.5, fontFamily: 'inherit', outline: 'none',
                appearance: 'none',
                backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%2394A3B8' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E\")",
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 10px center',
                paddingRight: 28,
              }}>
              {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 6, lineHeight: 1.45 }}>
              In dieser Sprache wird die Forward-Nachricht im Posteingang automatisch vorformuliert.
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <FieldLabel>Region (optional)</FieldLabel>
            <TextInput value={draft.region} onChange={(v) => set({ region: v })}
              placeholder="z. B. EU, Asia, DACH" />
          </div>

          <div style={{ marginBottom: 16 }}>
            <FieldLabel>Zuständig für Produkte</FieldLabel>
            <div style={{
              border: '1px solid #E2E8F0', borderRadius: 8,
              maxHeight: 180, overflowY: 'auto',
            }}>
              {PRODUCT_CATALOG.map((p, idx) => {
                const checked = draft.productIds.includes(p.id);
                return (
                  <label key={p.id}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '8px 12px', cursor: 'pointer',
                      borderBottom: idx < PRODUCT_CATALOG.length - 1 ? '1px solid rgba(226,232,240,0.5)' : 'none',
                      background: checked ? '#F8FAFC' : 'transparent',
                      transition: 'background 120ms',
                    }}>
                    <input type="checkbox" checked={checked} onChange={() => toggleProduct(p.id)}
                      style={{ flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, color: '#0F172A', fontWeight: 500 }}>{p.name}</div>
                      <div style={{ fontSize: 10.5, color: '#94A3B8', marginTop: 1, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{p.sku}</div>
                    </div>
                  </label>
                );
              })}
            </div>
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 6, lineHeight: 1.45 }}>
              Wird im Posteingang genutzt, um beim Weiterleiten den passenden Lieferanten vorauszuwählen. Leer = passt für alle Produkte.
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <FieldLabel>Interne Notizen (optional)</FieldLabel>
            <textarea value={draft.notes} onChange={(e) => set({ notes: e.target.value })}
              placeholder="Ansprechpartner, Eigenheiten, Briefing-Hinweise …"
              style={{
                width: '100%', minHeight: 64, padding: '8px 10px',
                border: '1px solid #E2E8F0', borderRadius: 6, background: '#FFFFFF',
                fontSize: 12.5, color: '#0F172A', outline: 'none', fontFamily: 'inherit',
                resize: 'vertical', boxSizing: 'border-box', lineHeight: 1.5,
              }} />
          </div>

          {!isNew && (
            <div style={{
              marginTop: 24, padding: '12px 14px',
              border: '1px solid rgba(252,165,165,0.5)', borderRadius: 8,
              background: '#FEF2F2',
            }}>
              {!confirmDelete ? (
                <button type="button" onClick={() => setConfirmDelete(true)}
                  style={{
                    border: 'none', background: 'transparent', padding: 0,
                    color: '#DC2626', fontSize: 12, fontWeight: 500,
                    cursor: 'pointer', fontFamily: 'inherit',
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                  }}>
                  <Trash2 size={12} strokeWidth={1.8} /> Lieferant löschen
                </button>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <span style={{ fontSize: 12, color: '#7F1D1D' }}>Wirklich löschen?</span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <GhostButton onClick={() => setConfirmDelete(false)}>Abbrechen</GhostButton>
                    <GhostButton onClick={handleDelete} danger>Löschen</GhostButton>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div style={{
          padding: '12px 16px', flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
          borderTop: '1px solid rgba(226,232,240,0.7)', background: '#FAFBFC',
          gap: 8,
        }}>
          <GhostButton onClick={onClose}>Abbrechen</GhostButton>
          <PrimaryButton onClick={handleSave} disabled={!canSave}>
            {isNew ? 'Anlegen' : 'Speichern'}
          </PrimaryButton>
        </div>
      </div>
    </>
  );
}

/* ── Forward-Standards-Section ──────────────────────────────────────────── */

function ForwardDefaultsRow({ icon: Icon, title, description, checked, onChange, last }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '14px 16px',
      borderBottom: last ? 'none' : '1px solid rgba(226,232,240,0.5)',
    }}>
      <span style={{
        width: 28, height: 28, borderRadius: 7, flexShrink: 0,
        background: checked ? '#EEF2FF' : '#F1F5F9',
        color: checked ? '#4F46E5' : '#64748B',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background 150ms, color 150ms',
      }}>
        <Icon size={13} strokeWidth={1.9} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12.5, fontWeight: 500, color: '#0F172A' }}>{title}</div>
        {description && (
          <div style={{ fontSize: 11, color: '#64748B', marginTop: 2, lineHeight: 1.5 }}>{description}</div>
        )}
      </div>
      <Toggle checked={checked} onChange={onChange} />
    </div>
  );
}

/* ── Anker-Sidebar ──────────────────────────────────────────────────────── */

function AnchorNav({ items, activeId }) {
  return (
    <div style={{
      position: 'sticky', top: 24, alignSelf: 'flex-start',
      width: 180, flexShrink: 0,
      paddingLeft: 4,
    }}>
      <div style={{
        fontSize: 10, fontWeight: 600, color: '#94A3B8',
        textTransform: 'uppercase', letterSpacing: '0.06em',
        padding: '0 10px', marginBottom: 8,
      }}>
        Auf dieser Seite
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {items.map(it => {
          const active = it.id === activeId;
          return (
            <a key={it.id} href={`#${it.id}`}
              onClick={(e) => {
                e.preventDefault();
                const el = document.getElementById(it.id);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              style={{
                display: 'flex', alignItems: 'center', gap: 9,
                padding: '7px 10px', borderRadius: 6,
                fontSize: 12, fontWeight: active ? 600 : 500,
                color: active ? '#0F172A' : '#64748B',
                background: active ? '#F1F5F9' : 'transparent',
                textDecoration: 'none',
                transition: 'background 120ms, color 120ms',
              }}
              onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = '#F8FAFC'; }}
              onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = 'transparent'; }}
            >
              <it.icon size={12} strokeWidth={1.9}
                color={active ? '#0F172A' : '#94A3B8'} style={{ flexShrink: 0 }} />
              <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {it.label}
              </span>
              {it.badge != null && (
                <span style={{
                  fontSize: 10, fontWeight: 600,
                  color: active ? '#475569' : '#94A3B8',
                  padding: '1px 6px', borderRadius: 999,
                  background: active ? '#FFFFFF' : '#F1F5F9',
                }}>{it.badge}</span>
              )}
            </a>
          );
        })}
      </div>
    </div>
  );
}

/* ── Main View ──────────────────────────────────────────────────────────── */

const ANCHORS = [
  { id: 'whatsapp',  label: 'WhatsApp',         icon: MessageCircle },
  { id: 'lieferanten', label: 'Lieferanten',    icon: Truck },
  { id: 'standards', label: 'Forward-Standards', icon: Send },
];

export default function SupplierEinstellungenView() {
  const contacts = useSupplierContacts();
  const account = useSupplierAccount();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [activeAnchor, setActiveAnchor] = useState('whatsapp');
  const scrollRef = useRef(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter(c =>
      c.name?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q) ||
      c.phone?.toLowerCase().includes(q) ||
      c.region?.toLowerCase().includes(q)
    );
  }, [contacts, query]);

  // Anker-Tracking: welcher Bereich ist gerade sichtbar
  const handleScroll = () => {
    const root = scrollRef.current;
    if (!root) return;
    const rootTop = root.getBoundingClientRect().top;
    let current = ANCHORS[0].id;
    for (const a of ANCHORS) {
      const el = document.getElementById(a.id);
      if (!el) continue;
      const top = el.getBoundingClientRect().top - rootTop;
      if (top <= 80) current = a.id;
    }
    if (current !== activeAnchor) setActiveAnchor(current);
  };

  const navItems = [
    { ...ANCHORS[0], badge: account.whatsapp.connected ? '●' : null },
    { ...ANCHORS[1], badge: contacts.filter(c => c.active !== false).length },
    { ...ANCHORS[2], badge: null },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, height: '100%', minHeight: 0, background: '#FFFFFF', overflow: 'hidden' }}>
      <div style={{ padding: '24px 28px 0', background: '#FFFFFF', flexShrink: 0 }}>
        <h1 style={{ fontSize: 22, fontWeight: 600, color: '#1A1F36', margin: 0, lineHeight: 1.3 }}>
          Einstellungen
        </h1>
        <p style={{ fontSize: 14, fontWeight: 400, color: '#6B7280', marginTop: 4, marginBottom: 0 }}>
          WhatsApp-Verbindung, Lieferanten-Stamm und Forward-Standards. Alles andere (Reminder, SLAs, Auto-Aktionen) lebt in den Flows oder beim Auto-Piloten.
        </p>
      </div>

      <div ref={scrollRef} onScroll={handleScroll}
        style={{ flex: 1, overflowY: 'auto', padding: '22px 28px 60px' }}>
        <div style={{ display: 'flex', gap: 32, alignItems: 'flex-start', maxWidth: 1100, margin: '0 auto' }}>
          {/* Hauptbereich */}
          <div style={{ flex: 1, minWidth: 0, maxWidth: 820 }}>

            {/* Stats-Bar */}
            <StatsBar contacts={contacts} wa={account.whatsapp} />

            {/* WhatsApp Connection */}
            <div id="whatsapp" style={{ scrollMarginTop: 24 }}>
              <WhatsAppCard
                wa={account.whatsapp}
                contacts={contacts}
                onSync={() => supplierAccountStore.updateWhatsApp({ lastSyncedAt: Date.now() })}
              />
            </div>

            {/* Lieferanten */}
            <div style={{ marginBottom: 28 }}>
              <SectionHeader
                anchorId="lieferanten"
                icon={Truck}
                title={`Lieferanten (${contacts.length})`}
                description="Diese Kontakte erscheinen im Posteingang beim »An Lieferant weiterleiten«-Dialog. Produkt-Zuordnung steuert die Vorauswahl."
                action={
                  <GhostButton onClick={() => setEditing({})}>
                    <Plus size={12} strokeWidth={2.2} /> Hinzufügen
                  </GhostButton>
                }
              />

              <div style={{ position: 'relative', marginBottom: 12 }}>
                <Search size={13} strokeWidth={1.8} color="#94A3B8"
                  style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }} />
                <input value={query} onChange={(e) => setQuery(e.target.value)}
                  placeholder="Lieferant suchen …"
                  style={{
                    width: '100%', height: 34, padding: '0 12px 0 32px', boxSizing: 'border-box',
                    border: '1px solid #E2E8F0', borderRadius: 8, background: '#FFFFFF',
                    fontSize: 12.5, color: '#0F172A', outline: 'none', fontFamily: 'inherit',
                    transition: 'border-color 120ms',
                  }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#94A3B8'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; }}
                />
              </div>

              <div style={{
                background: '#FFFFFF',
                border: '1px solid rgba(226,232,240,0.7)',
                borderRadius: 10, overflow: 'hidden',
                boxShadow: '0 0 0 1px rgba(226,232,240,0.3)',
              }}>
                {filtered.length === 0 ? (
                  <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                    <div style={{ fontSize: 13, color: '#475569', marginBottom: 4 }}>
                      {query ? 'Keine Lieferanten gefunden' : 'Noch keine Lieferanten'}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#94A3B8' }}>
                      {query ? 'Suche anpassen oder leeren' : 'Lege deinen ersten Lieferanten an, damit er im Posteingang verfügbar ist.'}
                    </div>
                  </div>
                ) : (
                  filtered.map((c) => <ContactRow key={c.id} c={c} onClick={() => setEditing(c)} />)
                )}
              </div>
            </div>

            {/* Forward-Standards */}
            <div style={{ marginBottom: 28 }}>
              <SectionHeader
                anchorId="standards"
                icon={Send}
                title="Forward-Standards"
                description="Voreinstellungen für jede Weiterleitung aus dem Posteingang. Pro Vorgang im Modal überschreibbar."
              />
              <div style={{
                background: '#FFFFFF',
                border: '1px solid rgba(226,232,240,0.7)',
                borderRadius: 10, overflow: 'hidden',
                boxShadow: '0 0 0 1px rgba(226,232,240,0.3)',
              }}>
                <ForwardDefaultsRow
                  icon={ImageIcon}
                  title="Fotos automatisch mitsenden"
                  description="Vom Kunden hochgeladene Bilder hängt der Forward-Modal standardmäßig an."
                  checked={account.forwardDefaults.attachPhotos}
                  onChange={(v) => supplierAccountStore.updateForwardDefaults({ attachPhotos: v })}
                />
                <ForwardDefaultsRow
                  icon={Receipt}
                  title="Bestellwert anhängen"
                  description="Bestellsumme und Versandart werden im Briefing aufgenommen — nützlich bei Refund-Eskalationen."
                  checked={account.forwardDefaults.includeOrderValue}
                  onChange={(v) => supplierAccountStore.updateForwardDefaults({ includeOrderValue: v })}
                />
                <ForwardDefaultsRow
                  icon={EyeOff}
                  title="Kunden-Name pseudonymisieren"
                  description="Statt Klarname erscheint nur die Order-Nummer. Empfohlen für externe Lieferanten außerhalb der EU."
                  checked={account.forwardDefaults.anonymizeCustomer}
                  onChange={(v) => supplierAccountStore.updateForwardDefaults({ anonymizeCustomer: v })}
                />
                <ForwardDefaultsRow
                  icon={Inbox}
                  title="Antworten automatisch ins Ticket"
                  description="Lieferanten-Antworten werden direkt am Original-Ticket einsortiert, statt einen neuen Thread zu öffnen."
                  checked={account.forwardDefaults.autoFileReplies}
                  onChange={(v) => supplierAccountStore.updateForwardDefaults({ autoFileReplies: v })}
                />
                <ForwardDefaultsRow
                  icon={ShieldCheck}
                  title="Bestätigung vor dem Senden"
                  description="Modal fragt vor dem Senden noch einmal nach. Sinnvoll bei Teams mit mehreren Agents."
                  checked={account.forwardDefaults.requireConfirmation}
                  onChange={(v) => supplierAccountStore.updateForwardDefaults({ requireConfirmation: v })}
                  last
                />
              </div>
            </div>

            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '12px 14px',
              background: 'rgba(100,92,255,0.04)',
              border: '1px solid rgba(100,92,255,0.15)',
              borderRadius: 10,
            }}>
              <ShieldCheck size={14} color="#645CFF" />
              <span style={{ fontSize: 12, color: '#475569' }}>
                Änderungen werden sofort übernommen. Reminder, SLAs und Auto-Aktionen findest du beim jeweiligen Flow.
              </span>
            </div>
          </div>

          {/* Anker-Sidebar */}
          <AnchorNav items={navItems} activeId={activeAnchor} />
        </div>
      </div>

      {editing && <EditDrawer contact={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
