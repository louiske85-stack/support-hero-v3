import React, { useRef, useState, useMemo } from 'react';
import { Info, Filter, ChevronDown, Calendar, X, ArrowRight, Check } from 'lucide-react';
import ResolvieDatePicker from '../dashboard/ResolvieDatePicker';

const PURPLE = '#645CFF';

function smoothPath(pts) {
  if (pts.length < 2) return '';
  const d = [`M${pts[0][0]},${pts[0][1]}`];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const t = 0.2;
    const c1x = p1[0] + (p2[0] - p0[0]) * t;
    const c1y = p1[1] + (p2[1] - p0[1]) * t;
    const c2x = p2[0] - (p3[0] - p1[0]) * t;
    const c2y = p2[1] - (p3[1] - p1[1]) * t;
    d.push(`C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`);
  }
  return d.join(' ');
}

function AreaChart({ points, width = 280, height = 80, id = 'areaFill', showAxis = true }) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const padY = 10;
  const step = width / (points.length - 1);
  const pts = points.map((p, i) => {
    const x = i * step;
    const y = padY + (1 - (p - min) / range) * (height - padY * 2);
    return [x, y];
  });
  const line = smoothPath(pts);
  const area = line + ` L${width},${height} L0,${height} Z`;
  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" style={{ display: 'block' }}>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={PURPLE} stopOpacity="0.09" />
          <stop offset="100%" stopColor={PURPLE} stopOpacity="0" />
        </linearGradient>
      </defs>
      {showAxis && [0.33, 0.66].map(p => (
        <line key={p} x1="0" x2={width} y1={height * p} y2={height * p} stroke="#F5F7FA" strokeWidth="1" />
      ))}
      <path d={area} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={PURPLE} strokeOpacity="0.55" strokeWidth="1.25" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function ToolbarButton({ children, icon: Icon, chevron, onClick, active }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '6px 10px',
        border: '1px solid', borderColor: active ? '#645CFF' : (hov ? '#CBD5E1' : '#E2E8F0'),
        borderRadius: 8,
        background: '#FFFFFF', color: active ? '#645CFF' : '#334155', fontSize: 12, fontWeight: 500,
        cursor: 'pointer', transition: 'border-color 120ms, color 120ms',
      }}>
      {Icon && <Icon size={13} strokeWidth={1.75} />}
      {children}
      {chevron && <ChevronDown size={12} strokeWidth={2} />}
    </button>
  );
}

function Dropdown({ open, onClose, children, align = 'left' }) {
  if (!open) return null;
  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 20 }} />
      <div style={{
        position: 'absolute', top: 'calc(100% + 6px)', [align]: 0, zIndex: 21,
        minWidth: 200, background: '#FFFFFF',
        border: '1px solid #E2E8F0', borderRadius: 10,
        boxShadow: '0 12px 24px -8px rgba(15,23,42,0.12), 0 4px 8px -4px rgba(15,23,42,0.06)',
        padding: 4,
      }}>
        {children}
      </div>
    </>
  );
}

function DropdownItem({ children, onClick, active }) {
  return (
    <button onClick={onClick} style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      width: '100%', textAlign: 'left', border: 'none', cursor: 'pointer',
      padding: '8px 10px', borderRadius: 6,
      background: active ? '#F1F5F9' : 'transparent',
      fontSize: 12, fontWeight: active ? 600 : 500,
      color: active ? '#0F172A' : '#475569',
    }}>
      <span>{children}</span>
      {active && <Check size={13} strokeWidth={2} color="#645CFF" />}
    </button>
  );
}

function MiniSpark({ pts, width, height, color = PURPLE, flat = false }) {
  const max = Math.max(...pts);
  const min = Math.min(...pts);
  const range = max - min || 1;
  const step = width / (pts.length - 1);
  const coords = pts.map((p, i) => [i * step, height - ((p - min) / range) * height]);
  return <path d={smoothPath(coords)} fill="none" stroke={flat ? '#CBD5E1' : color} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />;
}

