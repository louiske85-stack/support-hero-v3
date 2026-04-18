import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ReturnsSubTabs from '@/components/returns/ReturnsSubTabs';
import ResolvieDatePicker from '@/components/dashboard/ResolvieDatePicker';
import { ArrowUpRight, ArrowDownRight, Download, Info } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Line,
  ReferenceDot,
} from 'recharts';

/* ============================================================
   DESIGN TOKENS
   ============================================================ */

// Monochrome first — grayscale dominates, one violet accent, per STYLE.md
const C = {
  text:      '#1A1F36',
  textMuted: '#6B7280',
  textFaint: '#94A3B8',
  line:      '#E5E7EB',
  lineFaint: '#F1F5F9',
  surface:   '#FFFFFF',
  canvasSoft:'#FAFBFC',
  accent:    '#6366F1', // single accent — use sparingly
  accentSoft:'#EEF2FF',
};

const tab = { fontVariantNumeric: 'tabular-nums' };

/* ============================================================
   MOCK DATA
   ============================================================ */

const PERIOD = 'April 2026';

const MOCK = {
  globalKpis: [
    { id: 'returns',  label: 'Retouren',           value: '247',      delta: '9 % mehr',      sign: 'up' },
    { id: 'rate',     label: 'Retourenquote',      value: '4,2 %',    delta: '0,8 % weniger', sign: 'down' },
    { id: 'volume',   label: 'Erstattungsvolumen', value: '12.450 €', delta: '12,3 % mehr',   sign: 'up' },
    { id: 'approval', label: 'Genehmigungsquote',  value: '88,3 %',   delta: '1,4 % mehr',    sign: 'up' },
    { id: 'duration', label: 'Ø Bearbeitungszeit', value: '1,8 Tage', delta: '0,3 Tage kürzer', sign: 'down' },
  ],

  // Overview
  timeline: [
    { date: '1.',  returns: 8,  prev_returns: 7,  volume: 420,  prev_volume: 390,  rate: 4.1, prev_rate: 4.9, anomaly: false },
    { date: '4.',  returns: 10, prev_returns: 9,  volume: 510,  prev_volume: 460,  rate: 4.3, prev_rate: 5.0, anomaly: false },
    { date: '7.',  returns: 12, prev_returns: 10, volume: 620,  prev_volume: 500,  rate: 4.2, prev_rate: 5.1, anomaly: false },
    { date: '10.', returns: 9,  prev_returns: 11, volume: 470,  prev_volume: 540,  rate: 4.0, prev_rate: 5.2, anomaly: false },
    { date: '13.', returns: 22, prev_returns: 12, volume: 1180, prev_volume: 610,  rate: 5.8, prev_rate: 5.0, anomaly: true  },
    { date: '16.', returns: 11, prev_returns: 10, volume: 560,  prev_volume: 510,  rate: 4.1, prev_rate: 5.0, anomaly: false },
    { date: '19.', returns: 9,  prev_returns: 11, volume: 450,  prev_volume: 540,  rate: 3.9, prev_rate: 5.0, anomaly: false },
    { date: '22.', returns: 13, prev_returns: 11, volume: 650,  prev_volume: 550,  rate: 4.3, prev_rate: 4.9, anomaly: false },
    { date: '25.', returns: 11, prev_returns: 9,  volume: 560,  prev_volume: 460,  rate: 4.2, prev_rate: 4.8, anomaly: false },
    { date: '28.', returns: 10, prev_returns: 10, volume: 520,  prev_volume: 500,  rate: 4.2, prev_rate: 4.9, anomaly: false },
  ],
  decisions: [
    { label: 'Erstattet',  value: 156, share: 63 },
    { label: 'Umtausch',   value: 52,  share: 21 },
    { label: 'Gutschrift', value: 27,  share: 11 },
    { label: 'Behalten',   value: 12,  share: 5  },
  ],
  topProducts: [
    { sku: 'TS-BLK-001', title: 'Basic T-Shirt Schwarz', category: 'Shirts',  count: 32, share: 13, trend: 'up',   trendPct: '+340 %',
      image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=120&h=120&fit=crop' },
    { sku: 'JN-BLU-032', title: 'Slim Fit Jeans Blue',   category: 'Hosen',   count: 28, share: 11, trend: 'up',   trendPct: '+42 %',
      image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=120&h=120&fit=crop' },
    { sku: 'SN-WHT-045', title: 'Sneaker Classic White', category: 'Schuhe',  count: 24, share: 9,  trend: 'flat', trendPct: '±0 %',
      image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=120&h=120&fit=crop' },
    { sku: 'HD-GRY-012', title: 'Hoodie Oversized Grey', category: 'Hoodies', count: 19, share: 8,  trend: 'down', trendPct: '−18 %',
      image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=120&h=120&fit=crop' },
    { sku: 'DR-FLR-089', title: 'Summer Dress Floral',   category: 'Kleider', count: 15, share: 6,  trend: 'up',   trendPct: '+12 %',
      image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=120&h=120&fit=crop' },
  ],
  topReasons: [
    { label: 'Passt nicht / Falsche Größe', count: 89, share: 36, trend: 'up' },
    { label: 'Gefällt nicht',               count: 52, share: 21, trend: 'flat' },
    { label: 'Qualität entspricht nicht',   count: 38, share: 15, trend: 'up' },
    { label: 'Falscher Artikel geliefert',  count: 27, share: 11, trend: 'down' },
    { label: 'Defekt oder beschädigt',      count: 24, share: 10, trend: 'flat' },
    { label: 'Sonstiges',                   count: 17, share: 7,  trend: 'flat' },
  ],

  // LCO / Partial Refund
  lco: {
    funnel: {
      returns: 247,
      shown: 184,
      accepted: 112,
      savings: 3810,
      avgPerReturn: 15.43,
    },
    acceptanceTrend: [
      { date: '1.',  shown: 14, accepted: 7  },
      { date: '4.',  shown: 18, accepted: 10 },
      { date: '7.',  shown: 22, accepted: 12 },
      { date: '10.', shown: 16, accepted: 10 },
      { date: '13.', shown: 28, accepted: 17 },
      { date: '16.', shown: 20, accepted: 14 },
      { date: '19.', shown: 18, accepted: 11 },
      { date: '22.', shown: 24, accepted: 15 },
      { date: '25.', shown: 22, accepted: 14 },
      { date: '28.', shown: 2,  accepted: 2  },
    ],
    buckets: [
      { bucket: '5–10 %',  offers: 42, accepted: 31, acceptRate: 74 },
      { bucket: '10–15 %', offers: 58, accepted: 41, acceptRate: 71 },
      { bucket: '15–20 %', offers: 46, accepted: 26, acceptRate: 57 },
      { bucket: '20–25 %', offers: 38, accepted: 14, acceptRate: 37 },
    ],
    byCustomerType: [
      { type: 'Neukunden', offered: 92, accepted: 58, rate: 63 },
      { type: 'Bestandskunden', offered: 92, accepted: 54, rate: 59 },
    ],
  },

  // Operations
  operations: {
    kpis: [
      { id: 'avgTime',    label: 'Ø Bearbeitungszeit',    value: '1,8 Tage', delta: '0,3 Tage kürzer', sign: 'down', sub: 'Median: 1,5 Tage' },
      { id: 'shipReceive', label: 'Versand → Eingang',    value: '3,2 Tage', delta: '0,1 Tage länger', sign: 'up', sub: '198 Pakete' },
      { id: 'receiveRefund', label: 'Eingang → Erstattung', value: '0,9 Tage', delta: '0,4 Tage kürzer', sign: 'down', sub: '156 erstattet' },
      { id: 'ageOpen',    label: 'Ø Alter offener',       value: '4,2 Tage', delta: '1,1 Tage kürzer', sign: 'down', sub: '12 offen' },
    ],
    sla: [
      { label: '≤ 3 Tage erledigt',  pct: 72 },
      { label: '≤ 7 Tage erledigt',  pct: 94 },
      { label: '≤ 14 Tage erledigt', pct: 99 },
    ],
    ageDistribution: [
      { bucket: '0–3 Tage',  count: 6 },
      { bucket: '4–7 Tage',  count: 3 },
      { bucket: '8–14 Tage', count: 2 },
      { bucket: '> 14 Tage', count: 1 },
    ],
    bottlenecks: [
      { stage: 'Genehmigung',        avgDays: 1.4, count: 8, severity: 'ok' },
      { stage: 'Kunde sendet Paket', avgDays: 3.8, count: 12, severity: 'mid' },
      { stage: 'Eingangsprüfung',    avgDays: 0.8, count: 5, severity: 'ok' },
      { stage: 'Erstattung/Umbuchung', avgDays: 0.9, count: 3, severity: 'ok' },
    ],
  },

  // Customers
  customers: {
    kpis: [
      { id: 'totalCustomers',  label: 'Kunden mit Retouren',  value: '198',     delta: '8,2 % mehr',       sign: 'up', sub: 'eindeutige Käufer' },
      { id: 'avgPerCustomer',  label: 'Ø Retouren / Kunde',   value: '1,25',    delta: '0,05 mehr',        sign: 'up', sub: 'pro Kopf' },
      { id: 'avgVolume',       label: 'Ø Volumen / Kunde',    value: '62,88 €', delta: '4,10 € mehr',      sign: 'up', sub: 'pro Kunde erstattet' },
      { id: 'serialReturners', label: 'Serial Returners',     value: '14',      delta: '3 mehr',           sign: 'up', sub: 'Kunden mit 3+ Retouren' },
    ],
    segmentation: [
      { type: 'Neukunden',     count: 138, share: 70 },
      { type: 'Bestandskunden', count: 60,  share: 30 },
    ],
    frequency: [
      { returns: '1',   customers: 156 },
      { returns: '2',   customers: 28 },
      { returns: '3',   customers: 10 },
      { returns: '4+',  customers: 4 },
    ],
    serialReturners: [
      { name: 'Sarah Becker',  email: 'sarah.b@example.com', returns: 7, volume: 620, lastDate: '2026-04-22' },
      { name: 'Tim Gerhardt',  email: 'tim.g@example.com',   returns: 5, volume: 410, lastDate: '2026-04-18' },
      { name: 'Jana Müller',   email: 'jana.m@example.com',  returns: 4, volume: 290, lastDate: '2026-04-14' },
      { name: 'Paul Wagner',   email: 'paul.w@example.com',  returns: 4, volume: 380, lastDate: '2026-04-11' },
      { name: 'Mia Schulz',    email: 'mia.s@example.com',   returns: 3, volume: 210, lastDate: '2026-04-09' },
    ],
  },

  // Products
  products: {
    kpis: [
      { id: 'sizeIssues',    label: 'Größen-Probleme',     value: '89',  delta: '12 mehr', sign: 'up', sub: 'mit Passform-Feedback' },
      { id: 'qualityIssues', label: 'Qualitäts-Probleme',  value: '38',  delta: '8 mehr',  sign: 'up', sub: 'mit Defekt-Meldung' },
      { id: 'uniqueProducts', label: 'Betroffene Produkte', value: '64',  delta: '4 mehr',  sign: 'up', sub: 'verschiedene Artikel' },
    ],
    sizeHotspots: [
      { sku: 'TS-BLK-001', title: 'Basic T-Shirt Schwarz',   category: 'Shirts', count: 28,
        image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=120&h=120&fit=crop',
        note: 'Fällt eine Nummer kleiner aus' },
      { sku: 'JN-BLU-032', title: 'Slim Fit Jeans Blue',     category: 'Hosen',  count: 22,
        image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=120&h=120&fit=crop',
        note: 'In der Taille zu eng' },
      { sku: 'DR-FLR-089', title: 'Summer Dress Floral',     category: 'Kleider', count: 14,
        image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=120&h=120&fit=crop',
        note: 'Länge kürzer als beschrieben' },
    ],
    qualityHotspots: [
      { sku: 'SN-WHT-045', title: 'Sneaker Classic White',   category: 'Schuhe',  count: 12,
        image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=120&h=120&fit=crop',
        note: 'Sohle löst sich nach wenigen Tagen' },
      { sku: 'HD-GRY-012', title: 'Hoodie Oversized Grey',   category: 'Hoodies', count: 9,
        image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=120&h=120&fit=crop',
        note: 'Pilling nach erstem Waschgang' },
    ],
  },
};

/* ============================================================
   EXPORT UTILITY
   ============================================================ */

function toCsvCell(v) {
  if (v == null) return '';
  const s = String(v);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function buildCsv() {
  const L = [];
  L.push(`Retouren-Analytics · ${PERIOD}`);
  L.push(`Exportiert: ${new Date().toLocaleString('de-DE')}`);
  L.push('');
  L.push('Kennzahlen');
  L.push(['Kennzahl', 'Wert', 'Delta'].map(toCsvCell).join(','));
  MOCK.globalKpis.forEach((k) => L.push([k.label, k.value, k.delta].map(toCsvCell).join(',')));
  L.push('');
  L.push('Verlauf');
  L.push(['Datum','Retouren','Vorperiode','Volumen EUR','Vorperiode EUR','Quote %','Vorperiode %'].join(','));
  MOCK.timeline.forEach((d) => L.push([d.date, d.returns, d.prev_returns, d.volume, d.prev_volume, d.rate, d.prev_rate].join(',')));
  L.push('');
  L.push('Entscheidungen');
  L.push(['Entscheidung','Anzahl','Anteil %'].join(','));
  MOCK.decisions.forEach((d) => L.push([d.label, d.value, d.share].map(toCsvCell).join(',')));
  L.push('');
  L.push('Top Produkte');
  L.push(['Rang','Produkt','SKU','Kategorie','Anzahl','Anteil %','Trend'].join(','));
  MOCK.topProducts.forEach((p, i) => L.push([i+1, p.title, p.sku, p.category, p.count, p.share, p.trendPct].map(toCsvCell).join(',')));
  L.push('');
  L.push('Top Gründe');
  L.push(['Rang','Grund','Anzahl','Anteil %'].join(','));
  MOCK.topReasons.forEach((r, i) => L.push([i+1, r.label, r.count, r.share].map(toCsvCell).join(',')));
  L.push('');
  L.push('Last-Chance-Offers');
  L.push(['Metrik','Wert'].join(','));
  L.push(['Angezeigt', MOCK.lco.funnel.shown].join(','));
  L.push(['Angenommen', MOCK.lco.funnel.accepted].join(','));
  L.push(['Ersparnis EUR', MOCK.lco.funnel.savings].join(','));
  L.push('');
  L.push('Operations');
  MOCK.operations.kpis.forEach((k) => L.push([k.label, k.value, k.delta].map(toCsvCell).join(',')));
  return L.join('\n');
}

function downloadCsv() {
  const csv = buildCsv();
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `retouren-analytics-${PERIOD.replace(/\s+/g, '-')}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 200);
}

/* ============================================================
   PRIMITIVES
   ============================================================ */

// Delta: accent-violet for visibility
function DeltaText({ delta, sign, size = 12 }) {
  const Icon = sign === 'up' ? ArrowUpRight : sign === 'down' ? ArrowDownRight : null;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 3,
      fontSize: size, fontWeight: 500, color: C.accent, ...tab,
    }}>
      {Icon && <Icon size={size + 1} strokeWidth={2} color={C.accent} />}
      {delta}
    </span>
  );
}

function SectionHead({ title, subtitle, action }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
      marginBottom: 16, gap: 16,
    }}>
      <div style={{ minWidth: 0, flex: 1 }}>
        <h2 style={{
          fontSize: 15, fontWeight: 600, color: C.text,
          margin: 0, letterSpacing: '-0.005em',
        }}>
          {title}
        </h2>
        {subtitle && (
          <p style={{
            fontSize: 12.5, color: C.textMuted,
            margin: '4px 0 0', lineHeight: 1.5,
          }}>
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

// Section with title OUTSIDE the card island — matches the rest of the app (e.g. Dashboard ActivityChart)
function Card({ title, subtitle, action, children, padding = 24, style }) {
  const hasHeader = title || action;
  return (
    <div>
      {hasHeader && (
        <div style={{ marginBottom: 12 }}>
          <SectionHead title={title} subtitle={subtitle} action={action} />
        </div>
      )}
      <div style={{
        background: C.surface,
        border: `1px solid ${C.line}`,
        borderRadius: 12,
        padding,
        boxShadow: '0 1px 2px rgba(15,23,42,0.03)',
        ...style,
      }}>
        {children}
      </div>
    </div>
  );
}

function GridRow({ children, gap = 16, cols = 2 }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: `repeat(${cols}, 1fr)`,
      gap,
    }}>
      {children}
    </div>
  );
}

function CardStack({ children, gap = 16 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap }}>
      {children}
    </div>
  );
}

function ExportButton() {
  return (
    <button
      onClick={downloadCsv}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        height: 32, padding: '0 12px',
        background: C.surface, border: `1px solid ${C.line}`, borderRadius: 8,
        fontSize: 13, fontWeight: 500, color: '#374151',
        cursor: 'pointer', transition: 'background 0.1s',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = '#F9FAFB')}
      onMouseLeave={(e) => (e.currentTarget.style.background = C.surface)}
      title="Als CSV exportieren"
    >
      <Download size={13} strokeWidth={2} />
      Exportieren
    </button>
  );
}

/* ============================================================
   GLOBAL KPI CARDS (Supplier-style with sparklines)
   ============================================================ */

function smoothKpiPath(coords) {
  if (coords.length < 2) return '';
  let d = `M ${coords[0][0]},${coords[0][1]}`;
  for (let i = 1; i < coords.length; i++) {
    const [x0, y0] = coords[i - 1];
    const [x1, y1] = coords[i];
    const cpx = (x0 + x1) / 2;
    d += ` C ${cpx},${y0} ${cpx},${y1} ${x1},${y1}`;
  }
  return d;
}

function KpiSparkline({ points, width = 200, height = 60 }) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const step = width / (points.length - 1);
  const pad = 2;
  const coords = points.map((p, i) => [
    i * step,
    pad + (1 - (p - min) / range) * (height - pad * 2),
  ]);
  const linePath = smoothKpiPath(coords);
  const areaPath = `${linePath} L ${width},${height} L 0,${height} Z`;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} preserveAspectRatio="none" style={{ display: 'block' }}>
      <defs>
        <linearGradient id="kpiAreaFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.accent} stopOpacity="0.12" />
          <stop offset="100%" stopColor={C.accent} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#kpiAreaFill)" />
      <path d={linePath} fill="none" stroke={C.accent} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function kpiSeries(base, trend, n = 7) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const progress = i / (n - 1);
    const shift = trend * base * 0.15;
    const noise = (Math.sin(i * 1.3) + Math.sin(i * 2.7) * 0.5) * base * 0.08;
    out.push(Math.max(0, base - shift + progress * shift + noise));
  }
  return out.map(v => Math.round(v * 10) / 10);
}

const RETURNS_KPI_DEFS = [
  { id: 'returns',   label: 'Retouren',             base: 247,   unit: '',      trend: +1,  delta: '+9 %' },
  { id: 'rate',      label: 'Retourenquote',         base: 4.2,   unit: ' %',    trend: -1,  delta: '−0.8' },
  { id: 'volume',    label: 'Erstattungsvolumen',    base: 12450, unit: ' €',    trend: +1,  delta: '+12.3 %' },
  { id: 'duration',  label: 'Ø Bearbeitungszeit',    base: 1.8,   unit: ' T',    trend: -1,  delta: '−0.3' },
  { id: 'partial',   label: 'Teilrückerstattungs-Quote', base: 34, unit: ' %',  trend: +1,  delta: '+4.1' },
  { id: 'closed',    label: 'Abgeschlossen',         base: 218,   unit: '',      trend: +1,  delta: '+14' },
];

function formatKpiValue(base, unit) {
  if (unit === ' %') return `${base.toFixed(base >= 10 ? 0 : 1)}%`;
  if (unit === ' T') return `${base.toFixed(1)} T`;
  if (unit === ' €') return `${Math.round(base).toLocaleString('de-DE')} €`;
  return `${Math.round(base)}`;
}

function KpiCard({ def }) {
  const points = React.useMemo(() => kpiSeries(def.base, def.trend, 7), [def.base, def.trend]);
  return (
    <div style={{
      background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12,
      padding: '18px 20px 16px',
      display: 'flex', flexDirection: 'column', gap: 12,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#64748B', fontWeight: 500 }}>
        {def.label}
        <Info size={12} strokeWidth={1.75} color="#CBD5E1" />
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
        <div style={{ fontSize: 24, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.01em', lineHeight: 1, ...tab }}>
          {formatKpiValue(def.base, def.unit)}
        </div>
        <div style={{ fontSize: 12, color: '#94A3B8' }}>{def.delta}</div>
        <div style={{ fontSize: 12, color: '#CBD5E1' }}>Vorwoche</div>
      </div>
      <div>
        <KpiSparkline points={points} height={72} />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#94A3B8', marginTop: 6 }}>
          <span>Mo</span><span>Mi</span><span>Fr</span><span>So</span>
        </div>
      </div>
    </div>
  );
}

function KpiGrid() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
      {RETURNS_KPI_DEFS.map(def => <KpiCard key={def.id} def={def} />)}
    </div>
  );
}

function KpiStrip({ kpis }) {
  return (
    <div style={{ display: 'flex', alignItems: 'stretch' }}>
      {kpis.map((k, i) => (
        <KpiStripItem key={k.id} {...k} isFirst={i === 0} isLast={i === kpis.length - 1} />
      ))}
    </div>
  );
}

function KpiIslandCard({ label, value, delta, sign, sub }) {
  return (
    <div style={{
      flex: 1, minWidth: 0,
      background: '#FFFFFF', border: `1px solid ${C.line}`, borderRadius: 12,
      padding: '18px 20px',
    }}>
      <div style={{ fontSize: 11, fontWeight: 500, color: C.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
        {label}
      </div>
      <div style={{ fontSize: 22, fontWeight: 600, color: C.text, lineHeight: 1, letterSpacing: '-0.02em', ...tab }}>
        {value}
      </div>
      <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 10px' }}>
        {delta && <DeltaText delta={delta} sign={sign} size={12} />}
        {sub && <span style={{ fontSize: 11.5, color: C.textFaint }}>{sub}</span>}
      </div>
    </div>
  );
}

function KpiStripItem({ label, value, delta, sign, sub, isFirst, isLast }) {
  return (
    <div style={{
      flex: 1, minWidth: 0,
      paddingLeft: isFirst ? 0 : 20,
      paddingRight: isLast ? 0 : 20,
      borderRight: isLast ? 'none' : `1px solid ${C.line}`,
    }}>
      <div style={{ fontSize: 11, fontWeight: 500, color: C.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
        {label}
      </div>
      <div style={{ fontSize: 24, fontWeight: 600, color: C.text, lineHeight: 1, letterSpacing: '-0.02em', ...tab }}>
        {value}
      </div>
      <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 10px' }}>
        {delta && <DeltaText delta={delta} sign={sign} size={12} />}
        {sub && <span style={{ fontSize: 11.5, color: C.textFaint }}>{sub}</span>}
      </div>
    </div>
  );
}

/* ============================================================
   ANALYTICS TABS
   ============================================================ */

const ANALYTICS_TABS = [
  { id: 'overview',    label: 'Überblick' },
  { id: 'lco',         label: 'Teilrückerstattungen' },
  { id: 'operations',  label: 'Bearbeitung' },
  { id: 'customers',   label: 'Kunden' },
  { id: 'products',    label: 'Produkte' },
];

function AnalyticsTabs({ value, onChange }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: 4,
      background: C.surface,
      border: `1px solid ${C.line}`,
      borderRadius: 10,
    }}>
      {ANALYTICS_TABS.map((t) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              height: 32, padding: '0 14px',
              fontSize: 13, fontWeight: active ? 600 : 500,
              color: active ? C.text : C.textMuted,
              background: active ? '#F1F5F9' : 'transparent',
              border: 'none', borderRadius: 7,
              cursor: 'pointer', transition: 'all 0.12s',
            }}
            onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = '#FAFBFC'; }}
            onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = 'transparent'; }}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

/* ============================================================
   OVERVIEW — Timeline Chart
   ============================================================ */

const METRIC_OPTIONS = [
  {
    id: 'returns',
    label: 'Anzahl',
    subtitle: 'Wie viele Retouren pro Tag eingegangen sind.',
    currKey: 'returns', prevKey: 'prev_returns',
    yTickFormatter: (v) => String(v),
    tooltipFormatter: (v) => String(v),
  },
  {
    id: 'volume',
    label: 'Volumen',
    subtitle: 'Wie viel Geld pro Tag an Kunden erstattet wurde.',
    currKey: 'volume', prevKey: 'prev_volume',
    yTickFormatter: (v) => v >= 1000 ? `${(v/1000).toFixed(1).replace('.', ',')} k` : String(v),
    tooltipFormatter: (v) => `${new Intl.NumberFormat('de-DE').format(v)} €`,
  },
  {
    id: 'rate',
    label: 'Quote',
    subtitle: 'Welcher Anteil aller Bestellungen pro Tag retourniert wurde.',
    currKey: 'rate', prevKey: 'prev_rate',
    yTickFormatter: (v) => `${String(v).replace('.', ',')} %`,
    tooltipFormatter: (v) => `${String(v).replace('.', ',')} %`,
  },
];

function MetricToggle({ value, onChange }) {
  return (
    <div style={{
      display: 'inline-flex', background: C.lineFaint,
      borderRadius: 8, padding: 3, gap: 2,
    }}>
      {METRIC_OPTIONS.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            onClick={() => onChange(opt.id)}
            style={{
              padding: '5px 12px',
              fontSize: 12, fontWeight: active ? 600 : 500,
              color: active ? C.text : C.textMuted,
              background: active ? C.surface : 'transparent',
              border: 'none', borderRadius: 6,
              cursor: 'pointer', transition: 'all 0.12s',
              boxShadow: active ? '0 1px 2px rgba(15,23,42,0.06)' : 'none',
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function MainChartTooltip({ active, payload, label, metric }) {
  if (!active || !payload || payload.length === 0) return null;
  const curr = payload.find((p) => p.dataKey === metric.currKey);
  const prev = payload.find((p) => p.dataKey === metric.prevKey);
  const fmt = metric.tooltipFormatter;
  return (
    <div style={{
      background: C.surface, border: `1px solid ${C.line}`, borderRadius: 8,
      padding: '10px 12px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
      fontSize: 12, minWidth: 160,
    }}>
      <div style={{ color: C.textMuted, marginBottom: 6, fontWeight: 500 }}>
        {label} {PERIOD.split(' ')[0]}
      </div>
      {curr && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <span style={{ color: C.text, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 10, height: 2, background: C.accent, borderRadius: 1 }} />
            Aktuell
          </span>
          <span style={{ color: C.text, fontWeight: 600, ...tab }}>{fmt(curr.value)}</span>
        </div>
      )}
      {prev && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 4 }}>
          <span style={{ color: C.textMuted, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 10, height: 2, background: C.textFaint, borderRadius: 1 }} />
            Vorperiode
          </span>
          <span style={{ color: C.textMuted, ...tab }}>{fmt(prev.value)}</span>
        </div>
      )}
    </div>
  );
}

function MainChart({ data, metric }) {
  const anomalies = data.filter((d) => d.anomaly);

  // Y-axis domain: for rate (narrow band), zoom in so variation is visible
  const currValues = data.map((d) => d[metric.currKey]);
  const prevValues = data.map((d) => d[metric.prevKey]);
  const all = [...currValues, ...prevValues];
  const minV = Math.min(...all);
  const maxV = Math.max(...all);
  const range = maxV - minV;
  const yDomain = metric.id === 'rate'
    ? [Math.max(0, minV - range * 0.25), maxV + range * 0.25]
    : [0, 'auto'];

  return (
    <div style={{ height: 320 }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="mainArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={C.accent} stopOpacity={0.24} />
              <stop offset="95%" stopColor={C.accent} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 4" stroke={C.lineFaint} vertical={false} />
          <XAxis
            dataKey="date" stroke={C.textFaint} fontSize={11}
            tickLine={false} axisLine={false} dy={8}
          />
          <YAxis
            stroke={C.textFaint} fontSize={11}
            tickLine={false} axisLine={false}
            width={metric.id === 'volume' ? 52 : 46}
            tickFormatter={metric.yTickFormatter}
            domain={yDomain}
          />
          <Tooltip
            content={<MainChartTooltip metric={metric} />}
            cursor={{ stroke: C.line, strokeWidth: 1, strokeDasharray: '3 3' }}
          />
          <Line
            type="monotone"
            dataKey={metric.prevKey}
            stroke={C.textFaint}
            strokeWidth={1.75}
            strokeDasharray="5 4"
            dot={false}
            activeDot={{ r: 4, fill: C.textFaint, stroke: C.surface, strokeWidth: 2 }}
            isAnimationActive={false}
          />
          <Area
            type="monotone"
            dataKey={metric.currKey}
            stroke={C.accent}
            strokeWidth={2.5}
            fill="url(#mainArea)"
            dot={{ r: 0 }}
            activeDot={{ r: 5, fill: C.accent, stroke: C.surface, strokeWidth: 2.5 }}
            isAnimationActive={false}
          />
          {anomalies.map((a, i) => (
            <ReferenceDot
              key={i}
              x={a.date}
              y={a[metric.currKey]}
              r={5}
              fill={C.text}
              stroke={C.surface}
              strokeWidth={2.5}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ============================================================
   SHARED PANELS
   ============================================================ */

function HorizontalBarRow({ label, value, share, w, color = C.accent, sub }) {
  return (
    <div>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
        marginBottom: 6, gap: 12,
      }}>
        <span style={{ fontSize: 13, color: C.text }}>{label}</span>
        <span style={{ display: 'inline-flex', gap: 10, alignItems: 'baseline' }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: C.text, ...tab }}>{value}</span>
          {share != null && (
            <span style={{ fontSize: 11, color: C.textFaint, ...tab, minWidth: 34, textAlign: 'right' }}>
              {share} %
            </span>
          )}
        </span>
      </div>
      <div style={{ height: 6, background: C.lineFaint, borderRadius: 999 }}>
        <div style={{ width: `${w}%`, height: '100%', background: color, borderRadius: 999 }} />
      </div>
      {sub && <div style={{ fontSize: 11, color: C.textFaint, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

// One proportional stacked bar = immediately readable distribution
const DECISION_SHADES = ['#6366F1', '#818CF8', '#A5B4FC', '#CBD5E1'];

function DecisionsPanel({ items }) {
  const total = items.reduce((s, i) => s + i.value, 0);
  return (
    <div>
      {/* Single stacked bar */}
      <div style={{
        display: 'flex', height: 12, borderRadius: 999,
        overflow: 'hidden', background: C.lineFaint, marginBottom: 20,
      }}>
        {items.map((it, i) => (
          <div
            key={it.label}
            title={`${it.label}: ${it.share} %`}
            style={{
              width: `${it.share}%`,
              background: DECISION_SHADES[i] || '#CBD5E1',
            }}
          />
        ))}
      </div>
      {/* Legend list */}
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {items.map((it, i) => (
          <li key={it.label} style={{
            display: 'grid',
            gridTemplateColumns: '10px 1fr auto 52px',
            alignItems: 'center', gap: 12,
            padding: '10px 0',
            borderBottom: i === items.length - 1 ? 'none' : `1px solid ${C.lineFaint}`,
          }}>
            <span style={{
              width: 8, height: 8, borderRadius: 2,
              background: DECISION_SHADES[i] || '#CBD5E1',
            }} />
            <span style={{ fontSize: 13, color: C.text }}>{it.label}</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: C.text, ...tab }}>{it.value}</span>
            <span style={{ fontSize: 12, color: C.textFaint, textAlign: 'right', ...tab }}>
              {it.share} %
            </span>
          </li>
        ))}
      </ul>
      <div style={{
        marginTop: 12, paddingTop: 12,
        borderTop: `1px solid ${C.lineFaint}`,
        display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
      }}>
        <span style={{ fontSize: 12, color: C.textMuted }}>Gesamt</span>
        <span style={{ fontSize: 14, fontWeight: 600, color: C.text, ...tab }}>{total}</span>
      </div>
    </div>
  );
}

function TrendBadge({ trend, trendPct }) {
  if (trend === 'flat') {
    return <span style={{ fontSize: 11, fontWeight: 500, color: C.textMuted, ...tab }}>{trendPct}</span>;
  }
  const Icon = trend === 'up' ? ArrowUpRight : ArrowDownRight;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 3,
      fontSize: 11, fontWeight: 500, color: C.textMuted, ...tab,
    }}>
      <Icon size={12} strokeWidth={2} color={C.textFaint} />
      {trendPct}
    </span>
  );
}

function ProductThumb({ src, alt, size = 44 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: 8,
      overflow: 'hidden', background: C.lineFaint,
      border: `1px solid ${C.line}`, flexShrink: 0,
    }}>
      {src ? (
        <img src={src} alt={alt} loading="lazy"
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      ) : (
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: C.textFaint }}>—</div>
      )}
    </div>
  );
}

function TopProducts({ products }) {
  return (
    <div>
      {/* Column headers */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '28px 44px 1fr 80px 80px 64px',
        alignItems: 'center', gap: 16,
        padding: '0 8px 10px',
        borderBottom: `1px solid ${C.lineFaint}`,
        fontSize: 10, fontWeight: 500, color: C.textFaint,
        textTransform: 'uppercase', letterSpacing: '0.06em',
      }}>
        <span>#</span>
        <span></span>
        <span>Produkt</span>
        <span style={{ textAlign: 'right' }}>vs. Monat</span>
        <span style={{ textAlign: 'right' }}>Retouren</span>
        <span style={{ textAlign: 'right' }}>Anteil</span>
      </div>
      {products.map((p, i) => (
        <div key={p.sku} style={{
          display: 'grid',
          gridTemplateColumns: '28px 44px 1fr 80px 80px 64px',
          alignItems: 'center', gap: 16,
          padding: '12px 8px',
          borderBottom: i === products.length - 1 ? 'none' : `1px solid ${C.lineFaint}`,
          borderRadius: 6, transition: 'background 0.1s',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = C.canvasSoft)}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <span style={{ fontSize: 11, fontWeight: 600, color: C.textFaint, ...tab }}>
            {String(i + 1).padStart(2, '0')}
          </span>
          <ProductThumb src={p.image} alt={p.title} />
          <div style={{ minWidth: 0 }}>
            <div style={{
              fontSize: 14, fontWeight: 500, color: C.text,
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>{p.title}</div>
            <div style={{ fontSize: 11, color: C.textFaint, marginTop: 2 }}>
              {p.sku} · {p.category}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <TrendBadge trend={p.trend} trendPct={p.trendPct} />
          </div>
          <span style={{
            textAlign: 'right', fontSize: 14, fontWeight: 600, color: C.text, ...tab,
          }}>
            {p.count}
          </span>
          <span style={{
            textAlign: 'right', fontSize: 12, color: C.textFaint, ...tab,
          }}>
            {p.share} %
          </span>
        </div>
      ))}
    </div>
  );
}

function TopReasons({ reasons }) {
  return (
    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
      {reasons.map((r, i) => (
        <li key={r.label} style={{
          display: 'grid',
          gridTemplateColumns: '28px 1fr auto 52px',
          alignItems: 'center', gap: 12,
          padding: '12px 0',
          borderBottom: i === reasons.length - 1 ? 'none' : `1px solid ${C.lineFaint}`,
        }}>
          <span style={{
            fontSize: 11, fontWeight: 600, color: C.textFaint, ...tab,
          }}>
            {String(i + 1).padStart(2, '0')}
          </span>
          <span style={{ fontSize: 13.5, color: C.text }}>{r.label}</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: C.text, ...tab }}>{r.count}</span>
          <span style={{ fontSize: 12, color: C.textFaint, textAlign: 'right', ...tab }}>
            {r.share} %
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ============================================================
   LCO FUNNEL
   ============================================================ */

function LcoFunnel({ data }) {
  const conversion = ((data.accepted / data.shown) * 100).toFixed(0);
  const showRate = ((data.shown / data.returns) * 100).toFixed(0);
  // Horizontal staircase funnel: each step narrower than the previous
  const steps = [
    { label: 'Retouren',         value: String(data.returns),                                     sub: 'im Zeitraum' },
    { label: 'Angebot angezeigt', value: String(data.shown),                                       sub: `${showRate} % der Retouren` },
    { label: 'Angenommen',        value: String(data.accepted),                                    sub: `${conversion} % Conversion` },
    { label: 'Ersparnis',         value: `${new Intl.NumberFormat('de-DE').format(data.savings)} €`, sub: `Ø ${String(data.avgPerReturn).replace('.', ',')} € je Retoure` },
  ];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0 }}>
      {steps.map((s, i) => {
        const isLast = i === steps.length - 1;
        return (
          <div key={s.label} style={{
            padding: '8px 20px 8px 0',
            borderRight: isLast ? 'none' : `1px solid ${C.line}`,
            paddingLeft: i === 0 ? 0 : 20,
          }}>
            <div style={{
              fontSize: 11, fontWeight: 500, color: C.textMuted,
              textTransform: 'uppercase', letterSpacing: '0.05em',
              marginBottom: 8,
            }}>
              {s.label}
            </div>
            <div style={{
              fontSize: 30, fontWeight: 600,
              color: isLast ? C.accent : C.text,
              letterSpacing: '-0.02em', lineHeight: 1, ...tab,
            }}>
              {s.value}
            </div>
            <div style={{ fontSize: 11.5, color: C.textFaint, marginTop: 6, ...tab }}>
              {s.sub}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================
   LCO TREND (stacked-ish area with both lines)
   ============================================================ */

function LcoTrend({ data }) {
  return (
    <div>
      <div style={{ height: 220 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="lcoAcc" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={C.accent} stopOpacity={0.2} />
                <stop offset="100%" stopColor={C.accent} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 4" stroke={C.lineFaint} vertical={false} />
            <XAxis dataKey="date" stroke={C.textFaint} fontSize={11} tickLine={false} axisLine={false} dy={6} />
            <YAxis stroke={C.textFaint} fontSize={11} tickLine={false} axisLine={false} width={40} />
            <Tooltip
              cursor={{ stroke: C.line, strokeWidth: 1 }}
              contentStyle={{
                background: C.surface, border: `1px solid ${C.line}`, borderRadius: 8,
                fontSize: 12, padding: '8px 12px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
              }}
              formatter={(v, name) => [v, name === 'shown' ? 'Angezeigt' : 'Angenommen']}
            />
            <Line type="monotone" dataKey="shown"   stroke={C.textFaint} strokeWidth={1.5} strokeDasharray="4 4" dot={false} isAnimationActive={false} />
            <Area type="monotone" dataKey="accepted" stroke={C.accent}    strokeWidth={2}   fill="url(#lcoAcc)" isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div style={{ display: 'flex', gap: 20, marginTop: 12, fontSize: 12, color: C.textMuted }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 12, height: 0, borderTop: `1.5px dashed ${C.textFaint}` }} />
          Angeboten
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 12, height: 2, background: C.accent, borderRadius: 1 }} />
          Angenommen
        </span>
      </div>
    </div>
  );
}

/* ============================================================
   LCO BUCKETS
   ============================================================ */

function LcoBuckets({ buckets }) {
  const best = buckets.reduce((a, b) => (b.acceptRate > a.acceptRate ? b : a), buckets[0]);
  return (
    <div>
      {/* Column headers */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 80px 90px 1fr',
        alignItems: 'center', gap: 16,
        padding: '0 0 10px',
        borderBottom: `1px solid ${C.lineFaint}`,
        fontSize: 10, fontWeight: 500, color: C.textFaint,
        textTransform: 'uppercase', letterSpacing: '0.06em',
      }}>
        <span>Rabatt</span>
        <span style={{ textAlign: 'right' }}>Gesendet</span>
        <span style={{ textAlign: 'right' }}>Angenommen</span>
        <span style={{ textAlign: 'right' }}>Akzeptanzrate</span>
      </div>
      {buckets.map((b, i) => {
        const isBest = b.bucket === best.bucket;
        return (
          <div key={b.bucket} style={{
            display: 'grid',
            gridTemplateColumns: '1fr 80px 90px 1fr',
            alignItems: 'center', gap: 16,
            padding: '14px 0',
            borderBottom: i === buckets.length - 1 ? 'none' : `1px solid ${C.lineFaint}`,
          }}>
            <span style={{
              fontSize: 13.5,
              fontWeight: isBest ? 600 : 500,
              color: C.text,
            }}>
              {b.bucket}
            </span>
            <span style={{ textAlign: 'right', fontSize: 13, color: C.textMuted, ...tab }}>
              {b.offers}
            </span>
            <span style={{ textAlign: 'right', fontSize: 13, color: C.text, fontWeight: 500, ...tab }}>
              {b.accepted}
            </span>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'flex-end',
            }}>
              <div style={{
                width: 60, height: 4, background: C.lineFaint, borderRadius: 999,
              }}>
                <div style={{
                  width: `${b.acceptRate}%`, height: '100%',
                  background: isBest ? C.accent : '#CBD5E1',
                  borderRadius: 999,
                }} />
              </div>
              <span style={{
                fontSize: 14,
                fontWeight: 600,
                color: isBest ? C.accent : C.text,
                minWidth: 44, textAlign: 'right', ...tab,
              }}>
                {b.acceptRate} %
              </span>
            </div>
          </div>
        );
      })}
      <div style={{
        marginTop: 14, fontSize: 12, color: C.textMuted, lineHeight: 1.5,
      }}>
        <strong style={{ color: C.text }}>{best.bucket} Rabatt</strong> wird am häufigsten angenommen
        ({best.acceptRate} % der Angebote). Höhere Rabatte lohnen sich seltener.
      </div>
    </div>
  );
}

/* ============================================================
   OPERATIONS WIDGETS
   ============================================================ */

// SLA as 3 big numbers with subtle ring progress — visual variety over stacked bars
function SlaGauge({ pct, label }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct / 100);
  return (
    <div style={{
      flex: 1, padding: '6px 16px',
      display: 'flex', alignItems: 'center', gap: 16,
    }}>
      <div style={{ position: 'relative', width: 64, height: 64, flexShrink: 0 }}>
        <svg width="64" height="64" viewBox="0 0 64 64" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="32" cy="32" r={r} fill="none" stroke={C.lineFaint} strokeWidth="5" />
          <circle
            cx="32" cy="32" r={r}
            fill="none" stroke={C.accent} strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
          />
        </svg>
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 13, fontWeight: 600, color: C.text, ...tab,
        }}>
          {pct}%
        </div>
      </div>
      <div style={{ fontSize: 12.5, color: C.textMuted, lineHeight: 1.4 }}>
        {label}
      </div>
    </div>
  );
}

function SlaBars({ items }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'stretch',
      border: `1px solid ${C.line}`, borderRadius: 10,
      background: C.surface, overflow: 'hidden',
    }}>
      {items.map((s, i) => (
        <React.Fragment key={s.label}>
          {i > 0 && <div style={{ width: 1, background: C.line }} />}
          <SlaGauge pct={s.pct} label={s.label} />
        </React.Fragment>
      ))}
    </div>
  );
}

function AgeDistribution({ buckets }) {
  const total = buckets.reduce((s, b) => s + b.count, 0);
  return (
    <div>
      {buckets.map((b, i) => {
        const isOver = b.bucket.startsWith('>');
        return (
          <div key={b.bucket} style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto',
            alignItems: 'center',
            padding: '12px 0',
            borderBottom: i === buckets.length - 1 ? 'none' : `1px solid ${C.lineFaint}`,
          }}>
            <span style={{
              fontSize: 13.5,
              color: isOver ? C.text : C.textMuted,
              fontWeight: isOver ? 500 : 400,
            }}>
              {b.bucket}
            </span>
            <span style={{
              fontSize: 16, fontWeight: 600,
              color: isOver ? C.accent : C.text,
              ...tab,
            }}>
              {b.count}
            </span>
          </div>
        );
      })}
      <div style={{
        marginTop: 12, paddingTop: 12,
        borderTop: `1px solid ${C.lineFaint}`,
        display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
      }}>
        <span style={{ fontSize: 12, color: C.textMuted }}>Offen insgesamt</span>
        <span style={{ fontSize: 14, fontWeight: 600, color: C.text, ...tab }}>{total}</span>
      </div>
    </div>
  );
}

function BottlenecksPanel({ stages }) {
  const worst = stages.reduce((a, b) => (b.avgDays > a.avgDays ? b : a), stages[0]);
  return (
    <div>
      {/* Header row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 100px 72px',
        alignItems: 'center', gap: 16,
        padding: '0 4px 10px',
        borderBottom: `1px solid ${C.lineFaint}`,
        fontSize: 10, fontWeight: 500, color: C.textFaint,
        textTransform: 'uppercase', letterSpacing: '0.06em',
      }}>
        <span>Prozess-Schritt</span>
        <span style={{ textAlign: 'right' }}>Ø Tage</span>
        <span style={{ textAlign: 'right' }}>Fälle</span>
      </div>
      {stages.map((s, i) => {
        const isWorst = s.stage === worst.stage;
        return (
          <div key={s.stage} style={{
            display: 'grid',
            gridTemplateColumns: '1fr 100px 72px',
            alignItems: 'center', gap: 16,
            padding: '14px 4px',
            borderBottom: i === stages.length - 1 ? 'none' : `1px solid ${C.lineFaint}`,
          }}>
            <span style={{
              fontSize: 13.5,
              fontWeight: isWorst ? 600 : 400,
              color: C.text,
            }}>
              {s.stage}
            </span>
            <span style={{
              fontSize: 14,
              fontWeight: 600,
              color: isWorst ? C.accent : C.text,
              textAlign: 'right', ...tab,
            }}>
              {String(s.avgDays).replace('.', ',')}
            </span>
            <span style={{
              fontSize: 13, color: C.textFaint,
              textAlign: 'right', ...tab,
            }}>
              {s.count}
            </span>
          </div>
        );
      })}
      <div style={{
        marginTop: 12, fontSize: 12, color: C.textMuted, lineHeight: 1.5,
      }}>
        Engpass: <strong style={{ color: C.text }}>{worst.stage}</strong> — dort warten Retouren
        im Schnitt <strong style={{ color: C.text, ...tab }}>{String(worst.avgDays).replace('.', ',')} Tage</strong>.
      </div>
    </div>
  );
}

/* ============================================================
   CUSTOMERS WIDGETS
   ============================================================ */

// Binary customer split — big numbers, single proportional bar, sofort ablesbar
function CustomerSplit({ items }) {
  if (!items || items.length < 2) return null;
  const [a, b] = items;
  return (
    <div>
      {/* Big numbers */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr',
        gap: 16, marginBottom: 20,
      }}>
        <div>
          <div style={{
            fontSize: 30, fontWeight: 600, color: C.text,
            lineHeight: 1, letterSpacing: '-0.02em', ...tab,
          }}>
            {a.count}
          </div>
          <div style={{ marginTop: 8, fontSize: 13, color: C.textMuted }}>
            {a.type} · <span style={{ color: C.text, fontWeight: 500, ...tab }}>{a.share} %</span>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{
            fontSize: 30, fontWeight: 600, color: C.textMuted,
            lineHeight: 1, letterSpacing: '-0.02em', ...tab,
          }}>
            {b.count}
          </div>
          <div style={{ marginTop: 8, fontSize: 13, color: C.textMuted }}>
            {b.type} · <span style={{ color: C.text, fontWeight: 500, ...tab }}>{b.share} %</span>
          </div>
        </div>
      </div>
      {/* Single proportional bar */}
      <div style={{
        display: 'flex', height: 8, borderRadius: 999,
        overflow: 'hidden', background: C.lineFaint,
      }}>
        <div style={{ width: `${a.share}%`, background: C.accent }} />
        <div style={{ width: `${b.share}%`, background: '#CBD5E1' }} />
      </div>
    </div>
  );
}

function FrequencyChart({ data }) {
  const total = data.reduce((s, d) => s + d.customers, 0);
  const labelFor = (v) => {
    if (v === '1')  return '1 Retoure';
    if (v === '4+') return '4 oder mehr Retouren';
    return `${v} Retouren`;
  };
  return (
    <div>
      {data.map((d, i) => {
        const share = total > 0 ? Math.round((d.customers / total) * 100) : 0;
        return (
          <div key={d.returns} style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto 52px',
            alignItems: 'center', gap: 16,
            padding: '12px 0',
            borderBottom: i === data.length - 1 ? 'none' : `1px solid ${C.lineFaint}`,
          }}>
            <span style={{ fontSize: 13.5, color: C.text }}>
              {labelFor(d.returns)}
            </span>
            <span style={{ fontSize: 16, fontWeight: 600, color: C.text, ...tab }}>
              {d.customers}
              <span style={{ fontSize: 12, fontWeight: 400, color: C.textMuted, marginLeft: 6 }}>
                Kunden
              </span>
            </span>
            <span style={{ fontSize: 12, color: C.textFaint, textAlign: 'right', ...tab }}>
              {share} %
            </span>
          </div>
        );
      })}
    </div>
  );
}

function SerialReturnersList({ items }) {
  return (
    <div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: '28px 1fr 80px 100px 120px',
        alignItems: 'center', gap: 12,
        padding: '4px 8px 10px',
        borderBottom: `1px solid ${C.lineFaint}`,
        fontSize: 10, fontWeight: 500, color: C.textFaint,
        textTransform: 'uppercase', letterSpacing: '0.06em',
      }}>
        <span>#</span>
        <span>Kunde</span>
        <span style={{ textAlign: 'right' }}>Retouren</span>
        <span style={{ textAlign: 'right' }}>Volumen</span>
        <span style={{ textAlign: 'right' }}>Letzte Retoure</span>
      </div>
      {items.map((c, i) => (
        <div key={c.email} style={{
          display: 'grid',
          gridTemplateColumns: '28px 1fr 80px 100px 120px',
          alignItems: 'center', gap: 12,
          padding: '12px 8px',
          borderBottom: i === items.length - 1 ? 'none' : `1px solid ${C.lineFaint}`,
          borderRadius: 6, transition: 'background 0.1s',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = C.canvasSoft)}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <span style={{ fontSize: 11, fontWeight: 600, color: C.textFaint, ...tab }}>
            {String(i + 1).padStart(2, '0')}
          </span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: C.text }}>{c.name}</div>
            <div style={{ fontSize: 11, color: C.textFaint, marginTop: 2 }}>{c.email}</div>
          </div>
          <span style={{ textAlign: 'right', fontSize: 13, fontWeight: 600, color: C.text, ...tab }}>
            {c.returns}
          </span>
          <span style={{ textAlign: 'right', fontSize: 13, color: C.text, ...tab }}>
            {new Intl.NumberFormat('de-DE').format(c.volume)} €
          </span>
          <span style={{ textAlign: 'right', fontSize: 12, color: C.textMuted, ...tab }}>
            {c.lastDate}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   PRODUCT HOTSPOTS
   ============================================================ */

function HotspotList({ items, kind }) {
  if (items.length === 0) {
    return (
      <div style={{
        padding: 24, background: C.canvasSoft, borderRadius: 8,
        fontSize: 12.5, color: C.textMuted, textAlign: 'center',
      }}>
        Keine Hotspots in diesem Zeitraum.
      </div>
    );
  }
  return (
    <div>
      {items.map((p, i) => (
        <div key={p.sku} style={{
          display: 'grid',
          gridTemplateColumns: '48px 1fr 64px',
          alignItems: 'center', gap: 14,
          padding: '14px 8px',
          borderBottom: i === items.length - 1 ? 'none' : `1px solid ${C.lineFaint}`,
          borderRadius: 6, transition: 'background 0.1s',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = C.canvasSoft)}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <ProductThumb src={p.image} alt={p.title} />
          <div style={{ minWidth: 0 }}>
            <div style={{
              fontSize: 14, fontWeight: 500, color: C.text,
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {p.title}
            </div>
            <div style={{ fontSize: 12, color: C.textMuted, marginTop: 3, lineHeight: 1.4 }}>
              „{p.note}"
            </div>
            <div style={{ fontSize: 11, color: C.textFaint, marginTop: 3 }}>
              {p.sku} · {p.category}
            </div>
          </div>
          <div style={{
            textAlign: 'right', fontSize: 14, fontWeight: 600, color: C.text, ...tab,
          }}>
            {p.count}
            <div style={{ fontSize: 10, fontWeight: 500, color: C.textFaint, marginTop: 2 }}>
              Fälle
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   TAB CONTENTS
   ============================================================ */

function OverviewTab() {
  const [metric, setMetric] = useState('returns');
  const currentMetric = METRIC_OPTIONS.find((m) => m.id === metric);
  return (
    <div style={{ paddingTop: 20, paddingBottom: 40 }}>
      <CardStack>
        {/* Main chart — full width */}
        <Card
          title="Verlauf"
          subtitle={currentMetric.subtitle}
          action={<MetricToggle value={metric} onChange={setMetric} />}
        >
          <MainChart data={MOCK.timeline} metric={currentMetric} />
          <div style={{
            display: 'flex', gap: 16, marginTop: 14,
            fontSize: 11, color: C.textMuted,
          }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 12, height: 2, background: C.accent, borderRadius: 1 }} />
              {PERIOD}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 12, height: 0, borderTop: `1.5px dashed ${C.textFaint}` }} />
              Vorperiode
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{
                width: 8, height: 8, borderRadius: '50%',
                background: C.text, border: `2px solid ${C.surface}`,
                boxShadow: `0 0 0 1px ${C.text}`,
              }} />
              Auffälliger Tag
            </span>
          </div>
        </Card>

        {/* 2 columns: Entscheidungen + Gründe */}
        <GridRow>
          <Card
            title="Entscheidungen"
            subtitle="Wie Retouren ausgegangen sind."
          >
            <DecisionsPanel items={MOCK.decisions} />
          </Card>
          <Card
            title="Retouren-Gründe"
            subtitle="Warum Kunden ihre Artikel zurücksenden."
          >
            <TopReasons reasons={MOCK.topReasons} />
          </Card>
        </GridRow>

        {/* Top products — full width */}
        <Card
          title="Top Produkte nach Retouren"
          subtitle="Die Artikel, die am häufigsten zurückkommen."
        >
          <TopProducts products={MOCK.topProducts} />
        </Card>
      </CardStack>
    </div>
  );
}

function LcoTab() {
  const f = MOCK.lco.funnel;
  const lcoKpis = [
    { id: 'shown',    label: 'Angebote angezeigt', value: `${f.shown}`,          delta: `${Math.round(f.shown / f.returns * 100)} % aller Retouren`, sign: 'up' },
    { id: 'accepted', label: 'Angenommen',         value: `${f.accepted}`,        delta: `${Math.round(f.accepted / f.shown * 100)} % Akzeptanzrate`, sign: 'up' },
    { id: 'savings',  label: 'Ersparnis',           value: `${f.savings.toLocaleString('de-DE')} €`, delta: `Ø ${f.avgPerReturn.toFixed(2)} € pro Retoure`, sign: 'up' },
  ];
  return (
    <div style={{ paddingTop: 20, paddingBottom: 40 }}>
      <CardStack>
        <div style={{ display: 'flex', gap: 12 }}>
          {lcoKpis.map(k => (
            <KpiIslandCard key={k.id} label={k.label} value={k.value} delta={k.delta} sign={k.sign} />
          ))}
        </div>

        <Card
          title="So laufen deine Teilrückerstattungen"
          subtitle="Statt Ware zurückzunehmen, bietest du einen Rabatt an — nimmt der Kunde an, spart es Rücksendekosten."
        >
          <LcoFunnel data={MOCK.lco.funnel} />
        </Card>

        <GridRow>
          <Card
            title="Angebote über Zeit"
            subtitle="Wie viele Angebote täglich angezeigt und angenommen wurden."
          >
            <LcoTrend data={MOCK.lco.acceptanceTrend} />
          </Card>
          <Card
            title="Welcher Rabatt wirkt am besten?"
            subtitle="Angeboten vs. angenommen je Rabatt-Stufe."
          >
            <LcoBuckets buckets={MOCK.lco.buckets} />
          </Card>
        </GridRow>
      </CardStack>
    </div>
  );
}

function OperationsTab() {
  return (
    <div style={{ paddingTop: 20, paddingBottom: 40 }}>
      <CardStack>
        {/* Operations KPIs — Card-Inseln */}
        <div style={{ display: 'flex', gap: 12 }}>
          {MOCK.operations.kpis.map(k => (
            <KpiIslandCard key={k.id} label={k.label} value={k.value} delta={k.delta} sign={k.sign} sub={k.sub} />
          ))}
        </div>

        {/* SLA — full width, the gauges look best wide */}
        <Card
          title="SLA-Erfüllung"
          subtitle="Wie viele Retouren werden innerhalb der Zielzeit abgeschlossen?"
        >
          <SlaBars items={MOCK.operations.sla} />
        </Card>

        {/* Bottlenecks + Age side by side */}
        <GridRow>
          <Card
            title="Wo stecken Retouren am längsten?"
            subtitle="Durchschnittliche Verweildauer je Prozess-Schritt."
          >
            <BottlenecksPanel stages={MOCK.operations.bottlenecks} />
          </Card>
          <Card
            title="Alter offener Retouren"
            subtitle="Verteilung der noch nicht abgeschlossenen Fälle."
          >
            <AgeDistribution buckets={MOCK.operations.ageDistribution} />
          </Card>
        </GridRow>
      </CardStack>
    </div>
  );
}

function CustomersTab() {
  return (
    <div style={{ paddingTop: 20, paddingBottom: 40 }}>
      <CardStack>
        <div style={{ padding: '4px 0 8px' }}>
          <div style={{ display: 'flex', gap: 12 }}>
            {MOCK.customers.kpis.map(k => (
              <KpiIslandCard key={k.id} label={k.label} value={k.value} delta={k.delta} sign={k.sign} sub={k.sub} />
            ))}
          </div>
        </div>

        {/* Retouren-Frequenz (more substantial chart) + Customer split */}
        <GridRow>
          <Card
            title="Wie oft retournieren Kunden?"
            subtitle="Verteilung nach Anzahl Retouren pro Kunde im Zeitraum."
          >
            <FrequencyChart data={MOCK.customers.frequency} />
          </Card>
          <Card
            title="Neue vs. Bestandskunden"
            subtitle="Wer hat am meisten retourniert?"
          >
            <CustomerSplit items={MOCK.customers.segmentation} />
          </Card>
        </GridRow>

        <Card
          title="Serial Returners"
          subtitle="Kunden mit überdurchschnittlich vielen Retouren — Kandidaten für individuelle Regeln."
        >
          <SerialReturnersList items={MOCK.customers.serialReturners} />
        </Card>
      </CardStack>
    </div>
  );
}

function ProductsTab() {
  return (
    <div style={{ paddingTop: 20, paddingBottom: 40 }}>
      <CardStack>
        <div style={{ padding: '4px 0 8px' }}>
          <div style={{ display: 'flex', gap: 12 }}>
            {MOCK.products.kpis.map(k => (
              <KpiIslandCard key={k.id} label={k.label} value={k.value} delta={k.delta} sign={k.sign} sub={k.sub} />
            ))}
          </div>
        </div>

        <GridRow>
          <Card
            title="Größen-Hotspots"
            subtitle="Produkte mit gehäuften Passform-Meldungen."
          >
            <HotspotList items={MOCK.products.sizeHotspots} kind="size" />
          </Card>
          <Card
            title="Qualitäts-Hotspots"
            subtitle="Produkte mit gehäuften Defekt-Meldungen."
          >
            <HotspotList items={MOCK.products.qualityHotspots} kind="quality" />
          </Card>
        </GridRow>

        <Card
          title="Alle retournierten Produkte"
          subtitle="Top-5 nach Häufigkeit inklusive Trend zur Vorperiode."
        >
          <TopProducts products={MOCK.topProducts} />
        </Card>
      </CardStack>
    </div>
  );
}

/* ============================================================
   MAIN PAGE
   ============================================================ */

export default function ReturnsAnalytics() {
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState('30d');
  const [analyticsTab, setAnalyticsTab] = useState('overview');

  const handleTabChange = (key) => {
    const map = {
      overview: 'Returns',
      sheet: 'ReturnsPortalDashboard',
      analytics: 'ReturnsAnalytics',
      settings: 'ReturnsSettings',
    };
    navigate(createPageUrl(map[key]));
  };

  return (
    <div style={{
      fontFamily: 'inherit', width: '100%',
      background: C.surface, position: 'relative',
    }}>
      {/* Page header */}
      <header style={{
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        gap: 24, paddingBottom: 12,
      }}>
        <div>
          <h1 style={{
            fontSize: 24, fontWeight: 600, color: C.text,
            margin: 0, letterSpacing: '-0.02em', lineHeight: 1.2,
          }}>
            Analytics
          </h1>
          <p style={{ fontSize: 14, color: C.textMuted, margin: '4px 0 0' }}>
            Retouren-Performance im Überblick
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <ResolvieDatePicker value={dateRange} onChange={setDateRange} />
          <ExportButton />
        </div>
      </header>

      {/* Sub-tabs (existing returns nav) */}
      <div style={{ marginBottom: 12 }}>
        <ReturnsSubTabs activeKey="analytics" onChange={handleTabChange} />
      </div>

      {/* Global KPI strip — flach wie Main Dashboard / AI-Agent Übersicht */}
      <div style={{ display: 'flex', paddingTop: 12, paddingBottom: 20, borderBottom: `1px solid ${C.line}` }}>
        {MOCK.globalKpis.map((k, i) => (
          <div key={k.id} style={{
            flex: 1, minWidth: 0,
            paddingLeft: i === 0 ? 0 : 24,
            paddingRight: i === MOCK.globalKpis.length - 1 ? 0 : 24,
            borderRight: i === MOCK.globalKpis.length - 1 ? 'none' : `1px solid ${C.line}`,
          }}>
            <div style={{ fontSize: 11, fontWeight: 500, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>
              {k.label}
            </div>
            <div style={{ fontSize: 32, fontWeight: 600, color: '#1A1F36', lineHeight: 1, letterSpacing: '-0.02em', ...tab }}>
              {k.value}
            </div>
            <div style={{ marginTop: 10, fontSize: 12, fontWeight: 400, color: k.sign === 'down' ? C.accent : '#EF4444', ...tab }}>
              {k.delta}
            </div>
          </div>
        ))}
      </div>

      {/* Analytics tabs */}
      <div>
        <AnalyticsTabs value={analyticsTab} onChange={setAnalyticsTab} />
      </div>

      {/* Tab content */}
      {analyticsTab === 'overview'   && <OverviewTab />}
      {analyticsTab === 'lco'        && <LcoTab />}
      {analyticsTab === 'operations' && <OperationsTab />}
      {analyticsTab === 'customers'  && <CustomersTab />}
      {analyticsTab === 'products'   && <ProductsTab />}
    </div>
  );
}
