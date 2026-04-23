import React, { useEffect, useState, useMemo } from 'react';
import {
  Copy, Check, User, Link2, Trash2,
  Pencil, GripVertical, Plus, Minus, Info,
} from 'lucide-react';
import SidebarAccordion from './SidebarAccordion';
import api from '@/api/apiClient';
import { useToast } from '@/components/ui/use-toast';
import Tooltip from '@/components/shared/Tooltip';
import DeleteCustomerDialog from './DeleteCustomerDialog';
import MoveCustomerDialog from './MoveCustomerDialog';

const STORAGE_KEY = 'sh:kundendaten-fields:v1';

const FIELDS = [
  { id: 'first_order',    label: 'Erste Bestellung',  getValue: (c, e) => c?.firstOrderDate || e?.firstOrderDate || '—' },
  { id: 'last_order',     label: 'Letzte Bestellung', getValue: (c, e) => c?.lastOrderDate || e?.lastOrderDate || '—' },
  { id: 'last_contact',   label: 'Letzter Kontakt',   getValue: (c, e) => c?.lastContact || e?.lastContact || '—' },
  { id: 'phone',          label: 'Telefon',           getValue: (c) => c?.phone || '—' },
  { id: 'billing_email',  label: 'Rechnungs-E-Mail',  getValue: (c) => c?.billingEmail || '—' },
  { id: 'shipping_email', label: 'Versand-E-Mail',    getValue: (c) => c?.shippingEmail || '—' },
  { id: 'billing_phone',  label: 'Rechnungs-Tel.',    getValue: (c) => c?.billingPhone || '—' },
  { id: 'shipping_phone', label: 'Versand-Tel.',      getValue: (c) => c?.shippingPhone || '—' },
  { id: 'city',           label: 'Stadt',             getValue: (c, e) => c?.city || e?.city || '—' },
  { id: 'country',        label: 'Land',              getValue: (c, e) => c?.country || e?.country || '—' },
  { id: 'language',       label: 'Sprache',           getValue: (c, e) => c?.language || e?.language || '—' },
  { id: 'created_at',     label: 'Kunde seit',        getValue: (c, e) => c?.createdAt || e?.createdAt || '—' },
  { id: 'tags',           label: 'Tags',              getValue: (c) => (c?.tags && c.tags.length) ? c.tags.join(', ') : '—' },
];

const DEFAULT_ACTIVE = ['first_order', 'last_order', 'last_contact'];

// Liefert stabile Fake-Werte pro Kunde, damit verschiedene Kunden auch
// unterschiedliche Städte/Sprachen/Bestell-Stats zeigen (Fix H2–H4).
// Deterministisch per String-Hash — gleicher Kunde → gleiche Werte.
function hash(s) { let h = 0; for (let i = 0; i < (s || '').length; i++) h = ((h << 5) - h) + s.charCodeAt(i); return Math.abs(h); }
const CITIES = ['München', 'Berlin', 'Hamburg', 'Köln', 'Frankfurt', 'Wien', 'Zürich', 'Stuttgart', 'Leipzig'];
const LANGS = ['Deutsch', 'Deutsch', 'Deutsch', 'Englisch', 'Französisch'];
const COUNTRIES = ['Deutschland', 'Deutschland', 'Deutschland', 'Österreich', 'Schweiz'];