function HeroVisual() {
  const rows = [
    { letter: 'S', name: 'Shopify',  pts: [8, 10, 12, 11, 14, 16, 15, 18] },
    { letter: 'W', name: 'WhatsApp', pts: [6, 7, 7, 9, 10, 10, 11, 13] },
    { letter: 'D', name: 'DHL',      pts: [14, 13, 12, 12, 11, 10, 11, 9] },
    { letter: 'G', name: 'Gmail',    pts: [5, 6, 8, 7, 9, 10, 12, 14] },
    { letter: 'St', name: 'Stripe',  pts: [9, 9, 10, 11, 10, 11, 12, 12] },
  ];

  return (
    <svg viewBox="0 0 300 200" width="100%" style={{ display: 'block' }}>
      <defs>
        <filter id="heroPanelShadow" x="-10%" y="-10%" width="120%" height="125%">
          <feDropShadow dx="0" dy="8" stdDeviation="14" floodColor="#0F172A" floodOpacity="0.08" />
        </filter>
      </defs>

      <rect x="6" y="6" width="288" height="188" rx="14" fill="#FFFFFF" stroke="#E8EAF2" filter="url(#heroPanelShadow)" />

      {rows.map((r, i) => {
        const y = 22 + i * 32;
        return (
          <g key={r.letter}>
            {/* Logo chip */}
            <rect x="20" y={y} width="22" height="22" rx="6" fill="#0F172A" />
            <text x="31" y={y + 15} fontSize="10" fontWeight="700" fill="#FFFFFF" textAnchor="middle" fontFamily="Inter, system-ui">
              {r.letter}
            </text>
            {/* Name */}
            <text x="52" y={y + 15} fontSize="11" fontWeight="600" fill="#0F172A" fontFamily="Inter, system-ui">
              {r.name}
            </text>
            {/* Sparkline */}
            <g transform={`translate(160,${y + 2})`}>
              <MiniSpark pts={r.pts} width={120} height={18} color={PURPLE} />
            </g>
            {/* Divider */}
            {i < rows.length - 1 && (
              <line x1="20" y1={y + 30} x2="280" y2={y + 30} stroke="#F1F5F9" />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function KpiCard({ def, range, idx, customDays }) {
  const r = RANGES[range];
  const n = range === 'custom' ? Math.max(2, Math.min(customDays, 90)) : r.points;
  const points = useMemo(() => series(def.base, def.trend, n), [def.base, def.trend, n]);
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
        <div style={{ fontSize: 24, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.01em', lineHeight: 1 }}>
          {formatValue(def.base, def.unit)}
        </div>
        <div style={{ fontSize: 12, color: '#94A3B8' }}>{def.deltas[range]}</div>
        <div style={{ fontSize: 12, color: '#CBD5E1' }}>{r.compareLabel}</div>
      </div>
      <div>
        <AreaChart points={points} id={`areaFill-${idx}-${range}`} height={88} />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#94A3B8', marginTop: 8 }}>
          {r.axis.map(a => <span key={a}>{a}</span>)}
        </div>
      </div>
    </div>
  );
}

const RANGES = {
  today:     { label: 'Heute',       compareLabel: 'Gestern',     points: 12, axis: ['00:00','06:00','12:00','18:00'] },
  yesterday: { label: 'Gestern',     compareLabel: 'Vortag',      points: 12, axis: ['00:00','06:00','12:00','18:00'] },
  '7d':      { label: '7 Tage',      compareLabel: 'Vorwoche',    points: 7,  axis: ['Mo','Mi','Fr','So'] },
  '30d':     { label: '30 Tage',     compareLabel: 'Vormonat',    points: 30, axis: ['−30T','−20T','−10T','Heute'] },
  '90d':     { label: '90 Tage',     compareLabel: 'Vorquartal',  points: 12, axis: ['Feb','Mär','Apr'] },
  '180d':    { label: '180 Tage',    compareLabel: 'Vorhalbjahr', points: 24, axis: ['Okt','Dez','Feb','Apr'] },
  '365d':    { label: '365 Tage',    compareLabel: 'Vorjahr',     points: 12, axis: ['Mai','Aug','Nov','Apr'] },
  custom:    { label: 'Individuell', compareLabel: 'Vorzeitraum', points: 14, axis: ['Start','','','Ende'] },
};

// Build a synthetic series for a KPI given: base value, trend direction, and point count
function series(base, trend, n, variance = 0.12) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const progress = i / (n - 1);
    const targetShift = trend * base * 0.18;
    const noise = (Math.sin(i * 1.3) + Math.sin(i * 2.7) * 0.5) * base * variance * 0.3;
    out.push(Math.max(0, base - targetShift + progress * targetShift + noise));
  }
  return out.map(v => Math.round(v * 10) / 10);
}

function deltasByRange(base, trend) {
  const pct = (p) => (trend > 0 ? '+' : '−') + Math.round(Math.abs(p)) + '%';
  const abs = (n) => (trend > 0 ? '+' : '−') + Math.abs(Math.round(n * 10) / 10);
  return {
    today:     abs(base * 0.02),
    yesterday: abs(base * 0.015),
    '7d':      abs(base * 0.06),
    '30d':     abs(base * 0.14),
    '90d':     abs(base * 0.22),
    '180d':    abs(base * 0.28),
    '365d':    abs(base * 0.35),
    custom:    abs(base * 0.08),
  };
}

const KPI_DEFS_RAW = [
  { key: 'orders',   label: 'Aktive Orders',    base: 142,  unit: '',    trend: +1 },
  { key: 'transit',  label: 'Pakete in Transit',base: 86,   unit: '',    trend: +1 },
  { key: 'ontime',   label: 'Pünktlichkeit',    base: 80,   unit: '%',   trend: +1 },
  { key: 'avgtime',  label: 'Ø Lieferzeit',     base: 14.2, unit: ' T',  trend: -1 },
  { key: 'sla',      label: 'SLA-Verstöße',     base: 9,    unit: '',    trend: -1 },
  { key: 'open',     label: 'Offene Ausnahmen', base: 7,    unit: '',    trend: -1 },
];

const KPI_DEFS = KPI_DEFS_RAW.map(k => ({ ...k, deltas: deltasByRange(k.base, k.trend) }));

function formatValue(base, unit) {
  if (unit === '%') return `${Math.round(base)}%`;
  if (unit === ' T') return `${base.toFixed(1)} T`;
  return `${Math.round(base)}`;
}

const INTEGRATIONS = [
  { key: 'shopify',  name: 'Shopify',   desc: 'Bestellungen & Tracking synchronisieren', letter: 'S', bg: '#0F172A', connected: true },
  { key: 'whatsapp', name: 'WhatsApp',  desc: 'Direkt mit Suppliern kommunizieren',     letter: 'W', bg: '#0F172A', connected: true },
  { key: 'dhl',      name: 'DHL',       desc: 'Labels & Sendungsstatus automatisch',    letter: 'D', bg: '#0F172A', connected: false },
  { key: 'gmail',    name: 'Gmail',     desc: 'Supplier-Mails automatisiert verschicken',letter: 'G', bg: '#0F172A', connected: true },
  { key: 'stripe',   name: 'Stripe',    desc: 'Gutschriften & Refunds abwickeln',       letter: '$', bg: '#0F172A', connected: false },
  { key: 'slack',    name: 'Slack',     desc: 'Benachrichtigungen an dein Team',        letter: '#', bg: '#0F172A', connected: false },
];

function IntegrationCard({ it }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        textAlign: 'left', cursor: 'pointer',
        background: '#FFFFFF', border: '1px solid', borderColor: hov ? '#CBD5E1' : '#E2E8F0',
        borderRadius: 12, padding: '16px 18px',
        display: 'flex', alignItems: 'center', gap: 14,
        transition: 'border-color 120ms, transform 120ms',
        transform: hov ? 'translateY(-1px)' : 'none',
      }}>
      <div style={{
        width: 36, height: 36, borderRadius: 10, background: it.bg,
        color: '#FFFFFF', fontSize: 14, fontWeight: 700,
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>{it.letter}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{it.name}</span>
          {it.connected ? (
            <span style={{ fontSize: 10, fontWeight: 500, color: '#64748B', background: '#F1F5F9', padding: '2px 6px', borderRadius: 4 }}>Verbunden</span>
          ) : (
            <span style={{ fontSize: 10, fontWeight: 500, color: '#645CFF', background: '#EEF0FF', padding: '2px 6px', borderRadius: 4 }}>Neu</span>
          )}
        </div>
        <div style={{ fontSize: 12, color: '#64748B', marginTop: 3, lineHeight: 1.4 }}>{it.desc}</div>
      </div>
      {!it.connected && <Plus size={16} strokeWidth={1.75} color="#94A3B8" style={{ flexShrink: 0 }} />}
    </button>
  );
}

const SUPPLIERS = [
  { key: 'all',        label: 'Alle Lieferanten', sub: '12 aktiv' },
  { key: 'airwell',    label: 'Airwell Technology', sub: 'DE · Premium' },
  { key: 'nordflex',   label: 'NordFlex GmbH',     sub: 'DE · Standard' },
  { key: 'meridian',   label: 'Meridian Logistics',sub: 'EU · Premium' },
  { key: 'baltic',     label: 'Baltic Shipping',   sub: 'EU · Standard' },
  { key: 'oceanic',    label: 'Oceanic Supply',    sub: 'Global · Priority' },
];

const fmtDate = d => `${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}.${d.getFullYear()}`;
const toIso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;

export default function SupplierOverviewContent() {
  const today = useMemo(() => new Date('2026-04-14'), []);
  const defaultCustomFrom = useMemo(() => { const d = new Date(today); d.setDate(d.getDate() - 6); return toIso(d); }, [today]);
  const defaultCustomTo   = useMemo(() => toIso(today), [today]);

  const [bannerOpen, setBannerOpen] = useState(true);
  const [range, setRange] = useState('7d');
  const [supplier, setSupplier] = useState('all');
  const [compare, setCompare] = useState(true);
  const [supplierOpen, setSupplierOpen] = useState(false);
  const customDays = 14;

  const integrationsRef = useRef(null);
  const scrollToIntegrations = () => integrationsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div style={{ fontFamily: 'inherit', width: '100%', padding: '24px 32px' }}>

      {/* H1 */}
      <h1 style={{ fontSize: 26, fontWeight: 600, color: '#0F172A', margin: '0 0 20px', letterSpacing: '-0.02em' }}>Supplier</h1>

      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <ToolbarButton icon={Filter} chevron active={supplier !== 'all'} onClick={() => setSupplierOpen(v => !v)}>
            {SUPPLIERS.find(s => s.key === supplier)?.label}
          </ToolbarButton>
          <Dropdown open={supplierOpen} onClose={() => setSupplierOpen(false)}>
            <div style={{ fontSize: 10, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.06em', padding: '6px 10px 4px' }}>
              Lieferant filtern
            </div>
            {SUPPLIERS.map(s => (
              <button
                key={s.key}
                onClick={() => { setSupplier(s.key); setSupplierOpen(false); }}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
                  width: '100%', textAlign: 'left', border: 'none', cursor: 'pointer',
                  padding: '8px 10px', borderRadius: 6,
                  background: supplier === s.key ? '#F1F5F9' : 'transparent',
                }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: supplier === s.key ? 600 : 500, color: '#0F172A' }}>{s.label}</div>
                  <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 1 }}>{s.sub}</div>
                </div>
                {supplier === s.key && <Check size={13} strokeWidth={2} color="#645CFF" />}
              </button>
            ))}
          </Dropdown>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <ToolbarButton active={compare} onClick={() => setCompare(v => !v)}>
            {compare ? 'Vergleich aktiv' : 'Vergleichen'}
          </ToolbarButton>
          <ResolvieDatePicker value={range} onChange={setRange} />
        </div>
      </div>

      {/* Announcement Banner */}
      {bannerOpen && (
        <div style={{
          position: 'relative',
          background: 'linear-gradient(135deg, #EEF0FF 0%, #F8F7FF 60%, #FFFFFF 100%)',
          border: '1px solid #E2E8F0', borderRadius: 14,
          padding: '20px 0 20px 32px', marginBottom: 28,
          display: 'flex', alignItems: 'center', gap: 24,
          overflow: 'hidden',
        }}>
          <button
            onClick={() => setBannerOpen(false)}
            aria-label="Schließen"
            style={{
              position: 'absolute', top: 12, right: 12, zIndex: 2,
              width: 28, height: 28, borderRadius: 8, border: 'none', background: 'transparent',
              color: '#94A3B8', cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}>
            <X size={16} strokeWidth={1.75} />
          </button>

          <div style={{ flex: 1, minWidth: 0, paddingRight: 16 }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              fontSize: 11, fontWeight: 600, color: '#645CFF',
              background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 999,
              padding: '3px 10px', marginBottom: 12, letterSpacing: '.04em', textTransform: 'uppercase',
            }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#645CFF' }} />
              Neu
            </div>
            <div style={{ fontSize: 22, fontWeight: 600, color: '#0F172A', marginBottom: 8, letterSpacing: '-0.015em', lineHeight: 1.25 }}>
              Verbinde deine Tools in einem Panel
            </div>
            <div style={{ fontSize: 14, color: '#475569', lineHeight: 1.55, marginBottom: 14 }}>
              Synchronisiere Shopify, WhatsApp, DHL und mehr — automatisiere Bestell-, Versand- und Kommunikations-Flows ohne Medienbrüche.
            </div>
            <button
              onClick={scrollToIntegrations}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '9px 16px', border: 'none', borderRadius: 8,
                background: '#0F172A', color: '#FFFFFF', fontSize: 13, fontWeight: 500, cursor: 'pointer',
              }}>
              Integrationen ansehen <ArrowRight size={14} strokeWidth={2} />
            </button>
          </div>
          <div style={{ flexShrink: 0, width: 440, alignSelf: 'stretch', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
            <img
              src="/hero-integrations.png"
              alt="Integrations Übersicht"
              style={{
                width: '100%', height: 'auto', display: 'block',
                mixBlendMode: 'multiply',
              }}
            />
          </div>
        </div>
      )}

      {/* KPI Grid */}
      <div ref={integrationsRef} style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 16,
      }}>
        {KPI_DEFS.map((def, i) => <KpiCard key={def.key} def={def} range={range} idx={i} customDays={customDays} />)}
      </div>

    </div>
  );
}
