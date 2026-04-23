import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Search, Download, Send, Globe, Trash2, MoreHorizontal, ChevronDown, ChevronRight,
  AlertTriangle, Leaf, Printer, Package, Clock, TrendingDown, TrendingUp,
  RefreshCw, XCircle, MapPin, Euro, ShieldAlert, Sparkles, Tag,
} from 'lucide-react';
import ResolvieDatePicker from '@/components/dashboard/ResolvieDatePicker';

/* ============================================================
   Design tokens
   ============================================================ */
const T = {
  text:      '#1E293B',
  textBody:  '#334155',
  textMuted: '#64748B',
  textFaint: '#94A3B8',
  textSoft:  '#CBD5E1',
  line:      'rgba(226,232,240,0.8)',
  lineFaint: '#F1F5F9',
  surface:   '#FFFFFF',
  soft:      '#F8FAFC',
  canvas:    '#FAFBFC',
  accent:    '#6366F1',
  accentDim: 'rgba(99,102,241,0.14)',
};

/* ============================================================
   Mock data
   ============================================================ */
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };
const daysFromNow = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
const minsAgo = (n) => { const d = new Date(); d.setMinutes(d.getMinutes() - n); return d; };

// DHL-Retoure-Labels sind standardmäßig 28 Tage gültig.
const LABEL_VALID_DAYS = 28;

const MOCK_LABELS = [
  {
    id: 'lbl-101', orderNumber: '12345', customerName: 'Max Müller', customerEmail: 'max@email.de',
    carrier: 'dhl', tracking: 'JJD000000001',
    status: 'received', createdAt: daysAgo(6), deliveredAt: daysAgo(2), receivedAt: daysAgo(1),
    cost: 4.99, co2: 1.2, weightKg: 0.8, costEstimated: false,
    fromPlz: '10115', toPlz: '80331',
    pickupDays: 1.2,
    customerReturnCount30d: 1,
    // DHL-Integration: IDs die wir später vom Carrier bekommen
    dhlShipmentId: '2225230014567890', dhlRetoureId: 'retoure-EU-abc123',
    dhlAccount: 'returns@shop.de',
    labelFormat: 'PDF',
    events: [
      { ts: daysAgo(6), label: 'Label erzeugt', location: 'Berlin, DE' },
      { ts: daysAgo(5), label: 'Paket aufgegeben', location: 'DHL Filiale Berlin' },
      { ts: daysAgo(3), label: 'Im Paketzentrum', location: 'Hamburg' },
      { ts: daysAgo(2), label: 'Zugestellt beim Lager', location: 'München Lager' },
      { ts: daysAgo(1), label: 'Wareneingang gescannt', location: 'München Lager · Station 3' },
    ],
  },
  {
    id: 'lbl-102', orderNumber: '12344', customerName: 'Lisa Schmidt', customerEmail: 'lisa@email.de',
    carrier: 'hermes', tracking: 'H000000002',
    status: 'in_transit', createdAt: daysAgo(3),
    cost: 3.99, co2: 0.9, weightKg: 0.5,
    fromPlz: '10115', toPlz: '70174',
    pickupDays: 0.8,
    customerReturnCount30d: 2,
    events: [
      { ts: daysAgo(3), label: 'Label erzeugt', location: 'Berlin, DE' },
      { ts: daysAgo(2), label: 'Paket aufgegeben', location: 'Hermes PaketShop Berlin' },
      { ts: daysAgo(1), label: 'Unterwegs', location: 'Verteilzentrum Köln' },
    ],
  },
  {
    id: 'lbl-103', orderNumber: '12343', customerName: 'Tom Weber', customerEmail: 'tom@email.de',
    carrier: 'dpd', tracking: 'DPD000000003',
    status: 'stuck', createdAt: daysAgo(8), lastUpdate: daysAgo(6),
    cost: 4.49, co2: 1.0,
    fromPlz: '10115', toPlz: '50667',
    customerReturnCount30d: 5,
    warning: 'Kein Tracking-Update seit 6 Tagen',
    events: [
      { ts: daysAgo(8), label: 'Label erzeugt', location: 'Berlin, DE' },
      { ts: daysAgo(6), label: 'Abholung geplant', location: 'DPD Depot' },
    ],
  },
  {
    id: 'lbl-104', orderNumber: '12342', customerName: 'Anna Berg', customerEmail: 'anna@email.de',
    carrier: 'dhl', tracking: 'JJD000000004',
    status: 'created', createdAt: minsAgo(42), expiresAt: daysFromNow(27),
    cost: 4.99, co2: 1.2,
    fromPlz: '10115', toPlz: '20095',
    customerReturnCount30d: 1,
    events: [
      { ts: minsAgo(42), label: 'Label erzeugt', location: 'Berlin, DE' },
    ],
  },
  {
    id: 'lbl-113', orderNumber: '12333', customerName: 'Kevin Meyer', customerEmail: 'kevin@email.de',
    carrier: 'dhl', tracking: 'JJD000000013',
    status: 'created', createdAt: daysAgo(25), expiresAt: daysFromNow(2),
    cost: 4.99, co2: 1.2,
    fromPlz: '10115', toPlz: '70173',
    customerReturnCount30d: 1,
    warning: 'Läuft in 2 Tagen ab — Kunde noch nicht abgegeben',
    events: [
      { ts: daysAgo(25), label: 'Label erzeugt', location: 'Berlin, DE' },
    ],
  },
  {
    id: 'lbl-105', orderNumber: '12341', customerName: 'Peter Schulz', customerEmail: 'peter@email.de',
    carrier: 'hermes', tracking: 'H000000005',
    status: 'expired', createdAt: daysAgo(16), expiredAt: daysAgo(2),
    cost: 3.99, co2: 0.9,
    fromPlz: '10115', toPlz: '60311',
    customerReturnCount30d: 1,
    warning: 'Label ungenutzt abgelaufen — 3,99 € verschwendet',
    events: [
      { ts: daysAgo(16), label: 'Label erzeugt', location: 'Berlin, DE' },
      { ts: daysAgo(2), label: 'Abgelaufen (ungenutzt)', location: '—' },
    ],
  },
  {
    id: 'lbl-106', orderNumber: '12340', customerName: 'Sarah Klein', customerEmail: 'sarah@email.de',
    carrier: 'dhl', tracking: 'JJD000000006',
    status: 'voided', createdAt: daysAgo(4), voidedAt: daysAgo(3),
    voidReason: 'Kunde hat sich umentschieden',
    cost: 0, originalCost: 4.99, co2: 0,
    fromPlz: '10115', toPlz: '40210',
    customerReturnCount30d: 2,
  },
  {
    id: 'lbl-107', orderNumber: '12339', customerName: 'Michael Braun', customerEmail: 'michael@email.de',
    carrier: 'dhl', tracking: 'JJD000000007',
    // Zugestellt beim Lager, aber noch nicht eingescannt → Warnsignal
    status: 'delivered', createdAt: daysAgo(14), deliveredAt: daysAgo(10),
    cost: 4.99, co2: 1.2, costEstimated: true,
    fromPlz: '10115', toPlz: '01069',
    pickupDays: 2.1,
    customerReturnCount30d: 1,
    dhlShipmentId: '2225230014567897', labelFormat: 'PDF',
    warning: 'Zugestellt vor 10 Tagen, aber noch nicht im Lager eingescannt — Verdacht auf Verlust',
  },
  {
    id: 'lbl-108', orderNumber: '12338', customerName: 'Julia Fischer', customerEmail: 'julia@email.de',
    carrier: 'dpd', tracking: 'DPD000000008',
    status: 'error', createdAt: minsAgo(18),
    cost: 0, co2: 0,
    fromPlz: '10115', toPlz: '99999',
    customerReturnCount30d: 1,
    warning: 'Label-Erstellung fehlgeschlagen — Adresse ungültig',
  },
  {
    id: 'lbl-109', orderNumber: '12337', customerName: 'Thomas Hoffmann', customerEmail: 'thomas@email.de',
    carrier: 'hermes', tracking: 'H000000009',
    status: 'in_transit', createdAt: daysAgo(2),
    cost: 3.99, co2: 0.9,
    fromPlz: '10115', toPlz: '04109',
    customerReturnCount30d: 6,
  },
  {
    id: 'lbl-110', orderNumber: '12336', customerName: 'Thomas Hoffmann', customerEmail: 'thomas@email.de',
    carrier: 'hermes', tracking: 'H000000010',
    status: 'created', createdAt: minsAgo(210), expiresAt: daysFromNow(27),
    cost: 3.99, co2: 0.9,
    fromPlz: '10115', toPlz: '04109',
    customerReturnCount30d: 6,
  },
  {
    id: 'lbl-111', orderNumber: '12335', customerName: 'Maria Wagner', customerEmail: 'maria@email.de',
    carrier: 'dhl', tracking: 'JJD000000011',
    status: 'delivered', createdAt: daysAgo(22), deliveredAt: daysAgo(18),
    cost: 4.99, co2: 1.2,
    fromPlz: '10115', toPlz: '90402',
    pickupDays: 1.0,
    customerReturnCount30d: 1,
  },
  {
    id: 'lbl-112', orderNumber: '12334', customerName: 'David Schwarz', customerEmail: 'david@email.de',
    carrier: 'dpd', tracking: 'DPD000000012',
    status: 'delivered', createdAt: daysAgo(5), deliveredAt: daysAgo(1),
    cost: 4.49, co2: 1.0,
    fromPlz: '10115', toPlz: '30159',
    pickupDays: 0.9,
    customerReturnCount30d: 1,
  },
];