// Liefert stabile Fake-Werte pro Kunde — deterministisch per Hash.
// Zusätzlich: lastContact wird aus dem Conversation-Timestamp berechnet (Fix F7),
// createdAt und firstOrderDate sind stabil per Kunde (Fix F8).
function deriveCustomerFallback(conversation) {
  const seed = conversation?.customerEmail || conversation?.customerName || 'default';
  const h = hash(seed);
  const city = CITIES[h % CITIES.length];
  const lang = LANGS[h % LANGS.length];
  const country = COUNTRIES[h % COUNTRIES.length];
  const orderCount = 1 + (h % 12);
  const totalSpentNum = 80 + (h % 50) * 12;
  const aovNum = Math.round(totalSpentNum / Math.max(1, orderCount));
  const fmt = n => `€ ${n.toFixed(2).replace('.', ',')}`;

  // "Letzter Kontakt" aus dem aktuellen Ticket-Timestamp.
  const ts = conversation?.timestamp || conversation?.time;
  let lastContact = '—';
  if (ts) {
    const diffMs = Date.now() - new Date(ts).getTime();
    const minutes = Math.max(0, Math.round(diffMs / 60000));
    if (minutes < 1) lastContact = 'gerade eben';
    else if (minutes < 60) lastContact = `vor ${minutes} Min.`;
    else if (minutes < 60 * 24) lastContact = `vor ${Math.round(minutes / 60)} Std.`;
    else lastContact = `vor ${Math.round(minutes / (60 * 24))} Tag${Math.round(minutes / (60 * 24)) === 1 ? '' : 'en'}`;
  }

  // "Kunde seit" und "Erste Bestellung" per Hash stabil berechnen.
  const pad = n => String(n).padStart(2, '0');
  const daysAgoDate = (d) => {
    const dt = new Date(Date.now() - d * 86400000);
    return `${pad(dt.getDate())}.${pad(dt.getMonth() + 1)}.${dt.getFullYear()}`;
  };
  const createdAtDays = 180 + (h % 720);     // 6–30 Monate
  const firstOrderDays = createdAtDays - (h % 30);
  const lastOrderDays = 1 + (h % 20);

  return {
    name: conversation?.customerName || 'Unbekannt',
    email: conversation?.customerEmail || 'kunde@beispiel.de',
    city, country, language: lang,
    orderCount: String(orderCount),
    totalSpent: fmt(totalSpentNum),
    aov: fmt(aovNum),
    frequency: `${10 + (h % 30)} Tage`,
    firstOrderDate: daysAgoDate(firstOrderDays),
    lastOrderDate: daysAgoDate(lastOrderDays),
    lastContact,
    createdAt: daysAgoDate(createdAtDays),
  };
}

function loadActive() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const ids = JSON.parse(raw);
      if (Array.isArray(ids)) return ids.filter((id) => FIELDS.some((f) => f.id === id));
    }
  } catch { /* ignore */ }
  return [...DEFAULT_ACTIVE];
}

function KpiTile({ label, value, hint }) {
  return (
    <div style={{
      padding: '8px 10px',
      background: '#F8FAFC',
      borderRadius: 8,
      minWidth: 0,
    }}>
      <div style={{
        fontSize: 11, fontWeight: 400, color: '#94A3B8',
        fontFamily: 'inherit',
        display: 'flex', alignItems: 'center', gap: 4,
      }}>
        <span>{label}</span>
        {hint && (
          <Tooltip label={hint}>
            <span style={{ display: 'inline-flex', color: '#CBD5E1', cursor: 'help' }}>
              <Info size={10} strokeWidth={2} />
            </span>
          </Tooltip>
        )}
      </div>
      <div style={{
        fontSize: 13, fontWeight: 600, color: '#334155',
        fontFamily: 'inherit',
        fontVariantNumeric: 'tabular-nums',
        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        marginTop: 2,
      }}>
        {value}
      </div>
    </div>
  );
}

function UmsatzTiles({ customer, enriched }) {
  const totalSpent = customer?.totalSpent ?? enriched?.totalSpent ?? '—';
  const orderCount = customer?.orderCount ?? enriched?.orderCount ?? '—';
  const aov = customer?.aov ?? enriched?.aov ?? '—';
  const frequency = customer?.frequency ?? enriched?.frequency ?? '—';
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
      <KpiTile label="Gesamt" value={totalSpent} hint="Kumulierter Umsatz aller Bestellungen" />
      <KpiTile label="Bestellungen" value={orderCount} hint="Anzahl abgeschlossener Bestellungen" />
      <KpiTile label="Ø Bestellwert" value={aov} hint="Durchschnittlicher Warenkorbwert pro Bestellung" />
      <KpiTile label="Frequenz" value={frequency} hint="Ø Zeit zwischen zwei Bestellungen" />
    </div>
  );
}

function IconBtn({ title, onClick, icon: Icon, destructive, active, small }) {
  const [hov, setHov] = useState(false);
  const hoverBg = destructive ? '#FEF2F2' : '#EEF2FF';
  const hoverBorder = destructive ? '#FECACA' : '#C7D2FE';
  const hoverColor = destructive ? '#DC2626' : '#4F46E5';
  const size = small ? 22 : 28;
  const iconSize = small ? 11 : 13;
  const radius = small ? 5 : 6;
  if (active) {
    return (
      <Tooltip label={title}>
        <button
          onClick={onClick}
          style={{
            width: size, height: size, borderRadius: radius,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: '#4F46E5',
            border: '1px solid #4F46E5',
            color: '#FFFFFF',
            cursor: 'pointer', padding: 0,
          }}
        >
          <Icon size={iconSize} strokeWidth={2.2} />
        </button>
      </Tooltip>
    );
  }
  return (
    <Tooltip label={title}>
      <button
        onClick={onClick}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          width: size, height: size, borderRadius: radius,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: hov ? hoverBg : '#F8FAFC',
          border: `1px solid ${hov ? hoverBorder : '#E2E8F0'}`,
          color: hov ? hoverColor : '#64748B',
          cursor: 'pointer', padding: 0,
          transition: 'all 100ms',
        }}
      >
        <Icon size={iconSize} strokeWidth={1.8} />
      </button>
    </Tooltip>
  );
}

function InfoRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
      <span style={{ fontSize: 11, color: '#94A3B8', flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 11, color: '#334155', textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value}</span>
    </div>
  );
}

function ActiveFieldRow({ field, value, index, onRemove, onDragStart, onDragOver, onDragEnd, isDragging }) {
  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move';
        onDragStart(index);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        onDragOver(index);
      }}
      onDragEnd={onDragEnd}
      style={{
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '3px 2px',
        background: isDragging ? '#F8FAFC' : 'transparent',
        borderRadius: 4,
        transition: 'background 100ms',
      }}
    >
      <span style={{ cursor: 'grab', display: 'flex', flexShrink: 0, color: '#CBD5E1' }}>
        <GripVertical size={12} strokeWidth={1.8} />
      </span>
      <span style={{ fontSize: 11, color: '#64748B', flexShrink: 0, minWidth: 88 }}>{field.label}</span>
      <span style={{
        fontSize: 11, color: '#334155', flex: 1, textAlign: 'right',
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>
        {value}
      </span>
      <button
        onClick={onRemove}
        onMouseDown={(e) => e.stopPropagation()}
        title="Feld entfernen"
        style={{
          width: 18, height: 18, flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'transparent', border: 'none', color: '#DC2626',
          cursor: 'pointer', padding: 0,
        }}
      >
        <Minus size={14} strokeWidth={2.4} />
      </button>
    </div>
  );
}

function AvailableFieldRow({ field, value, onAdd }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '3px 2px', borderRadius: 4,
        background: hov ? '#F8FAFC' : 'transparent',
        transition: 'background 100ms',
      }}
    >
      <span style={{ fontSize: 11, color: '#64748B', flexShrink: 0, minWidth: 88, paddingLeft: 18 }}>{field.label}</span>
      <span style={{
        fontSize: 11, color: '#94A3B8', flex: 1, textAlign: 'right',
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>
        {value}
      </span>
      <button
        onClick={onAdd}
        title="Feld hinzufügen"
        style={{
          width: 18, height: 18, flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'transparent', border: 'none', color: '#16A34A',
          cursor: 'pointer', padding: 0,
        }}
      >
        <Plus size={14} strokeWidth={2.4} />
      </button>
    </div>
  );
}