/* ============================================================
   Status + Carrier config
   ============================================================ */
// „delivered" = Carrier meldet Zustellung ans Lager.
// „received"  = Lager hat das Paket tatsächlich eingescannt
//              → erst dann ist die Retoure für Fulfillment verarbeitbar.
const STATUS_CFG = {
  created:    { label: 'Erstellt',        dot: '#94A3B8', text: '#475569' },
  in_transit: { label: 'In Versand',      dot: '#3B82F6', text: '#1E40AF' },
  delivered:  { label: 'Zugestellt',      dot: '#10B981', text: '#047857' },
  received:   { label: 'Wareneingang',    dot: '#0EA5E9', text: '#075985' },
  expired:    { label: 'Abgelaufen',      dot: '#F97316', text: '#9A3412' },
  voided:     { label: 'Storniert',       dot: '#64748B', text: '#475569' },
  stuck:      { label: 'Hängt fest',      dot: '#F59E0B', text: '#92400E' },
  error:      { label: 'Fehler',          dot: '#EF4444', text: '#991B1B' },
};

const CARRIER_CFG = {
  dhl:    { name: 'DHL',    logo: '/logos/dhl.png' },
  hermes: { name: 'Hermes', logo: '/logos/hermes.png' },
  dpd:    { name: 'DPD',    logo: '/logos/dpd.png' },
};

// Nur Labels im Status `created` können kostenfrei storniert werden.
// `in_transit` heißt das Paket ist schon beim Carrier → Storno beim Carrier technisch nicht mehr möglich,
// nur Aufhebung interner Flags.
const VOIDABLE_STATUSES = new Set(['created']);

const VOID_REASONS = [
  { value: 'customer_cancelled', label: 'Kunde storniert' },
  { value: 'wrong_address',      label: 'Adresse falsch' },
  { value: 'duplicate',          label: 'Duplikat' },
  { value: 'internal',           label: 'Interner Fehler' },
  { value: 'other',              label: 'Anderer Grund' },
];

/* ============================================================
   Helpers
   ============================================================ */