export default function SectionKundendaten({ conversation, onCustomerDeleted }) {
  const [copied, setCopied] = useState(false);
  const [deleted, setDeleted] = useState(false);
  // anonymized nur lesend — Setter ist aktuell nicht UI-erreichbar, aber der State wird bei Delete
  // als visuelle Zwischenstufe möglicherweise gebraucht. Wir halten den State, nutzen aber nur deleted.
  const anonymized = false;
  const [showDelete, setShowDelete] = useState(false);
  const [showMove, setShowMove] = useState(false);

  const [activeIds, setActiveIds] = useState(loadActive);
  const [editing, setEditing] = useState(false);
  const [dragIndex, setDragIndex] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(activeIds));
    } catch { /* ignore */ }
  }, [activeIds]);

  const customerId = conversation?.customerId;
  const customer = conversation?.customer;
  // Customer-spezifische Fallback-Werte (Fix H3): wir leiten aus conversation.customerName
  // stabile Fake-Daten ab, damit verschiedene Kunden unterschiedliche Stadt/Sprache/etc. zeigen.
  const enriched = useMemo(() => deriveCustomerFallback(conversation), [conversation?.customerEmail, conversation?.customerName]);

  const name = deleted ? '— gelöscht —' : (anonymized ? 'Anonymisierter Kunde' : (conversation?.customerName || enriched.name));
  const email = deleted ? '' : (anonymized ? '•••@•••.•••' : (conversation?.customerEmail || enriched.email));
  const initials = (name || '—').split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  const toastCtx = useToast?.();
  const toast = toastCtx?.toast || (() => { /* graceful no-op */ });

  const handleCopy = () => {
    if (!email) return;
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  // Löschen — API-Fehler werden graceful gehandelt (Fix H7, H13):
  // im Demo (customerId = demo-*) wird der API-Call übersprungen, damit der
  // User keinen Fehler-Toast sieht.
  const doDelete = async () => {
    try {
      const isReal = customerId && !/^(demo-|new-)/.test(String(customerId));
      if (isReal) await api.entities.Customer.delete(customerId);
      setDeleted(true);
      setShowDelete(false);
      toast({ title: 'Kundendaten gelöscht', description: 'Alle personenbezogenen Daten wurden entfernt.' });
      onCustomerDeleted?.();
    } catch (e) {
      toast({ title: 'Fehler beim Löschen', description: e?.message || 'Unbekannter Fehler', variant: 'destructive' });
    }
  };

  const doMove = async (target) => {
    try {
      // Demo-Mutation: Event feuern, damit der Parent optional reagieren kann.
      window.dispatchEvent(new CustomEvent('inbox:customer-move', { detail: { to: target } }));
      toast({ title: 'Ticket verschoben', description: `Jetzt zugeordnet zu ${target.name}.` });
    } catch (e) {
      toast({ title: 'Fehler', description: e?.message || 'Unbekannter Fehler', variant: 'destructive' });
    }
  };

  const activeFields = activeIds.map((id) => FIELDS.find((f) => f.id === id)).filter(Boolean);
  const availableFields = FIELDS.filter((f) => !activeIds.includes(f.id));

  const handleDragStart = (idx) => setDragIndex(idx);
  const handleDragOver = (idx) => {
    setDragIndex((from) => {
      if (from === null || from === idx) return from;
      setActiveIds((prev) => {
        const next = [...prev];
        const [item] = next.splice(from, 1);
        next.splice(idx, 0, item);
        return next;
      });
      return idx;
    });
  };
  const handleDragEnd = () => setDragIndex(null);

  const addField = (id) => setActiveIds((a) => (a.includes(id) ? a : [...a, id]));
  const removeField = (id) => setActiveIds((a) => a.filter((x) => x !== id));

  return (
    <SidebarAccordion
      title="Kundendaten"
      icon={<User size={14} color="#94A3B8" strokeWidth={1.5} />}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* Customer header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%', background: '#F1F5F9',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 600, color: '#64748B', flexShrink: 0,
          }}>
            {initials}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#1E293B', lineHeight: 1.2 }}>{name}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
              <a
                href={`mailto:${email}`}
                style={{ fontSize: 12, color: '#64748B', textDecoration: 'none', lineHeight: 1.2 }}
                onMouseEnter={(e) => (e.target.style.textDecoration = 'underline')}
                onMouseLeave={(e) => (e.target.style.textDecoration = 'none')}
              >
                {email}
              </a>
              <button
                onClick={handleCopy}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 1, display: 'flex', flexShrink: 0 }}
              >
                {copied
                  ? <Check size={11} color="#64748B" strokeWidth={2} />
                  : <Copy size={11} color="#CBD5E1" strokeWidth={1.5} />}
              </button>
            </div>
          </div>
        </div>

        {/* Umsatz 2x2 */}
        <UmsatzTiles customer={customer} enriched={enriched} />

        {/* Inline action icons — link + trash on the left, pencil (smaller) bottom-aligned on the right */}
        <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end' }}>
          <IconBtn title="Ticket zu anderem Kunden verschieben" onClick={() => setShowMove(true)} icon={Link2} />
          <IconBtn title="Kundendaten löschen (DSGVO)" onClick={() => setShowDelete(true)} icon={Trash2} destructive />
          <div style={{ flex: 1 }} />
          <button
            onClick={() => setEditing((e) => !e)}
            title={editing ? 'Bearbeitung beenden' : 'Felder bearbeiten'}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '0 0 6px 0',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            {editing
              ? <Check size={11} color="#4F46E5" strokeWidth={2} />
              : <Pencil size={11} color="#94A3B8" strokeWidth={1.5} />}
          </button>
        </div>

        <div style={{ height: 1, background: '#F1F5F9' }} />

        {/* View mode: simple field rows */}
        {!editing && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {activeFields.length === 0 ? (
              <div style={{ fontSize: 11, color: '#94A3B8', textAlign: 'center', padding: '8px 0' }}>
                Keine Felder aktiv — auf <Pencil size={10} style={{ display: 'inline', verticalAlign: '-1px' }} /> klicken, um Felder hinzuzufügen.
              </div>
            ) : (
              activeFields.map((f) => (
                <InfoRow key={f.id} label={f.label} value={f.getValue(customer, enriched)} />
              ))
            )}
          </div>
        )}

        {/* Edit mode: one continuous list — active on top, available below */}
        {editing && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {activeFields.length === 0 && (
              <div style={{ fontSize: 11, color: '#94A3B8', textAlign: 'center', padding: '10px 0' }}>
                Noch keine Felder
              </div>
            )}
            {activeFields.map((f, idx) => (
              <ActiveFieldRow
                key={f.id}
                field={f}
                value={f.getValue(customer, enriched)}
                index={idx}
                isDragging={dragIndex === idx}
                onRemove={() => removeField(f.id)}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
              />
            ))}

            {activeFields.length > 0 && availableFields.length > 0 && (
              <div style={{ height: 1, background: '#F1F5F9', margin: '6px 0' }} />
            )}

            {availableFields.map((f) => (
              <AvailableFieldRow
                key={f.id}
                field={f}
                value={f.getValue(customer, enriched)}
                onAdd={() => addField(f.id)}
              />
            ))}
          </div>
        )}
      </div>

      {showDelete && (
        <DeleteCustomerDialog
          customerName={name}
          onClose={() => setShowDelete(false)}
          onConfirm={doDelete}
        />
      )}
      {showMove && (
        <MoveCustomerDialog
          currentCustomerName={name}
          onClose={() => setShowMove(false)}
          onMove={doMove}
        />
      )}
    </SidebarAccordion>
  );
}