const fmtEur = (n) => `${(n || 0).toFixed(2).replace('.', ',')} €`;
const fmtCo2 = (n) => `${(n || 0).toFixed(1)} kg`;
function daysUntilExpiry(label) {
  if (!label?.expiresAt) return null;
  const diffMs = new Date(label.expiresAt).getTime() - Date.now();
  return Math.ceil(diffMs / 86400000);
}
function fmtRelativeTime(d) {
  if (!d) return '—';
  const date = d instanceof Date ? d : new Date(d);
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'jetzt';
  if (mins < 60) return `vor ${mins} Min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `vor ${hrs} Std`;
  const days = Math.floor(hrs / 24);
  return `vor ${days} Tag${days === 1 ? '' : 'en'}`;
}

/* ============================================================
   Small visual components
   ============================================================ */
function StatusChip({ status }) {
  const c = STATUS_CFG[status] || STATUS_CFG.created;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      fontSize: 12.5, fontWeight: 500, color: c.text,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: c.dot, flexShrink: 0 }} />
      {c.label}
    </span>
  );
}

function CarrierCell({ carrier, tracking }) {
  const c = CARRIER_CFG[carrier] || { name: carrier, logo: null };
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      {c.logo && (
        <img src={c.logo} alt={c.name}
          style={{ height: 14, width: 'auto', objectFit: 'contain', display: 'block' }} />
      )}
      <span style={{ fontSize: 11.5, color: T.textMuted, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
        {tracking}
      </span>
    </div>
  );
}

function CustomerHeatDot({ count }) {
  // kleiner Indikator, dass ein Kunde auffällig viele Labels in 30 Tagen hat
  if (!count || count < 3) return null;
  const color = count >= 5 ? '#EF4444' : count >= 4 ? '#F59E0B' : '#F97316';
  const label = count >= 5
    ? `${count} Retouren in 30 Tagen — Verdacht auf Missbrauch`
    : `${count} Retouren in 30 Tagen`;
  return (
    <span title={label} style={{
      display: 'inline-flex', alignItems: 'center', gap: 3,
      fontSize: 10, fontWeight: 600, color,
      background: `${color}14`, padding: '1px 5px', borderRadius: 4,
      marginLeft: 6,
    }}>
      <ShieldAlert size={9} strokeWidth={2.4} />
      {count}×
    </span>
  );
}

function IconBtn({ icon: Icon, title, onClick, danger, color }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); onClick?.(); }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      title={title}
      aria-label={title}
      style={{
        width: 26, height: 26, border: 'none', borderRadius: 5,
        background: hov ? (danger ? '#FEF2F2' : '#F1F5F9') : 'transparent',
        color: danger ? (hov ? '#DC2626' : '#94A3B8') : (hov ? (color || T.text) : T.textFaint),
        cursor: 'pointer',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background 100ms, color 100ms',
      }}
    >
      <Icon size={13} strokeWidth={1.8} />
    </button>
  );
}

/* ============================================================
   KPI-Strip (4 flache KPIs)
   ============================================================ */
function KpiCard({ label, value, sub, trend, isFirst, isLast }) {
  return (
    <div style={{
      flex: 1, minWidth: 0,
      paddingLeft: isFirst ? 0 : 24,
      paddingRight: isLast ? 0 : 24,
      borderRight: isLast ? 'none' : `1px solid ${T.lineFaint}`,
    }}>
      <div style={{
        fontSize: 11, fontWeight: 500, color: T.textMuted,
        textTransform: 'uppercase', letterSpacing: '0.05em',
        marginBottom: 10,
      }}>{label}</div>
      <div style={{
        fontSize: 26, fontWeight: 600, color: T.text,
        letterSpacing: '-0.015em', lineHeight: 1,
        fontVariantNumeric: 'tabular-nums',
      }}>{value}</div>
      {sub && (
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 4,
          fontSize: 12, marginTop: 8,
          color: trend === 'down' ? '#047857' : trend === 'up' ? '#B91C1C' : T.textMuted,
        }}>
          {trend === 'down' && <TrendingDown size={11} strokeWidth={2} />}
          {trend === 'up' && <TrendingUp size={11} strokeWidth={2} />}
          {sub}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   Attention Banner — das Haupt-Differenzier
   ============================================================ */
function AttentionBanner({ stuck, expired, failed, onFilterToProblems }) {
  if (stuck === 0 && expired.count === 0 && failed === 0) return null;
  return (
    <div style={{
      background: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)',
      border: '1px solid #FDE68A',
      borderRadius: 10,
      padding: '12px 14px',
      display: 'flex', alignItems: 'center', gap: 12,
      boxShadow: '0 1px 2px rgba(245,158,11,0.06)',
    }}>
      <div style={{
        width: 28, height: 28, borderRadius: 7,
        background: '#FEF3C7', border: '1px solid #FDE68A',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <AlertTriangle size={14} color="#B45309" strokeWidth={2} />
      </div>
      <div style={{ flex: 1, minWidth: 0, fontSize: 12.5, color: '#78350F', lineHeight: 1.55 }}>
        <strong style={{ color: '#7C2D12' }}>Braucht Aufmerksamkeit:</strong>
        {stuck > 0 && <> {stuck} Label{stuck === 1 ? '' : 's'} ohne Tracking-Update seit 5+ Tagen</>}
        {stuck > 0 && (expired.count > 0 || failed > 0) && ' · '}
        {expired.count > 0 && <>{expired.count} ungenutzt abgelaufen (<strong>{fmtEur(expired.euros)}</strong>, <strong>{fmtCo2(expired.co2)}</strong> CO₂ umsonst)</>}
        {expired.count > 0 && failed > 0 && ' · '}
        {failed > 0 && <>{failed} Label-Erstellung fehlgeschlagen</>}
      </div>
      <button
        type="button"
        onClick={onFilterToProblems}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          height: 30, padding: '0 12px',
          fontSize: 12, fontWeight: 500, color: '#78350F',
          background: '#FFFFFF', border: '1px solid #FDE68A', borderRadius: 6,
          cursor: 'pointer', flexShrink: 0,
          transition: 'background 120ms',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = '#FFFBEB')}
        onMouseLeave={(e) => (e.currentTarget.style.background = '#FFFFFF')}
      >
        Probleme ansehen
        <ChevronRight size={12} strokeWidth={2} />
      </button>
    </div>
  );
}

/* ============================================================
   Smart Bundle Suggestion — Differenzier: mehrere offene Retouren
   vom selben Kunden zusammenfassen.
   ============================================================ */
function BundleSuggestionCard({ bundles, onDismiss }) {
  if (!bundles || bundles.length === 0) return null;
  const total = bundles.reduce((s, b) => s + b.potentialSaving, 0);
  return (
    <div style={{
      background: 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)',
      border: '1px solid rgba(99,102,241,0.28)',
      borderRadius: 10,
      padding: '12px 14px',
      display: 'flex', alignItems: 'flex-start', gap: 12,
    }}>
      <div style={{
        width: 28, height: 28, borderRadius: 7,
        background: '#FFFFFF', border: '1px solid rgba(99,102,241,0.28)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <Sparkles size={13} color={T.accent} strokeWidth={2} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12.5, color: '#3730A3', lineHeight: 1.55 }}>
          <strong style={{ color: '#312E81' }}>Bundle-Vorschlag:</strong>{' '}
          {bundles.length === 1 ? (
            <>{bundles[0].customerName} hat {bundles[0].labelCount} offene Labels — in einem Paket <strong>{fmtEur(bundles[0].potentialSaving)}</strong> sparen.</>
          ) : (
            <>{bundles.length} Kund:innen mit mehreren offenen Retouren — insgesamt <strong>{fmtEur(total)}</strong> und CO₂ sparen, wenn zusammengefasst.</>
          )}
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
          {bundles.slice(0, 3).map(b => (
            <span key={b.customerEmail} style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              fontSize: 11, color: '#4338CA',
              background: '#FFFFFF', border: '1px solid rgba(99,102,241,0.2)',
              padding: '2px 7px', borderRadius: 4,
            }}>
              {b.customerName}
              <span style={{ fontSize: 10, color: T.textMuted, fontVariantNumeric: 'tabular-nums' }}>
                {b.labelCount}× · {fmtEur(b.potentialSaving)}
              </span>
            </span>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        title="Vorschlag ausblenden"
        style={{
          width: 22, height: 22, border: 'none', borderRadius: 5,
          background: 'transparent', color: T.textFaint, cursor: 'pointer',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}
        onMouseEnter={(e) => { e.currentTarget.style.background = '#FFFFFF'; e.currentTarget.style.color = T.text; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = T.textFaint; }}
      >
        <XCircle size={12} />
      </button>
    </div>
  );
}

/* ============================================================
   Row Detail (expandable Tracking-Timeline + infos)
   ============================================================ */
function RowDetail({ label }) {
  return (
    <div style={{
      background: T.canvas,
      padding: '16px 20px 18px 60px',
      display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24,
      borderTop: `1px solid ${T.lineFaint}`,
    }}>
      {/* Timeline */}
      <div>
        <div style={{
          fontSize: 10.5, fontWeight: 600, color: T.textMuted,
          textTransform: 'uppercase', letterSpacing: '0.08em',
          marginBottom: 10,
        }}>
          Tracking-Verlauf
        </div>
        {(label.events && label.events.length > 0) ? (
          <div style={{ position: 'relative', paddingLeft: 16 }}>
            <div style={{
              position: 'absolute', left: 4, top: 6, bottom: 6,
              width: 1.5, background: T.lineFaint,
            }} />
            {label.events.slice().reverse().map((ev, i) => (
              <div key={i} style={{ position: 'relative', marginBottom: 10 }}>
                <span style={{
                  position: 'absolute', left: -16, top: 3,
                  width: 9, height: 9, borderRadius: '50%',
                  background: i === 0 ? T.accent : '#FFFFFF',
                  border: `2px solid ${i === 0 ? T.accent : T.textSoft}`,
                }} />
                <div style={{ fontSize: 12.5, color: T.text, fontWeight: 500 }}>{ev.label}</div>
                <div style={{ fontSize: 11, color: T.textMuted, marginTop: 1 }}>
                  {fmtRelativeTime(ev.ts)} · {ev.location}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ fontSize: 12, color: T.textFaint, fontStyle: 'italic' }}>
            Noch keine Tracking-Events.
          </div>
        )}
      </div>

      {/* Facts */}
      <div>
        <div style={{
          fontSize: 10.5, fontWeight: 600, color: T.textMuted,
          textTransform: 'uppercase', letterSpacing: '0.08em',
          marginBottom: 10,
        }}>
          Details
        </div>
        <FactRow icon={MapPin} label="Route" value={`${label.fromPlz} → ${label.toPlz}`} />
        <FactRow icon={Package} label="Gewicht" value={label.weightKg ? `${label.weightKg} kg` : '—'} />
        <FactRow icon={Euro}    label="Kosten"
          value={label.status === 'voided'
            ? <span style={{ color: '#10B981' }}>{fmtEur(label.originalCost || 0)} erstattet</span>
            : (label.costEstimated
                ? <span title="Geschätzt — finale Abrechnung folgt nach Zustellung">~{fmtEur(label.cost)}</span>
                : fmtEur(label.cost))} />
        <FactRow icon={Leaf}    label="CO₂" value={fmtCo2(label.co2)} accent="#047857" />
        {label.pickupDays != null && (
          <FactRow icon={Clock} label="Abgabe" value={`${label.pickupDays.toFixed(1)} Tage nach Erhalt`} />
        )}
        {label.voidReason && (
          <FactRow icon={XCircle} label="Stornogrund" value={label.voidReason} />
        )}

        {(label.dhlShipmentId || label.dhlRetoureId || label.dhlAccount || label.labelFormat) && (
          <div style={{
            marginTop: 12, paddingTop: 10,
            borderTop: `1px dashed ${T.lineFaint}`,
          }}>
            <div style={{
              fontSize: 10, fontWeight: 600, color: T.textMuted,
              textTransform: 'uppercase', letterSpacing: '0.08em',
              marginBottom: 6,
            }}>
              DHL
            </div>
            {label.dhlShipmentId && (
              <FactRow icon={Tag} label="Shipment-ID" value={
                <span style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 11.5 }}>
                  {label.dhlShipmentId}
                </span>
              } />
            )}
            {label.dhlRetoureId && (
              <FactRow icon={Tag} label="Retoure-ID" value={
                <span style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 11.5 }}>
                  {label.dhlRetoureId}
                </span>
              } />
            )}
            {label.dhlAccount && (
              <FactRow icon={Globe} label="Account" value={label.dhlAccount} />
            )}
            {label.labelFormat && (
              <FactRow icon={Download} label="Format" value={label.labelFormat} />
            )}
          </div>
        )}
        {label.warning && (
          <div style={{
            marginTop: 10, padding: '8px 10px',
            background: '#FFFBEB', border: '1px solid #FDE68A',
            borderRadius: 6, fontSize: 11.5, color: '#92400E',
            display: 'flex', alignItems: 'flex-start', gap: 6,
          }}>
            <AlertTriangle size={12} strokeWidth={2} color="#B45309" style={{ marginTop: 1, flexShrink: 0 }} />
            {label.warning}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   Resend Confirmation Modal
   — vor dem E-Mail-Versand Empfänger + optionale Kurznotiz bestätigen.
   Verhindert versehentlichen Versand bei bekannter Adress-Änderung.
   ============================================================ */
function ResendConfirmModal({ label, onCancel, onConfirm }) {
  const [note, setNote] = useState('');
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onCancel();
      if (e.key === 'Enter' && (e.target?.tagName !== 'TEXTAREA')) {
        e.preventDefault();
        onConfirm({ note });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [note, onCancel, onConfirm]);

  return (
    <div
      onClick={onCancel}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000, padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 460, maxWidth: '100%',
          background: '#FFFFFF', borderRadius: 12,
          boxShadow: '0 25px 50px -12px rgba(15,23,42,0.35)',
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: '18px 22px', borderBottom: `1px solid ${T.lineFaint}` }}>
          <div style={{ fontSize: 14.5, fontWeight: 600, color: T.text, letterSpacing: '-0.01em' }}>
            Label-Link an Kunden senden?
          </div>
          <div style={{ fontSize: 12.5, color: T.textMuted, marginTop: 4, lineHeight: 1.5 }}>
            Bestellung <strong style={{ color: T.text, fontVariantNumeric: 'tabular-nums' }}>#{label.orderNumber}</strong> — die E-Mail enthält den Download-Link des bestehenden Labels.
          </div>
        </div>

        <div style={{ padding: '16px 22px 4px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 500, color: T.textMuted, marginBottom: 4 }}>An</div>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '6px 10px', background: T.soft,
              border: `1px solid ${T.lineFaint}`, borderRadius: 6,
              fontSize: 13, color: T.text, fontFamily: 'ui-monospace, Menlo, monospace',
            }}>
              <Send size={11} strokeWidth={1.8} color={T.textMuted} />
              {label.customerEmail}
            </div>
          </div>
          <div>
            <label style={{
              display: 'block', fontSize: 11, fontWeight: 500, color: T.textMuted,
              marginBottom: 6,
            }}>
              Zusätzliche Notiz <span style={{ color: T.textFaint, fontWeight: 400 }}>(optional, wird der E-Mail angehängt)</span>
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="z. B. Neues Label nach Adresskorrektur — bitte dieses verwenden."
              style={{
                width: '100%', padding: '8px 10px', fontSize: 13, color: T.text,
                border: `1px solid ${T.line}`, borderRadius: 7,
                outline: 'none', resize: 'vertical', fontFamily: 'inherit',
                lineHeight: 1.5,
              }}
            />
          </div>
        </div>

        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
          gap: 8, padding: '14px 22px',
          background: T.canvas, borderTop: `1px solid ${T.lineFaint}`,
        }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              height: 32, padding: '0 14px', fontSize: 12.5, fontWeight: 500,
              color: T.textMuted, background: '#FFFFFF',
              border: `1px solid ${T.line}`, borderRadius: 6, cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            Abbrechen
          </button>
          <button
            type="button"
            onClick={() => onConfirm({ note })}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              height: 32, padding: '0 14px', fontSize: 12.5, fontWeight: 500,
              color: '#FFFFFF', background: T.accent,
              border: 'none', borderRadius: 6, cursor: 'pointer',
              boxShadow: '0 1px 2px rgba(99,102,241,0.25)',
              fontFamily: 'inherit',
              transition: 'background 120ms',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#4F46E5')}
            onMouseLeave={(e) => (e.currentTarget.style.background = T.accent)}
          >
            <Send size={13} strokeWidth={1.8} />
            E-Mail senden
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   Download-Format Picker
   — DHL-Labels kommen als PDF (Büro), ZPL (Thermaldrucker),
     PNG (Embed im Kunden-Portal). Power-User wählen bewusst.
   ============================================================ */
function DownloadFormatMenu({ onSelect, onClose }) {
  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 50 }} />
      <div
        style={{
          position: 'absolute', top: '100%', right: 0, marginTop: 4,
          background: '#FFFFFF', border: `1px solid ${T.line}`, borderRadius: 8,
          padding: 4, minWidth: 180, zIndex: 60,
          boxShadow: '0 8px 24px rgba(15,23,42,0.12)',
          display: 'flex', flexDirection: 'column',
        }}
      >
        {[
          { value: 'pdf', label: 'Als PDF', hint: 'Bürodrucker · Standard' },
          { value: 'zpl', label: 'Als ZPL', hint: 'Thermaldrucker · Zebra' },
          { value: 'png', label: 'Als PNG', hint: 'Vorschau · Einbettung' },
        ].map(opt => (
          <button
            key={opt.value}
            type="button"
            onClick={() => { onSelect(opt.value); onClose(); }}
            style={{
              textAlign: 'left', padding: '8px 10px', borderRadius: 5,
              border: 'none', background: 'transparent', cursor: 'pointer',
              transition: 'background 100ms', fontFamily: 'inherit',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = T.soft)}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <div style={{ fontSize: 12.5, fontWeight: 500, color: T.text }}>{opt.label}</div>
            <div style={{ fontSize: 11, color: T.textFaint, marginTop: 1 }}>{opt.hint}</div>
          </button>
        ))}
      </div>
    </>
  );
}

/* ============================================================
   Void Confirmation Modal
   — schützt vor versehentlicher Stornierung, da echte € fließen.
   — Stornogrund ist Pflicht (für spätere Analytics).
   ============================================================ */
function VoidConfirmModal({ items, onCancel, onConfirm }) {
  const [reason, setReason] = useState(VOID_REASONS[0].value);
  const [note, setNote] = useState('');
  const isBulk = items.length > 1;
  const totalRefund = items.reduce((s, l) => s + (l.cost || 0), 0);

  // Enter bestätigt, Esc schließt — analog zu den anderen Modalen.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onCancel();
      if (e.key === 'Enter' && !e.shiftKey && (e.target?.tagName !== 'TEXTAREA')) {
        e.preventDefault();
        onConfirm({ reason, note });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reason, note, onCancel, onConfirm]);

  return (
    <div
      onClick={onCancel}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000, padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 480, maxWidth: '100%',
          background: '#FFFFFF', borderRadius: 12,
          boxShadow: '0 25px 50px -12px rgba(15,23,42,0.35)',
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: '18px 22px', borderBottom: `1px solid ${T.lineFaint}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 30, height: 30, borderRadius: 8,
              background: '#FEF2F2', border: '1px solid #FECACA',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <AlertTriangle size={14} color="#B91C1C" strokeWidth={2} />
            </div>
            <div>
              <div style={{ fontSize: 14.5, fontWeight: 600, color: T.text, letterSpacing: '-0.01em' }}>
                {isBulk ? `${items.length} Labels stornieren?` : 'Label stornieren?'}
              </div>
              <div style={{ fontSize: 12.5, color: T.textMuted, marginTop: 2, lineHeight: 1.45 }}>
                {isBulk
                  ? `Beim Carrier stornieren und ${fmtEur(totalRefund)} erstatten lassen.`
                  : `Label #${items[0]?.orderNumber} wird beim Carrier storniert. ${fmtEur(totalRefund)} werden als Gutschrift auf dein nächstes Carrier-Invoice gesetzt.`}
              </div>
            </div>
          </div>
        </div>

        <div style={{ padding: '16px 22px 4px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {isBulk && (
            <div style={{
              padding: '10px 12px',
              background: T.soft, border: `1px solid ${T.lineFaint}`,
              borderRadius: 8, maxHeight: 160, overflowY: 'auto',
            }}>
              {items.map(l => (
                <div key={l.id} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  gap: 10, padding: '4px 0', fontSize: 12, color: T.textBody,
                }}>
                  <span style={{ fontVariantNumeric: 'tabular-nums' }}>#{l.orderNumber}</span>
                  <span style={{ color: T.textMuted, flex: 1, marginLeft: 10, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {l.customerName}
                  </span>
                  <span style={{ color: T.text, fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>
                    {fmtEur(l.cost)}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div>
            <label style={{
              display: 'block', fontSize: 11, fontWeight: 500, color: T.textMuted,
              marginBottom: 6, letterSpacing: '-0.005em',
            }}>
              Stornogrund
            </label>
            <NativeSelect value={reason} onChange={setReason}>
              {VOID_REASONS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </NativeSelect>
          </div>

          <div>
            <label style={{
              display: 'block', fontSize: 11, fontWeight: 500, color: T.textMuted,
              marginBottom: 6, letterSpacing: '-0.005em',
            }}>
              Notiz <span style={{ color: T.textFaint, fontWeight: 400 }}>(optional)</span>
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="z. B. Kunde hat Adresse korrigiert, neues Label folgt."
              style={{
                width: '100%', padding: '8px 10px', fontSize: 13, color: T.text,
                border: `1px solid ${T.line}`, borderRadius: 7,
                outline: 'none', resize: 'vertical', fontFamily: 'inherit',
                lineHeight: 1.5,
              }}
            />
          </div>
        </div>

        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
          gap: 8, padding: '14px 22px',
          background: T.canvas, borderTop: `1px solid ${T.lineFaint}`,
        }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              height: 32, padding: '0 14px', fontSize: 12.5, fontWeight: 500,
              color: T.textMuted, background: '#FFFFFF',
              border: `1px solid ${T.line}`, borderRadius: 6, cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            Abbrechen
          </button>
          <button
            type="button"
            onClick={() => onConfirm({ reason, note })}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              height: 32, padding: '0 14px', fontSize: 12.5, fontWeight: 500,
              color: '#FFFFFF', background: '#DC2626',
              border: 'none', borderRadius: 6, cursor: 'pointer',
              boxShadow: '0 1px 2px rgba(220,38,38,0.3)',
              fontFamily: 'inherit',
              transition: 'background 120ms',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#B91C1C')}
            onMouseLeave={(e) => (e.currentTarget.style.background = '#DC2626')}
          >
            <Trash2 size={13} strokeWidth={1.8} />
            Stornieren · {fmtEur(totalRefund)} erstatten
          </button>
        </div>
      </div>
    </div>
  );
}

function FactRow({ icon: Icon, label, value, accent }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '6px 0', fontSize: 12.5, color: T.textBody,
    }}>
      <Icon size={12} strokeWidth={1.8} color={T.textMuted} style={{ flexShrink: 0 }} />
      <span style={{ color: T.textMuted, minWidth: 70 }}>{label}</span>
      <span style={{ color: accent || T.text, fontWeight: 500 }}>{value}</span>
    </div>
  );
}

/* ============================================================
   MAIN PAGE
   ============================================================ */
const PROBLEM_STATUSES = new Set(['stuck', 'expired', 'error']);

export default function ReturnsLabels() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [carrierFilter, setCarrierFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('30d');
  const [onlyProblems, setOnlyProblems] = useState(false);
  const [selected, setSelected] = useState(new Set());
  const [expandedId, setExpandedId] = useState(null);
  const [bundleDismissed, setBundleDismissed] = useState(false);
  const [voidTarget, setVoidTarget] = useState(null); // Array<label> oder null
  const [resendTarget, setResendTarget] = useState(null); // label oder null
  // Test-Mode-Banner — echte Carrier-Credentials vs. Sandbox.
  // Sobald das Backend steht, kommt der Wert aus config/env.
  const [testMode] = useState(true); // Demo: bis Live-Carrier angebunden ist, läuft alles als Sandbox.

  // KPIs
  const kpis = useMemo(() => {
    const monthly = MOCK_LABELS.filter(l => (Date.now() - l.createdAt.getTime()) < 30 * 86400000);
    const totalCost = monthly.reduce((s, l) => s + (l.cost || 0), 0);
    const waste = monthly.filter(l => l.status === 'expired' || l.status === 'voided')
      .reduce((s, l) => s + (l.originalCost || l.cost || 0), 0);
    const wastePct = totalCost > 0 ? Math.round((waste / (totalCost + waste)) * 100) : 0;
    const delivered = monthly.filter(l => l.status === 'delivered' && l.pickupDays != null);
    const avgPickup = delivered.length
      ? (delivered.reduce((s, l) => s + l.pickupDays, 0) / delivered.length)
      : 0;
    const totalCo2 = monthly.reduce((s, l) => s + (l.co2 || 0), 0);
    return {
      count: monthly.length, cost: totalCost,
      waste, wastePct,
      avgPickup, co2: totalCo2,
    };
  }, []);

  // Attention
  const attention = useMemo(() => {
    const stuck = MOCK_LABELS.filter(l => l.status === 'stuck').length;
    const expiredList = MOCK_LABELS.filter(l => l.status === 'expired');
    const expired = {
      count: expiredList.length,
      euros: expiredList.reduce((s, l) => s + (l.cost || 0), 0),
      co2: expiredList.reduce((s, l) => s + (l.co2 || 0), 0),
    };
    const failed = MOCK_LABELS.filter(l => l.status === 'error').length;
    return { stuck, expired, failed };
  }, []);

  // Bundle suggestion: Kunden mit ≥2 "offenen" Labels (created/in_transit/stuck)
  const bundleSuggestions = useMemo(() => {
    const OPEN_STATES = new Set(['created', 'in_transit', 'stuck']);
    const byCustomer = {};
    MOCK_LABELS.forEach(l => {
      if (!OPEN_STATES.has(l.status)) return;
      const key = l.customerEmail;
      if (!byCustomer[key]) byCustomer[key] = { customerName: l.customerName, customerEmail: key, labels: [] };
      byCustomer[key].labels.push(l);
    });
    return Object.values(byCustomer)
      .filter(g => g.labels.length >= 2)
      .map(g => ({
        customerEmail: g.customerEmail,
        customerName: g.customerName,
        labelCount: g.labels.length,
        // Wenn sie in einem Paket kämen: 1× Versandkosten statt n × Versandkosten
        potentialSaving: g.labels.reduce((s, l) => s + (l.cost || 0), 0) - (g.labels[0].cost || 0),
      }));
  }, []);

  // Filtered list
  const filtered = useMemo(() => {
    let list = MOCK_LABELS;
    if (onlyProblems) list = list.filter(l => PROBLEM_STATUSES.has(l.status));
    if (statusFilter !== 'all') list = list.filter(l => l.status === statusFilter);
    if (carrierFilter !== 'all') list = list.filter(l => l.carrier === carrierFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(l =>
        l.orderNumber?.toLowerCase().includes(q) ||
        l.customerName?.toLowerCase().includes(q) ||
        l.customerEmail?.toLowerCase().includes(q) ||
        l.tracking?.toLowerCase().includes(q)
      );
    }
    // Date filter: "30d" limits to last 30 days; default shows everything
    if (dateFilter && dateFilter !== 'all') {
      const presetDays = { today: 0, yesterday: 1, '7d': 7, '30d': 30, '90d': 90, '180d': 180, '365d': 365 };
      const days = presetDays[dateFilter];
      if (days != null) {
        const cutoff = Date.now() - days * 86400000;
        list = list.filter(l => l.createdAt.getTime() >= cutoff);
      }
    }
    return list;
  }, [search, statusFilter, carrierFilter, dateFilter, onlyProblems]);

  const toggleSelect = useCallback((id) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);
  const allFilteredSelected = filtered.length > 0 && filtered.every(l => selected.has(l.id));
  const toggleAll = () => {
    if (allFilteredSelected) setSelected(new Set());
    else setSelected(new Set(filtered.map(l => l.id)));
  };

  const handleDownload = (label, format = 'pdf') => {
    toast.success(`Label #${label.orderNumber} als ${format.toUpperCase()} heruntergeladen`);
  };
  const handleResend  = (label) => { setResendTarget(label); };
  const confirmResend = useCallback(({ note }) => {
    const label = resendTarget;
    setResendTarget(null);
    if (!label) return;
    toast.success(
      `Label-Link an ${label.customerEmail} gesendet`,
      note ? { description: `Mit Notiz: „${note.slice(0, 80)}${note.length > 80 ? '…' : ''}"` } : undefined
    );
  }, [resendTarget]);
  const handleTrack   = (label) => {
    const urls = {
      dhl: `https://www.dhl.de/de/privatkunden/pakete-empfangen/verfolgen.html?piececode=${label.tracking}`,
      hermes: `https://tracking.hermesworld.com/?TrackID=${label.tracking}`,
      dpd: `https://tracking.dpd.de/parcelstatus?query=${label.tracking}`,
    };
    window.open(urls[label.carrier] || '#', '_blank');
  };
  // Void öffnet IMMER ein Confirm-Modal (nie Sofort-Aktion) —
  // bei echten Geld-Operationen darf kein Fehl-Klick durchgehen.
  const handleVoid = (label) => { setVoidTarget([label]); };

  // Bulk-Storno filtert automatisch auf stornierbare Labels
  // (nur `created`). Falls nach Filterung nichts übrig ist → Hint statt Modal.
  const bulkVoid = () => {
    const voidable = MOCK_LABELS.filter(l => selected.has(l.id) && VOIDABLE_STATUSES.has(l.status));
    if (voidable.length === 0) {
      toast.info('Keine der ausgewählten Zeilen ist mehr stornierbar (nur Status „Erstellt" kann zurückgenommen werden).');
      return;
    }
    const skipped = selected.size - voidable.length;
    setVoidTarget(voidable);
    if (skipped > 0) {
      toast.info(`${skipped} Label${skipped === 1 ? '' : 's'} bereits in Versand oder geliefert — werden übersprungen.`);
    }
  };

  // Nach Bestätigung: „löschen" + Undo-Toast mit 5-Sek-Fenster.
  // Im Demo bleiben die Labels im State — wir simulieren nur die UX.
  const confirmVoid = useCallback(({ reason, note }) => {
    const items = voidTarget || [];
    const sum = items.reduce((s, l) => s + (l.cost || 0), 0);
    const ids = items.map(l => l.id);
    setVoidTarget(null);
    setSelected(prev => {
      const next = new Set(prev);
      ids.forEach(id => next.delete(id));
      return next;
    });
    // Undo-Fenster — Standard wie Gmail/Stripe.
    toast.success(
      items.length > 1
        ? `${items.length} Labels storniert · ${fmtEur(sum)} erstattet`
        : `Label #${items[0]?.orderNumber} storniert · ${fmtEur(sum)} erstattet`,
      {
        duration: 5000,
        action: {
          label: 'Rückgängig',
          onClick: () => toast.success('Storno rückgängig gemacht — Label wieder aktiv'),
        },
        description: reason ? `Grund: ${VOID_REASONS.find(r => r.value === reason)?.label}${note ? ` · ${note}` : ''}` : undefined,
      }
    );
  }, [voidTarget]);

  const bulkPrint = () => {
    toast.success(`${selected.size} Labels als Bulk-PDF generiert`);
    setSelected(new Set());
  };
  const bulkResend = () => {
    toast.success(`${selected.size} Label-Links neu an Kunden gesendet`);
    setSelected(new Set());
  };

  // Keyboard-Shortcuts für Power-User:
  //  Del      — Void-Dialog für Selection (wenn stornierbar)
  //  Esc      — schließt Modals (wird in den Modals selbst behandelt)
  //  Cmd+A    — Select-All der gefilterten Zeilen
  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (voidTarget || resendTarget) return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selected.size === 0) return;
        e.preventDefault();
        bulkVoid();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'a') {
        e.preventDefault();
        setSelected(new Set(filtered.map(l => l.id)));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, filtered, voidTarget, resendTarget]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Test-Mode-Banner — klare Kennzeichnung solange Sandbox-Credentials aktiv sind */}
      {testMode && (
        <div style={{
          background: '#FFFBEB',
          border: '1px solid #FDE68A',
          borderRadius: 10,
          padding: '8px 14px',
          display: 'flex', alignItems: 'center', gap: 10,
          fontSize: 12, color: '#78350F',
        }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            fontSize: 10, fontWeight: 700, color: '#92400E',
            textTransform: 'uppercase', letterSpacing: '0.08em',
            background: '#FEF3C7', padding: '2px 7px', borderRadius: 4,
          }}>
            Sandbox
          </span>
          <span style={{ flex: 1, lineHeight: 1.45 }}>
            Test-Modus aktiv. Labels werden beim DHL-Sandbox generiert — keine echten Kosten, keine Zustellung.
          </span>
          <a
            href="/Integrations?integration=dhl"
            style={{
              fontSize: 12, fontWeight: 500, color: '#78350F',
              textDecoration: 'underline', textDecorationColor: '#FDE68A',
            }}
          >
            Produktion einrichten
          </a>
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ minWidth: 0 }}>
          <h1 style={{ fontSize: 24, fontWeight: 600, color: T.text, margin: 0, letterSpacing: '-0.01em' }}>
            Versandlabels
          </h1>
          <p style={{ fontSize: 13.5, color: T.textMuted, margin: '6px 0 0', maxWidth: 640, lineHeight: 1.5 }}>
            Alle generierten Retourenlabels — Status, Tracking, Kosten und CO₂ in einer Übersicht.
          </p>
        </div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <ResolvieDatePicker value={dateFilter} onChange={setDateFilter} clearValue="all" clearLabel="Zeitraum" />
          <button
            type="button"
            onClick={() => toast.success('Daten aktualisiert')}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 7,
              height: 36, padding: '0 12px',
              fontSize: 13, fontWeight: 500, color: '#374151',
              background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 8,
              cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0,
              transition: 'background 120ms',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#F9FAFB')}
            onMouseLeave={(e) => (e.currentTarget.style.background = '#FFFFFF')}
          >
            <RefreshCw size={14} strokeWidth={1.8} color="#6B7280" />
            Aktualisieren
          </button>
        </div>
      </div>

      {/* Attention + Bundle */}
      <AttentionBanner
        stuck={attention.stuck}
        expired={attention.expired}
        failed={attention.failed}
        onFilterToProblems={() => setOnlyProblems(true)}
      />
      {!bundleDismissed && (
        <BundleSuggestionCard bundles={bundleSuggestions} onDismiss={() => setBundleDismissed(true)} />
      )}

      {/* KPI strip */}
      <div style={{
        display: 'flex', padding: '14px 18px', gap: 0,
        background: T.surface, border: `1px solid ${T.line}`, borderRadius: 12,
        boxShadow: '0 1px 2px rgba(15,23,42,0.02)',
      }}>
        <KpiCard label="Labels (30 Tage)" value={kpis.count} sub={`≈ ${Math.round(kpis.count/30*100)/100} pro Tag`} trend="flat" isFirst />
        <KpiCard label="Kosten" value={fmtEur(kpis.cost)} sub={`Prognose Monat: ${fmtEur(kpis.cost * 30/25)}`} trend="flat" />
        <KpiCard label="Verschwendung" value={fmtEur(kpis.waste)} sub={`${kpis.wastePct}% der Ausgaben · abgelaufen + storniert`} trend={kpis.wastePct > 10 ? 'up' : 'down'} />
        <KpiCard label="Ø Abgabe-Dauer" value={`${kpis.avgPickup.toFixed(1)} T`} sub="Zeit vom Label-Erhalt bis Aufgabe" trend="down" isLast />
      </div>

      {/* Filter toolbar */}
      <div style={{
        background: T.surface, border: `1px solid ${T.line}`, borderRadius: 12,
        boxShadow: '0 1px 2px rgba(15,23,42,0.02)',
        padding: '10px 12px',
        display: 'flex', flexDirection: 'column', gap: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', width: 300, flexShrink: 0 }}>
            <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: T.textFaint }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Bestellung, Kunde oder Tracking suchen…"
              style={{
                width: '100%', padding: '8px 12px 8px 34px', fontSize: 13,
                border: `1px solid ${T.line}`, borderRadius: 8, background: '#FFFFFF',
                outline: 'none', color: T.text,
              }}
            />
          </div>

          <NativeSelect value={statusFilter} onChange={setStatusFilter}>
            <option value="all">Alle Status</option>
            {Object.entries(STATUS_CFG).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </NativeSelect>

          <NativeSelect value={carrierFilter} onChange={setCarrierFilter}>
            <option value="all">Alle Carrier</option>
            {Object.entries(CARRIER_CFG).map(([k, v]) => (
              <option key={k} value={k}>{v.name}</option>
            ))}
          </NativeSelect>

          {onlyProblems && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              height: 36, padding: '0 10px',
              fontSize: 12, fontWeight: 500, color: '#78350F',
              background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 8,
            }}>
              Nur Probleme
              <button
                type="button"
                onClick={() => setOnlyProblems(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: '#92400E' }}
              >
                <XCircle size={13} strokeWidth={2} />
              </button>
            </span>
          )}

          <div style={{ flex: 1 }} />

          <span style={{ fontSize: 12, color: T.textMuted }}>
            {filtered.length} von {MOCK_LABELS.length}
          </span>
        </div>

        {/* Bulk actions */}
        {selected.size > 0 && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '8px 12px', background: '#EEF2FF',
            border: '1px solid rgba(99,102,241,0.24)', borderRadius: 8,
          }}>
            <span style={{ fontSize: 12, fontWeight: 500, color: '#4338CA', flex: 1 }}>
              {selected.size} ausgewählt
            </span>
            <BulkBtn icon={Printer} label={`Drucken (${selected.size})`} onClick={bulkPrint} primary />
            <BulkBtn icon={Send} label="Erneut senden" onClick={bulkResend} />
            <BulkBtn icon={Trash2} label="Stornieren" onClick={bulkVoid} danger />
            <button
              type="button"
              onClick={() => setSelected(new Set())}
              style={{
                fontSize: 12, color: T.textMuted, background: 'transparent',
                border: 'none', cursor: 'pointer', padding: '4px 8px',
              }}
            >
              Auswahl löschen
            </button>
          </div>
        )}
      </div>

      {/* Table */}
      <div style={{
        background: T.surface, border: `1px solid ${T.line}`, borderRadius: 12,
        boxShadow: '0 1px 2px rgba(15,23,42,0.02)', overflow: 'hidden',
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: T.canvas }}>
              <Th style={{ width: 36, paddingLeft: 16, paddingRight: 0 }}>
                <input
                  type="checkbox"
                  checked={allFilteredSelected}
                  onChange={toggleAll}
                  style={{ cursor: 'pointer' }}
                />
              </Th>
              <Th style={{ width: 24 }} />
              <Th>Bestellung</Th>
              <Th>Kunde</Th>
              <Th>Carrier · Tracking</Th>
              <Th>Status</Th>
              <Th>Erstellt</Th>
              <Th style={{ textAlign: 'right' }}>Kosten</Th>
              <Th style={{ textAlign: 'right' }}>CO₂</Th>
              <Th style={{ width: 160, textAlign: 'right', paddingRight: 12 }}>Aktionen</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={10} style={{ padding: 48, textAlign: 'center', color: T.textFaint, fontSize: 13 }}>
                  Keine Labels gefunden.
                </td>
              </tr>
            ) : filtered.map((label) => (
              <React.Fragment key={label.id}>
                <LabelRow
                  label={label}
                  selected={selected.has(label.id)}
                  expanded={expandedId === label.id}
                  onToggleSelect={() => toggleSelect(label.id)}
                  onExpand={() => setExpandedId(prev => prev === label.id ? null : label.id)}
                  onDownload={(fmt) => handleDownload(label, fmt)}
                  onResend={() => handleResend(label)}
                  onTrack={() => handleTrack(label)}
                  onVoid={() => handleVoid(label)}
                />
                {expandedId === label.id && (
                  <tr>
                    <td colSpan={10} style={{ padding: 0 }}>
                      <RowDetail label={label} />
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {voidTarget && (
        <VoidConfirmModal
          items={voidTarget}
          onCancel={() => setVoidTarget(null)}
          onConfirm={confirmVoid}
        />
      )}

      {resendTarget && (
        <ResendConfirmModal
          label={resendTarget}
          onCancel={() => setResendTarget(null)}
          onConfirm={confirmResend}
        />
      )}
    </div>
  );
}

/* ============================================================
   Row
   ============================================================ */
function LabelRow({ label, selected, expanded, onToggleSelect, onExpand, onDownload, onResend, onTrack, onVoid }) {
  const problem = PROBLEM_STATUSES.has(label.status);
  const [formatMenuOpen, setFormatMenuOpen] = useState(false);
  return (
    <tr
      onClick={onExpand}
      onMouseEnter={(e) => (e.currentTarget.style.background = T.canvas)}
      onMouseLeave={(e) => (e.currentTarget.style.background = selected ? '#EEF2FF' : '#FFFFFF')}
      style={{
        cursor: 'pointer',
        background: selected ? '#EEF2FF' : '#FFFFFF',
        borderBottom: `1px solid ${T.lineFaint}`,
        borderLeft: problem ? '3px solid #F59E0B' : '3px solid transparent',
        transition: 'background 100ms',
      }}
    >
      <Td style={{ width: 36, paddingLeft: 16, paddingRight: 0 }} onClick={(e) => e.stopPropagation()}>
        <input type="checkbox" checked={selected} onChange={onToggleSelect} style={{ cursor: 'pointer' }} />
      </Td>
      <Td style={{ width: 24, color: T.textFaint }}>
        {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </Td>
      <Td>
        <span style={{ color: T.accent, fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>#{label.orderNumber}</span>
      </Td>
      <Td>
        <div style={{ display: 'inline-flex', alignItems: 'center' }}>
          <div>
            <div style={{ fontWeight: 500, color: T.text }}>{label.customerName}</div>
            <div style={{ fontSize: 12, color: T.textFaint, marginTop: 1 }}>{label.customerEmail}</div>
          </div>
          <CustomerHeatDot count={label.customerReturnCount30d} />
        </div>
      </Td>
      <Td><CarrierCell carrier={label.carrier} tracking={label.tracking} /></Td>
      <Td>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <StatusChip status={label.status} />
          {(() => {
            const days = daysUntilExpiry(label);
            if (days == null) return null;
            if (!VOIDABLE_STATUSES.has(label.status) && label.status !== 'in_transit') return null;
            if (days > 5) return null;
            const critical = days <= 2;
            return (
              <span
                title={`Läuft ab am ${new Date(label.expiresAt).toLocaleDateString('de-DE')}`}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 3,
                  fontSize: 10, fontWeight: 600,
                  color: critical ? '#9A3412' : '#92400E',
                  background: critical ? '#FEF2F2' : '#FFFBEB',
                  border: `1px solid ${critical ? '#FECACA' : '#FDE68A'}`,
                  padding: '1px 5px', borderRadius: 4,
                }}
              >
                <Clock size={9} strokeWidth={2.2} />
                {days <= 0 ? 'heute' : `${days} T`}
              </span>
            );
          })()}
        </div>
      </Td>
      <Td style={{ color: T.textMuted, fontVariantNumeric: 'tabular-nums' }}>
        {fmtRelativeTime(label.createdAt)}
      </Td>
      <Td style={{ textAlign: 'right', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>
        {label.status === 'voided' ? (
          <span style={{ color: T.textFaint, textDecoration: 'line-through' }}>{fmtEur(label.originalCost || 0)}</span>
        ) : label.costEstimated ? (
          <span title="Geschätzt — finale Abrechnung folgt nach Zustellung">~{fmtEur(label.cost)}</span>
        ) : (
          fmtEur(label.cost)
        )}
      </Td>
      <Td style={{ textAlign: 'right', color: T.textMuted, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <Leaf size={11} strokeWidth={1.8} color="#10B981" />
          {fmtCo2(label.co2)}
        </span>
      </Td>
      <Td style={{ width: 160, textAlign: 'right', paddingRight: 12 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'inline-flex', gap: 2, justifyContent: 'flex-end' }}>
          <div style={{ position: 'relative' }}>
            <IconBtn
              icon={Download}
              title="Herunterladen (PDF / ZPL / PNG)"
              onClick={() => setFormatMenuOpen(o => !o)}
            />
            {formatMenuOpen && (
              <DownloadFormatMenu
                onSelect={(fmt) => onDownload(fmt)}
                onClose={() => setFormatMenuOpen(false)}
              />
            )}
          </div>
          <IconBtn icon={Send} title="An Kunden senden" onClick={onResend} />
          <IconBtn icon={Globe} title="Beim Carrier tracken" onClick={onTrack} />
          {VOIDABLE_STATUSES.has(label.status) && (
            <IconBtn icon={Trash2} title="Label stornieren" onClick={onVoid} danger />
          )}
          <IconBtn icon={MoreHorizontal} title="Mehr Aktionen" onClick={() => toast.info('Mehr Aktionen — Demo')} />
        </div>
      </Td>
    </tr>
  );
}

/* ============================================================
   Tiny helpers
   ============================================================ */
const TH_STYLE = {
  padding: '11px 16px', textAlign: 'left', fontSize: 10.5, fontWeight: 600,
  color: T.textMuted, textTransform: 'uppercase', letterSpacing: '0.08em',
  borderBottom: `1px solid ${T.line}`, whiteSpace: 'nowrap',
};
const TD_STYLE = {
  padding: '14px 16px', fontSize: 13, color: T.text,
  verticalAlign: 'middle',
};

function Th({ children, style }) { return <th style={{ ...TH_STYLE, ...style }}>{children}</th>; }
function Td({ children, style, onClick }) { return <td style={{ ...TD_STYLE, ...style }} onClick={onClick}>{children}</td>; }

function NativeSelect({ value, onChange, children }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        height: 36, padding: '0 28px 0 12px', fontSize: 13,
        border: `1px solid ${T.line}`, borderRadius: 8, background: '#FFFFFF',
        color: T.text, cursor: 'pointer', outline: 'none',
        appearance: 'none',
        backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%2394A3B8\' stroke-width=\'2\'%3E%3Cpath d=\'M6 9l6 6 6-6\'/%3E%3C/svg%3E")',
        backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center', backgroundSize: '12px',
        fontFamily: 'inherit',
      }}
    >
      {children}
    </select>
  );
}

function BulkBtn({ icon: Icon, label, onClick, primary, danger }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        height: 28, padding: '0 10px',
        fontSize: 12, fontWeight: 500,
        color: danger ? '#B91C1C' : primary ? '#FFFFFF' : '#334155',
        background: danger ? '#FFFFFF' : primary ? T.accent : '#FFFFFF',
        border: `1px solid ${danger ? '#FECACA' : primary ? T.accent : T.line}`,
        borderRadius: 6, cursor: 'pointer',
        transition: 'background 120ms, color 120ms, border-color 120ms',
      }}
      onMouseEnter={(e) => {
        if (primary) e.currentTarget.style.background = '#4F46E5';
        else if (danger) { e.currentTarget.style.background = '#FEF2F2'; e.currentTarget.style.color = '#991B1B'; }
        else e.currentTarget.style.background = '#F8FAFC';
      }}
      onMouseLeave={(e) => {
        if (primary) e.currentTarget.style.background = T.accent;
        else if (danger) { e.currentTarget.style.background = '#FFFFFF'; e.currentTarget.style.color = '#B91C1C'; }
        else e.currentTarget.style.background = '#FFFFFF';
      }}
    >
      <Icon size={12} strokeWidth={1.8} />
      {label}
    </button>
  );
}
