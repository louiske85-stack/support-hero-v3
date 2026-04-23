import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, RefreshCw, Upload, Filter, ChevronDown, ChevronLeft, X, Info, ArrowRight, ExternalLink, MoreHorizontal, Check, Plus, Settings2, Tag, Archive, Copy, CheckCircle2, ChevronRight as ChevronRightIcon, Zap, MessageCircle } from 'lucide-react';

const PURPLE = '#645CFF';

// Status-Tree — main statuses mit Untergruppierungen
const STATUS_TREE = [
  { key: 'waiting',     label: 'In Wartestellung', subs: ['Tracking ausstehend', 'Wartet auf Label', 'Abholung anstehend'] },
  { key: 'not-found',   label: 'Nicht gefunden',   subs: ['Ungültige Trackingnummer', 'Zusätzliche Informationen erforderlich'] },
  { key: 'info',        label: 'Info erhalten',    subs: ['Label erstellt', 'Versandbestätigung'] },
  { key: 'transit',     label: 'Unterwegs',        subs: ['Abgeholt', 'Auslaufen aus dem Hafen', 'Angekommen im Hafen', 'Zollverarbeitung', 'Zollbefreiung', 'Sortierung', 'In Transit'] },
  { key: 'pickup',      label: 'Abholen',          subs: ['Abholung bereit', 'Abholung verpasst'] },
  { key: 'out-for-del', label: 'Zur Lieferung',    subs: ['In Zustellung', 'Zustellfahrzeug unterwegs', 'Nicht zugestellt — Andere Probleme', 'Nicht zugestellt — Sicherheitsprobleme', 'Nicht zugestellt — Empfänger nicht gefunden', 'Nicht zugestellt — Falsche Adresse', 'Nicht zugestellt — Abgelehnt durch Empfänger'] },
  { key: 'delivered',   label: 'Zugestellt',       subs: ['Erfolgreich', 'Abholstation'] },
  { key: 'warning',     label: 'Warnung',          subs: ['Andere Probleme', 'Rücksendung an den Absender', 'An Absender zurückgeschickt', 'Paket zerstört', 'Paket beschädigt', 'Paket verloren', 'Bestellung storniert', 'Verzögerung beim Versand', 'Abgelehnt durch Empfänger', 'Empfänger nicht gefunden', 'Sicherheitsprobleme', 'SLA-Verstoß', 'Adressproblem', 'Defekt offen'] },
  { key: 'expired',     label: 'Abgelaufen',       subs: ['Tracking abgelaufen'] },
];

function buildStatusTabs(packages) {
  return [
    { key: 'all', label: 'Alle', count: packages.length },
    ...STATUS_TREE.map(s => ({
      key: s.key,
      label: s.label,
      count: packages.filter(p => p.status === s.key).length,
    })),
  ];
}

const CUSTOMERS = [
  'Javier Rubio','Hans Sauerwein','Manfred Traber','Claudia Lauen','Annik Burgdorfer',
  'Marc Pompetzki','Ulrich Demberger','Reinhard Johnson','Petra Schneider','Michael Boos',
  'Laura Keller','Tobias Wagner','Sandra Müller','Florian Schmidt','Mareike Fischer',
  'Kevin Becker','Julia Zimmermann','Niklas Hoffmann','Anna Weber','Patrick Bauer',
  'Sophie Richter','Lukas Meyer','Jennifer Klein','David Wolf','Katharina Schulz',
  'Sebastian Neumann','Vanessa Koch','Dominik Hahn','Melanie Lang','Tim Brandt',
];
const SHOPS = ['Klair Shop','Shower Store','Heimwert','Blood Pressure'];
const TEMPLATES = [
  { status: 'waiting',     statusLabel: 'In Wartestellung', sub: 'Wartet auf Label',                              event: 'Label vom Supplier angefordert',              severity: 'warn', sla: '+0',        deliveryDays: 5,    tagsPool: [] },
  { status: 'waiting',     statusLabel: 'In Wartestellung', sub: 'Abholung anstehend',                            event: 'Paket liegt beim Supplier bereit',            severity: 'warn', sla: '+4 T',      deliveryDays: 7,    tagsPool: [] },
  { status: 'warning',     statusLabel: 'Warnung',          sub: 'Adressproblem',                                 event: 'Zustellung fehlgeschlagen — Adresse prüfen',  severity: 'err',  sla: '+1 T',      deliveryDays: null, tagsPool: [] },
  { status: 'transit',     statusLabel: 'Unterwegs',        sub: 'Sortierung',                                    event: 'Paket im Sortierzentrum Köln',                severity: 'info', sla: '—',         deliveryDays: 2,    tagsPool: ['Priorität'] },
  { status: 'pickup',      statusLabel: 'Abholen',          sub: 'Abholung bereit',                               event: 'Kunde zur Abholung benachrichtigt',           severity: 'warn', sla: '+0',        deliveryDays: 1,    tagsPool: [] },
  { status: 'delivered',   statusLabel: 'Zugestellt',       sub: 'Erfolgreich',                                   event: 'Zustellung erfolgreich',                      severity: 'ok',   sla: 'Pünktlich', deliveryDays: 3,    tagsPool: [] },
  { status: 'warning',     statusLabel: 'Warnung',          sub: 'SLA-Verstoß',                                   event: 'Kein Tracking-Update seit 7 Tagen',           severity: 'err',  sla: '+7 T',      deliveryDays: null, tagsPool: [] },
  { status: 'out-for-del', statusLabel: 'Zur Lieferung',    sub: 'In Zustellung',                                 event: 'Zustellfahrzeug unterwegs',                   severity: 'info', sla: '—',         deliveryDays: 2,    tagsPool: [] },
  { status: 'warning',     statusLabel: 'Warnung',          sub: 'Defekt offen',                                  event: 'Foto-Beweis vom Supplier erhalten',           severity: 'err',  sla: '—',         deliveryDays: null, tagsPool: ['Claim'] },
  { status: 'transit',     statusLabel: 'Unterwegs',        sub: 'In Transit',                                    event: 'Paket hat Deutschland erreicht',              severity: 'info', sla: '—',         deliveryDays: 4,    tagsPool: [] },
  { status: 'not-found',   statusLabel: 'Nicht gefunden',   sub: 'Ungültige Trackingnummer',                      event: 'Tracking-Nr. konnte nicht aufgelöst werden',  severity: 'err',  sla: '—',         deliveryDays: null, tagsPool: [] },
  { status: 'transit',     statusLabel: 'Unterwegs',        sub: 'Zollverarbeitung',                              event: 'Paket im Zoll — Dokumente werden geprüft',    severity: 'info', sla: '—',         deliveryDays: 6,    tagsPool: [] },
  { status: 'out-for-del', statusLabel: 'Zur Lieferung',    sub: 'Nicht zugestellt — Empfänger nicht gefunden',  event: 'Zustellversuch fehlgeschlagen',               severity: 'warn', sla: '+1 T',      deliveryDays: null, tagsPool: [] },
  { status: 'warning',     statusLabel: 'Warnung',          sub: 'Paket beschädigt',                              event: 'Schaden vom Carrier gemeldet',                severity: 'err',  sla: '—',         deliveryDays: null, tagsPool: ['Claim'] },
  { status: 'info',        statusLabel: 'Info erhalten',    sub: 'Label erstellt',                                event: 'Versand-Label erstellt',                      severity: 'info', sla: '—',         deliveryDays: 7,    tagsPool: [] },
];
const CARRIERS_FOR_PREFIX = { DHL: 'DHL', DPD: 'DPD', Hermes: 'HER' };
const DESTS = ['Deutschland','Österreich','Deutschland','Deutschland','Schweiz'];
const LASTS = ['vor 1h','vor 2h','vor 3h','vor 5h','vor 6h','vor 1 T','vor 2 T','gestern'];

function pick(arr, i) { return arr[i % arr.length]; }

const PACKAGES = Array.from({ length: 30 }, (_, i) => {
  const tpl = TEMPLATES[i % TEMPLATES.length];
  const carriers = ['DHL','DPD','Hermes'];
  const platforms = ['shopify','amazon','woocommerce'];
  const carrier = carriers[i % carriers.length];
  const prefix = CARRIERS_FOR_PREFIX[carrier];
  const num1 = String(11000 + i * 37).padStart(5, '0');
  const num2 = String(33000 + i * 113).padStart(5, '0');
  return {
    tracking: `${prefix}-${num1}-${num2}`,
    order: String(1435 - i),
    platform: platforms[i % 3],
    status: tpl.status,
    statusLabel: tpl.statusLabel,
    sub: tpl.sub,
    event: tpl.event,
    carrier,
    dest: pick(DESTS, i),
    deliveryDays: tpl.deliveryDays,
    tags: [...tpl.tagsPool],
    shop: pick(SHOPS, i),
    customer: CUSTOMERS[i % CUSTOMERS.length],
    severity: tpl.severity,
    sla: tpl.sla,
    last: pick(LASTS, i * 2),
  };
});

const CARRIERS = {
  DHL:    { label: 'DHL',    logo: '/logos/carriers/dhl.webp',  blend: false },
  DPD:    { label: 'DPD',    logo: '/logos/carriers/dpd.jpeg',  blend: true },
  Hermes: { label: 'Hermes', logo: '/logos/carriers/hermes.jpg', blend: true },
};

const PLATFORMS = [
  { key: 'shopify',     label: 'Shopify',     logo: '/logos/integrations/shopify.png',     blend: false, nudge: 0 },
  { key: 'amazon',      label: 'Amazon',      logo: '/logos/integrations/amazon.jpg',      blend: true,  nudge: 2 },
  { key: 'woocommerce', label: 'WooCommerce', logo: '/logos/integrations/woocommerce.png', blend: false, nudge: 0 },
];
const PLATFORM_MAP = Object.fromEntries(PLATFORMS.map(p => [p.key, p]));
const PLATFORM_LABELS = Object.fromEntries(PLATFORMS.map(p => [p.key, p.label]));

const COLUMN_DEFS = {
  tracking: {
    label: 'Sendungsverfolgungs-Nr.',
    width: 200,
    render: r => <span style={{ color: '#334155', fontWeight: 500 }}>{r.tracking}</span>,
  },
  order: {
    label: 'Auftragsinfo',
    width: 140,
    render: r => {
      const p = PLATFORM_MAP[r.platform];
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
          <span style={{ padding: '2px 8px', borderRadius: 4, background: '#F1F5F9', fontSize: 11, fontWeight: 500, color: '#475569' }}>#{r.order}</span>
          {p && (
            <span style={{
              width: 18, height: 18, flexShrink: 0,
              marginLeft: p.nudge,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              overflow: 'hidden',
            }}>
              <img
                src={p.logo} alt={p.label}
                style={{
                  maxWidth: '100%', maxHeight: '100%',
                  display: 'block', objectFit: 'contain',
                  mixBlendMode: p.blend ? 'multiply' : 'normal',
                }}
              />
            </span>
          )}
        </span>
      );
    },
  },
  status: {
    label: 'Status',
    width: 180,
    render: r => {
      const t = TONE[r.severity] || TONE.info;
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#334155', fontWeight: 500 }}>
          <span style={{
            width: 8, height: 8, borderRadius: '50%',
            background: t.dot,
            boxShadow: `0 0 0 2px ${t.dot}22, 0 0 6px ${t.dot}88`,
            flexShrink: 0,
          }} />
          {r.statusLabel}
        </span>
      );
    },
  },
  sub: {
    label: 'Unterstatus',
    width: 180,
    render: r => <span style={{ color: '#475569' }}>{r.sub}</span>,
  },
  event: {
    label: 'Letztes Ereignis',
    width: 280,
    render: r => <span style={{ color: '#64748B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>{r.event}</span>,
  },
  carrier: {
    label: 'Carrier',
    width: 130,
    render: r => {
      const c = CARRIERS[r.carrier];
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
          {c && (
            <span style={{ width: 18, height: 18, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <img src={c.logo} alt={c.label} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', mixBlendMode: c.blend ? 'multiply' : 'normal' }} />
            </span>
          )}
          <span style={{ color: '#334155', fontWeight: 500 }}>{r.carrier}</span>
        </span>
      );
    },
  },
  dest: {
    label: 'Ziel',
    width: 130,
    render: r => <span style={{ color: '#334155' }}>{r.dest}</span>,
  },
  delivery: {
    label: 'Lieferzeit',
    width: 110,
    render: r => <span style={{ color: '#334155', fontWeight: 500 }}>{r.deliveryDays == null ? '—' : `${r.deliveryDays} T`}</span>,
  },
  tags: {
    label: 'Tags',
    width: 160,
    render: (r, ctx) => {
      const tags = (ctx?.rowTags?.[r.tracking]) || r.tags || [];
      return tags.map(t => (
        <span key={t} style={{ display: 'inline-flex', alignItems: 'center', padding: '2px 10px', borderRadius: 9999, background: '#FFFFFF', color: '#64748B', fontSize: 10.5, fontWeight: 500, border: '1px solid #E2E8F0', lineHeight: 1, marginRight: 4 }}>{t}</span>
      ));
    },
  },
};

const DEFAULT_COLS = ['tracking', 'order', 'status', 'sub', 'event', 'carrier', 'dest', 'delivery', 'tags'];

// Traffic-light colors — only for status & delivery time (Problem-Indikatoren)
const TONE = {
  ok:   { text: '#059669', bg: '#ECFDF5', dot: '#10B981' },
  warn: { text: '#B45309', bg: '#FEF3C7', dot: '#F59E0B' },
  err:  { text: '#B91C1C', bg: '#FEE2E2', dot: '#EF4444' },
  info: { text: '#475569', bg: '#F1F5F9', dot: '#94A3B8' },
};

function Tabs({ active, onChange, tabs }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-end', flexWrap: 'wrap', gap: 6,
      padding: '14px 20px 0', borderBottom: '1px solid rgba(226,232,240,0.7)',
      flexShrink: 0,
    }}>
      {tabs.map(t => {
        const isActive = t.key === active;
        return (
          <button
            key={t.key}
            onClick={() => onChange(t.key)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '10px 14px 12px', marginBottom: -1,
              border: 'none', background: 'transparent', cursor: 'pointer',
              borderBottom: `2px solid ${isActive ? PURPLE : 'transparent'}`,
              fontSize: 13, fontWeight: isActive ? 600 : 500,
              color: isActive ? '#0F172A' : '#64748B',
              whiteSpace: 'nowrap', fontFamily: 'inherit',
              letterSpacing: '-0.005em',
            }}>
            <span>{t.label}</span>
            <span style={{
              fontSize: 11, fontWeight: 500,
              padding: '1px 7px', borderRadius: 10,
              background: isActive ? '#EEF0FF' : '#F1F5F9',
              color: isActive ? PURPLE : '#94A3B8',
            }}>{t.count}</span>
          </button>
        );
      })}
    </div>
  );
}

function ToolbarSelect({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const active = value && value !== 'Alle';
  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          height: 30, padding: '0 10px', border: '1px solid',
          borderColor: active ? '#0F172A' : '#E2E8F0', borderRadius: 6,
          background: '#FFFFFF', color: active ? '#0F172A' : '#334155',
          fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
        }}>
        {label}: <span style={{ fontWeight: 600 }}>{value}</span>
        <ChevronDown size={12} strokeWidth={2} />
      </button>
      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 20 }} />
          <div style={{
            position: 'absolute', top: 'calc(100% + 4px)', left: 0, zIndex: 21,
            minWidth: 180, background: '#FFFFFF',
            border: '1px solid rgba(226,232,240,0.8)', borderRadius: 8,
            boxShadow: '0 4px 16px rgba(0,0,0,0.08)', padding: 4,
          }}>
            {options.map(opt => (
              <button
                key={opt} onClick={() => { onChange(opt); setOpen(false); }}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  width: '100%', textAlign: 'left', border: 'none', cursor: 'pointer',
                  padding: '7px 10px', borderRadius: 6,
                  background: value === opt ? '#F1F5F9' : 'transparent',
                  fontSize: 13, fontWeight: value === opt ? 500 : 400,
                  color: value === opt ? '#0F172A' : '#334155',
                  transition: 'background 100ms',
                }}
                onMouseEnter={e => { if (value !== opt) e.currentTarget.style.background = '#F8FAFC'; }}
                onMouseLeave={e => { if (value !== opt) e.currentTarget.style.background = 'transparent'; }}>
                <span style={{ flex: 1 }}>{opt}</span>
                {value === opt && <Check size={13} color="#0F172A" strokeWidth={2} />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function IconBtn({ icon: Icon, title, onClick, active }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick} title={title}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        width: 30, height: 30, border: '1px solid #E2E8F0', borderRadius: 6,
        cursor: 'pointer', padding: 0,
        background: active ? '#F1F5F9' : (hov ? '#F8FAFC' : '#FFFFFF'),
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
      <Icon size={14} color="#64748B" strokeWidth={1.8} />
    </button>
  );
}

function SeverityDot({ severity }) {
  const c = (TONE[severity] || TONE.info).dot;
  return <span style={{ width: 6, height: 6, borderRadius: '50%', background: c, display: 'inline-block', flexShrink: 0 }} />;
}

function TipBanner({ onClose }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '8px 20px', margin: '10px 20px 0',
      background: '#F8FAFC', borderRadius: 8, fontSize: 12, color: '#475569',
      border: '1px solid rgba(226,232,240,0.8)',
    }}>
      <Info size={13} strokeWidth={1.75} color="#64748B" />
      <span style={{ flex: 1 }}>
        <strong style={{ fontWeight: 600, color: '#0F172A' }}>Tipp:</strong> Ziehe Spalten an der Kopfzeile, um sie neu anzuordnen. Halte <kbd style={kbdStyle}>Umschalt</kbd> gedrückt, um Reihenfolge zu sperren.
      </span>
      <button onClick={onClose} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#94A3B8', padding: 0, display: 'flex' }}>
        <X size={14} strokeWidth={1.75} />
      </button>
    </div>
  );
}

const kbdStyle = {
  fontFamily: 'inherit', fontSize: 10.5, fontWeight: 600,
  background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 3,
  padding: '1px 5px', color: '#475569', margin: '0 2px',
};

function KlaviyoLogo({ size = 16 }) {
  return (
    <img src="/logos/integrations/klaviyo.png" alt="Klaviyo"
      style={{ width: size, height: size, objectFit: 'contain', display: 'block', borderRadius: '50%' }} />
  );
}

function WhatsAppIcon({ size = 14 }) {
  return (
    <img src="/logos/channels/whatsapp.webp" alt="WhatsApp"
      style={{ width: size, height: size, objectFit: 'contain', display: 'block' }} />
  );
}

function ShopifyIcon({ size = 14 }) {
  return (
    <img src="/logos/integrations/shopify.png" alt="Shopify"
      style={{ width: size, height: size, objectFit: 'contain', display: 'block' }} />
  );
}

function QuickActionBtn({ logo, label, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button type="button" onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        width: '100%', padding: '8px 10px',
        background: hov ? '#F8FAFC' : 'transparent',
        border: '1px solid #E2E8F0',
        borderRadius: 8, cursor: 'pointer',
        transition: 'all 120ms',
        fontFamily: 'inherit',
      }}>
      <span style={{ width: 16, height: 16, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {logo}
      </span>
      <span style={{ fontSize: 12, fontWeight: 500, color: hov ? '#334155' : '#475569' }}>
        {label}
      </span>
      <ArrowRight size={12} color="#CBD5E1" strokeWidth={1.8} style={{ marginLeft: 'auto' }} />
    </button>
  );
}

function DrawerTagPicker({ tags, assigned, onPick, onCreate, onClose }) {
  const [q, setQ] = useState('');
  const [newVal, setNewVal] = useState('');
  const filtered = tags.filter(t => t.toLowerCase().includes(q.toLowerCase()) && !assigned.includes(t));
  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 20 }} />
      <div style={{
        position: 'absolute', top: 'calc(100% + 6px)', right: 0, zIndex: 21,
        width: 240, background: '#FFFFFF',
        border: '1px solid rgba(226,232,240,0.8)', borderRadius: 8,
        boxShadow: '0 4px 16px rgba(0,0,0,0.08)', padding: 4,
      }}>
        <div style={{ padding: '6px 8px 4px' }}>
          <input
            autoFocus
            value={q} onChange={e => setQ(e.target.value)}
            placeholder="Tag suchen oder erstellen…"
            onKeyDown={e => {
              if (e.key === 'Enter' && q.trim()) {
                if (tags.includes(q.trim())) onPick(q.trim());
                else onCreate(q.trim());
                setQ('');
              }
            }}
            style={{
              width: '100%', height: 28, fontSize: 12,
              border: '1px solid #E2E8F0', borderRadius: 6,
              padding: '0 10px', color: '#334155',
              outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
            }}
          />
        </div>
        <div style={{ maxHeight: 180, overflowY: 'auto' }}>
          {filtered.length === 0 && q.trim() && !tags.includes(q.trim()) && (
            <button type="button" onClick={() => { onCreate(q.trim()); setQ(''); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 6, width: '100%', textAlign: 'left',
                border: 'none', cursor: 'pointer', padding: '7px 10px', borderRadius: 6,
                background: 'transparent', color: '#334155', fontSize: 12, fontWeight: 500, fontFamily: 'inherit',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#F8FAFC'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
              <Plus size={12} strokeWidth={2} />
              Tag „{q.trim()}" erstellen
            </button>
          )}
          {filtered.map(t => (
            <button key={t} type="button" onClick={() => { onPick(t); setQ(''); }}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                width: '100%', textAlign: 'left', border: 'none', cursor: 'pointer',
                padding: '7px 10px', borderRadius: 6,
                background: 'transparent', color: '#334155', fontSize: 12, fontWeight: 500, fontFamily: 'inherit',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#F8FAFC'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
              <span style={{ padding: '1px 8px', borderRadius: 9999, background: '#F1F5F9', color: '#475569', fontSize: 11 }}>{t}</span>
            </button>
          ))}
          {filtered.length === 0 && !q.trim() && (
            <div style={{ padding: '8px 10px', fontSize: 12, color: '#94A3B8' }}>Alle Tags sind bereits zugeordnet.</div>
          )}
        </div>
      </div>
    </>
  );
}

function Accordion({ title, rightAction, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ borderBottom: '1px solid #E2E8F0' }}>
      <button onClick={() => setOpen(v => !v)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 6,
          padding: '12px 16px', background: 'none', border: 'none', cursor: 'pointer',
          fontFamily: 'inherit',
        }}>
        <span style={{
          fontSize: 11, fontWeight: 600, textTransform: 'uppercase',
          letterSpacing: '0.05em', color: '#64748B', flex: 1, textAlign: 'left',
        }}>{title}</span>
        {rightAction && (
          <span onClick={e => { e.stopPropagation(); rightAction.onClick?.(); }}
            style={{ fontSize: 11, color: '#645CFF', fontWeight: 500 }}>
            {rightAction.label}
          </span>
        )}
        <ChevronDown size={14} color="#94A3B8" strokeWidth={1.8}
          style={{ transition: 'transform 200ms ease', transform: open ? 'rotate(0)' : 'rotate(-90deg)', flexShrink: 0 }} />
      </button>
      <div style={{ overflow: 'hidden', maxHeight: open ? 2000 : 0, transition: 'max-height 250ms ease' }}>
        <div style={{ padding: '0 16px 14px' }}>{children}</div>
      </div>
    </div>
  );
}

function CarrierBadge({ carrier, size = 24 }) {
  const c = CARRIERS[carrier];
  if (!c) return null;
  return (
    <span style={{
      width: size, height: size, borderRadius: 6,
      background: '#FFFFFF', border: '1px solid #E2E8F0',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      overflow: 'hidden',
    }}>
      <img src={c.logo} alt={c.label}
        style={{ maxWidth: '80%', maxHeight: '80%', objectFit: 'contain', mixBlendMode: c.blend ? 'multiply' : 'normal' }} />
    </span>
  );
}

function PackageDetail({ pkg, onClose, onPrev, onNext, hasPrev, hasNext, rowTags, tagLibrary, applyTagToTracking, removeTagFromTracking, createTagAndApply, archived, onToggleArchive }) {
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);
  const [tagPickerOpen, setTagPickerOpen] = useState(false);

  const showToast = (msg) => {
    setToast({ msg, id: Date.now() });
    setTimeout(() => setToast(t => (t && t.msg === msg ? null : t)), 1600);
  };
  const copyValue = async (value, label) => {
    try { await navigator.clipboard.writeText(String(value)); showToast(`${label} kopiert`); } catch {}
  };
  if (!pkg) return null;
  const tone = TONE[pkg.severity] || TONE.info;
  const platform = PLATFORM_MAP[pkg.platform];
  const isDelivered = pkg.status === 'delivered';
  const originCarrier = ['DPD', 'Hermes', 'DHL'][Number(pkg.order) % 3];
  const lastMileCarrier = pkg.carrier;
  const isArchived = archived?.has(pkg.tracking);
  const currentTags = rowTags?.[pkg.tracking] || [];

  const copyTracking = async () => {
    try {
      await navigator.clipboard.writeText(pkg.tracking);
      setCopied(true); setTimeout(() => setCopied(false), 1400);
      showToast('Tracking-Nr. kopiert');
    } catch {}
  };

  const eventsDE = [
    { place: 'DE, Deutschland',      desc: 'Der Empfänger hat das Paket aus der Packstation abgeholt.',                 date: '13.04.2026 17:57', active: isDelivered },
    { place: 'Hannover, Deutschland',desc: 'Paket ist zur Abholung bereit in Packstation 197',                          date: '12.04.2026 16:00' },
    { place: 'Deutschland',          desc: 'Zustellung fehlgeschlagen — Weiterleitung an Packstation. Empfänger benachrichtigt.', date: '12.04.2026 10:50' },
    { place: 'Deutschland',          desc: 'Paket wurde ins Zustellfahrzeug geladen. Zustellung wird heute erfolgen.',  date: '12.04.2026 09:35' },
    { place: 'Kitzingen, Deutschland', desc: 'Paket ist in der Region des Empfängers angekommen.',                       date: '12.04.2026 01:33' },
    { place: 'Neuwied, Deutschland', desc: 'Paket wurde im Paketzentrum bearbeitet.',                                    date: '11.04.2026 10:40' },
    { place: 'Deutschland',          desc: 'Paket verlässt Transitzentrum',                                              date: '10.04.2026 16:28' },
    { place: 'BE, Belgien',          desc: 'Ankunft im Transitzentrum',                                                  date: '09.04.2026 20:07' },
    { place: 'Deutschland',          desc: 'Aus Zoll freigegeben',                                                       date: '09.04.2026 16:14' },
  ];
  const eventsEN = [
    { place: 'DE, Germany',       desc: 'The recipient has picked up the shipment from the parcel station.',    date: '13.04.2026 17:57', active: isDelivered },
    { place: 'Hannover, Germany', desc: 'Shipment ready for pickup at Packstation 197',                         date: '12.04.2026 16:00' },
    { place: 'Germany',           desc: 'Delivery failed — rerouted to parcel station. Recipient notified.',     date: '12.04.2026 10:50' },
    { place: 'Germany',           desc: 'Shipment loaded onto delivery vehicle. Delivery expected today.',       date: '12.04.2026 09:35' },
    { place: 'Kitzingen, Germany',desc: 'Shipment arrived in the recipient region.',                             date: '12.04.2026 01:33' },
    { place: 'Neuwied, Germany',  desc: 'Shipment processed at parcel center.',                                  date: '11.04.2026 10:40' },
    { place: 'Germany',           desc: 'Shipment departed transit center',                                      date: '10.04.2026 16:28' },
    { place: 'BE, Belgium',       desc: 'Arrived at transit center',                                             date: '09.04.2026 20:07' },
    { place: 'Germany',           desc: 'Released from customs',                                                 date: '09.04.2026 16:14' },
  ];
  const events = eventsDE;

  return (
    <div style={{
      position: 'fixed', top: 0, right: 0, bottom: 0, width: 'min(95vw, 1040px)',
      background: '#F8FAFC', borderLeft: '1px solid #E2E8F0',
      boxShadow: '-8px 0 24px rgba(15,23,42,0.08)', zIndex: 40,
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Header */}
      <div style={{
        height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 20px', borderBottom: '1px solid #E2E8F0', background: '#FFFFFF', flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
          <button onClick={onClose} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 4, display: 'flex', color: '#64748B' }}>
            <ChevronLeft size={18} strokeWidth={1.75} />
          </button>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.01em' }}>{pkg.tracking}</div>
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 1 }}>Last-Mile-Sendungsnummer: {pkg.tracking}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button type="button" onClick={() => onToggleArchive?.(pkg.tracking)}
            style={{ ...headerBtn, ...(isArchived ? { background: '#F1F5F9', color: '#0F172A', fontWeight: 600 } : null) }}>
            <Archive size={12} strokeWidth={1.75} />{isArchived ? 'Archiviert' : 'Archivieren'}
          </button>
          <button type="button" onClick={copyTracking} style={headerBtn}>
            {copied ? <Check size={12} strokeWidth={2} /> : <Copy size={12} strokeWidth={1.75} />}
            {copied ? 'Kopiert' : 'Tracking-Nr. kopieren'}
          </button>
          <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #E2E8F0', borderRadius: 6, marginLeft: 4 }}>
            <button type="button" disabled={!hasPrev} onClick={onPrev}
              title="Vorheriges Paket"
              style={{ ...navBtnStyle, cursor: hasPrev ? 'pointer' : 'not-allowed', opacity: hasPrev ? 1 : 0.4 }}>
              <ChevronLeft size={14} color="#94A3B8" strokeWidth={1.8} />
            </button>
            <div style={{ width: 1, alignSelf: 'stretch', background: '#E2E8F0' }} />
            <button type="button" disabled={!hasNext} onClick={onNext}
              title="Nächstes Paket"
              style={{ ...navBtnStyle, cursor: hasNext ? 'pointer' : 'not-allowed', opacity: hasNext ? 1 : 0.4 }}>
              <ChevronRightIcon size={14} color="#94A3B8" strokeWidth={1.8} />
            </button>
          </div>
          <button onClick={onClose} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 4, display: 'flex', color: '#64748B', marginLeft: 4 }}>
            <X size={16} strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* Body: 2 columns */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', gap: 16, padding: 16 }}>
        {/* Left column: Status + Tracking */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Status Card — mostly neutral, only dot + progress keep tone */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <CheckCircle2 size={18} color="#64748B" strokeWidth={2} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: tone.dot, boxShadow: `0 0 6px ${tone.dot}` }} />
                    <span style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>{pkg.statusLabel}</span>
                  </div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 4, display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <CarrierBadge carrier={originCarrier} size={16} />
                    <span>{originCarrier}</span>
                    <span style={{ color: '#CBD5E1' }}>→</span>
                    <CarrierBadge carrier={lastMileCarrier} size={16} />
                    <span style={{ fontWeight: 600, color: '#334155' }}>{lastMileCarrier}</span>
                    <span style={{ color: '#94A3B8' }}>· {pkg.dest}</span>
                  </div>
                </div>
              </div>
              <button style={{ background: 'transparent', border: 'none', color: '#64748B', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}>Weitere Informationen</button>
            </div>
            <div style={{ fontSize: 12, color: '#475569', marginBottom: 12 }}>
              Unterstatus: {pkg.sub} · Zeitpunkt der Lieferung: {pkg.deliveryDays == null ? '—' : `in ${pkg.deliveryDays} Tagen`}
            </div>
            {/* Progress bar — keeps tone color */}
            <div style={{ position: 'relative', height: 4, background: '#F1F5F9', borderRadius: 2, marginBottom: 10 }}>
              <div style={{
                position: 'absolute', top: 0, left: 0, height: '100%',
                width: isDelivered ? '100%' : '60%',
                background: tone.dot, borderRadius: 2,
              }} />
            </div>
            <div style={{ fontSize: 12, color: '#475569', fontWeight: 500 }}>
              {isDelivered ? 'Paket wurde erfolgreich zugestellt.' : pkg.event}
            </div>
          </div>

          {/* Tracking Events */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                Tracking-Informationen <span style={{ color: '#94A3B8', fontWeight: 500, marginLeft: 6 }}>Benachrichtigungsverlauf</span>
              </div>
            </div>

            {/* Last-mile carrier row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', borderBottom: '1px solid #F1F5F9', marginBottom: 10 }}>
              <CarrierBadge carrier={lastMileCarrier} size={26} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>{CARRIERS[lastMileCarrier]?.label || lastMileCarrier}</div>
                <div style={{ fontSize: 11, color: '#94A3B8' }}>Last Mile · Kein Telefon</div>
              </div>
              <span style={{ fontSize: 11, fontWeight: 500, color: tone.text, background: tone.bg, padding: '2px 8px', borderRadius: 4 }}>aktiv</span>
            </div>

            <div>
              {events.map((e, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, paddingBottom: i < events.length - 1 ? 14 : 0 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 14, flexShrink: 0, paddingTop: 3 }}>
                    <span style={{
                      width: e.active ? 12 : 8, height: e.active ? 12 : 8,
                      borderRadius: '50%',
                      background: e.active ? '#0F172A' : '#FFFFFF',
                      border: e.active ? 'none' : '1.5px solid #CBD5E1',
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {e.active && <Check size={8} color="#FFFFFF" strokeWidth={3} />}
                    </span>
                    {i < events.length - 1 && (
                      <span style={{ flex: 1, width: 1, background: '#E2E8F0', marginTop: 4 }} />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0, paddingBottom: 4 }}>
                    <div style={{ fontSize: 12, fontWeight: 500, color: '#334155', lineHeight: 1.5 }}>
                      <span style={{ fontWeight: 600, color: '#0F172A' }}>{e.place}</span>, {e.desc}
                    </div>
                    <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>{e.date}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Schnellaktionen */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <Zap size={13} color="#94A3B8" strokeWidth={1.8} />
              <span style={{ fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '.05em' }}>Schnellaktionen</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <QuickActionBtn
                logo={<KlaviyoLogo />}
                label="E-Mail an Kunden senden"
                onClick={() => showToast('Klaviyo-E-Mail vorbereitet')}
              />
              <QuickActionBtn
                logo={<WhatsAppIcon />}
                label="WhatsApp an Kunden"
                onClick={() => showToast('WhatsApp-Nachricht vorbereitet')}
              />
              <QuickActionBtn
                logo={<ShopifyIcon />}
                label="Ersatzlieferung erstellen"
                onClick={() => showToast('Ersatzbestellung erstellt')}
              />
            </div>
          </div>
        </div>

        {/* Right column: Info sections */}
        <div style={{ width: 340, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Platform order */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              {platform && (
                <span style={{ width: 16, height: 16, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img src={platform.logo} alt={platform.label} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', mixBlendMode: platform.blend ? 'multiply' : 'normal' }} />
                </span>
              )}
              <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{platform?.label || 'Bestellung'}-Bestellung</span>
            </div>
            <DetailRow label="Nummer der Bestellung" value={`#${pkg.order}`} copyable onCopy={copyValue} />
            <DetailRow label="Laden" value={pkg.shop} />
            <DetailRow label="Bestellter Betrag" value="€59,89" />
            <DetailRow label="Status der Bestellung" value="Open · Shipped · Paid" />
            <DetailRow label="Bestellt am" value="08.04.2026 18:42" />
            <DetailRow label="Versandart" value="4PX Priority" />
            <DetailRow label="Versandzeit" value="09.04.2026 07:30" />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, marginTop: 6 }}>
              <span style={{ fontSize: 11, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.06em', fontWeight: 600 }}>Bestell-Tag</span>
              <span style={{ padding: '2px 10px', borderRadius: 9999, background: '#FFFFFF', color: '#64748B', fontSize: 11, fontWeight: 500, border: '1px solid #E2E8F0' }}>Kaching Bundles</span>
            </div>
          </div>

          {/* Carrier-Kette */}
          <div style={cardStyle}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 10 }}>Carrier-Kette</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 0' }}>
              <CarrierBadge carrier={originCarrier} size={28} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>{originCarrier}</div>
                <div style={{ fontSize: 11, color: '#94A3B8' }}>First Mile</div>
              </div>
            </div>
            <div style={{ paddingLeft: 13, padding: '2px 0 2px 13px' }}>
              <span style={{ display: 'inline-block', width: 1, height: 14, background: '#E2E8F0' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 0' }}>
              <CarrierBadge carrier={lastMileCarrier} size={28} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>{lastMileCarrier}</div>
                <div style={{ fontSize: 11, color: '#94A3B8' }}>Last Mile</div>
              </div>
              <span style={{ fontSize: 11, fontWeight: 500, color: tone.text, background: tone.bg, padding: '2px 8px', borderRadius: 4 }}>aktiv</span>
            </div>
          </div>

          {/* Sendungs-Tags */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: currentTags.length ? 10 : 8, position: 'relative' }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>Sendungs-Tags</span>
              <button type="button" onClick={() => setTagPickerOpen(v => !v)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748B', fontSize: 12, fontWeight: 500, padding: 0 }}>
                {tagPickerOpen ? 'Schließen' : '+ Tag hinzufügen'}
              </button>
              {tagPickerOpen && (
                <DrawerTagPicker
                  tags={tagLibrary || []}
                  assigned={currentTags}
                  onPick={(name) => { applyTagToTracking?.(pkg.tracking, name); }}
                  onCreate={(name) => { createTagAndApply?.(pkg.tracking, name); }}
                  onClose={() => setTagPickerOpen(false)}
                />
              )}
            </div>
            {currentTags.length === 0 ? (
              <div style={{ fontSize: 12, color: '#94A3B8' }}>Noch keine Tags.</div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {currentTags.map(t => (
                  <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 4px 2px 10px', borderRadius: 9999, background: '#FFFFFF', color: '#334155', fontSize: 11, fontWeight: 500, border: '1px solid #E2E8F0', lineHeight: 1 }}>
                    {t}
                    <button type="button" onClick={() => removeTagFromTracking?.(pkg.tracking, t)}
                      style={{ border: 'none', background: 'transparent', color: '#94A3B8', cursor: 'pointer', padding: 2, display: 'flex' }}>
                      <X size={10} strokeWidth={2} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Produkte */}
          <div style={cardStyle}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 12 }}>Produkte</div>
            {[
              { name: 'Filterpaket 5 Stk',  old: '€24,90', now: '€19,90', qty: 1 },
              { name: 'klair Filter Duschkopf', old: '€50,00', now: '€39,99', qty: 1 },
            ].map((p, i, arr) => (
              <div key={i} style={{ display: 'flex', gap: 10, paddingBottom: 12, borderBottom: i < arr.length - 1 ? '1px solid #F1F5F9' : 'none', marginBottom: i < arr.length - 1 ? 12 : 0 }}>
                <div style={{ width: 42, height: 42, borderRadius: 6, background: '#F1F5F9', flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>{p.name}</div>
                  <div style={{ marginTop: 6, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '3px 10px', fontSize: 11 }}>
                    <span style={{ color: '#94A3B8' }}>Preis</span><span style={{ color: '#475569', textAlign: 'right' }}><span style={{ textDecoration: 'line-through', color: '#CBD5E1', marginRight: 4 }}>{p.old}</span>{p.now}</span>
                    <span style={{ color: '#94A3B8' }}>Menge</span><span style={{ color: '#475569', textAlign: 'right' }}>{p.qty}</span>
                  </div>
                </div>
              </div>
            ))}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 12, marginTop: 12, borderTop: '1px solid #F1F5F9' }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>Zwischensumme</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>€59,89</span>
            </div>
          </div>

          {/* Kunde */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>Kunde</span>
              <button style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748B', fontSize: 12, fontWeight: 500, padding: 0 }}>Update Historie</button>
            </div>
            <DetailRow label="Name" value={pkg.customer} />
            <DetailRow label="E-Mail" value={`${pkg.customer.toLowerCase().replace(' ', '.')}@gmail.com`} copyable onCopy={copyValue} />
          </div>

          {/* Empfänger */}
          <div style={cardStyle}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 10 }}>Informationen zum Empfänger</div>
            <DetailRow label="Name" value={pkg.customer} />
            <DetailRow label="Quittungskontakt" value="—" />
            <DetailRow label="Adresse" value="Konrad-Adenauer-Straße 12, 53113 Bonn" copyable onCopy={copyValue} />
          </div>
        </div>
      </div>

      {/* Copy toast */}
      {toast && (
        <div key={toast.id} style={{
          position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)',
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: '#0F172A', color: '#FFFFFF',
          fontSize: 12, fontWeight: 500, padding: '8px 14px', borderRadius: 8,
          boxShadow: '0 10px 24px -4px rgba(15,23,42,0.25), 0 4px 8px -2px rgba(15,23,42,0.15)',
          animation: 'toastPop 1600ms ease forwards',
          pointerEvents: 'none', zIndex: 50,
        }}>
          <Check size={13} strokeWidth={2.25} />
          {toast.msg}
          <style>{`
            @keyframes toastPop {
              0%   { opacity: 0; transform: translateX(-50%) translateY(8px); }
              10%  { opacity: 1; transform: translateX(-50%) translateY(0); }
              85%  { opacity: 1; transform: translateX(-50%) translateY(0); }
              100% { opacity: 0; transform: translateX(-50%) translateY(-4px); }
            }
          `}</style>
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value, copyable, onCopy }) {
  const [justCopied, setJustCopied] = useState(false);
  const handleCopy = () => {
    onCopy?.(value, label);
    setJustCopied(true);
    setTimeout(() => setJustCopied(false), 1000);
  };
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '5px 0', borderBottom: '1px solid #F1F5F9', alignItems: 'center' }}>
      <span style={{ fontSize: 11.5, color: '#94A3B8', flexShrink: 0 }}>{label}</span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5, fontWeight: 500, color: '#0F172A', textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{value}</span>
        {copyable && (
          <button
            type="button"
            onClick={handleCopy}
            title="Kopieren"
            style={{
              flexShrink: 0, cursor: 'pointer',
              background: 'transparent', border: 'none', padding: 2, display: 'inline-flex',
              color: justCopied ? '#0F172A' : '#94A3B8',
              transition: 'color 150ms, transform 150ms',
              transform: justCopied ? 'scale(1.15)' : 'scale(1)',
            }}>
            {justCopied ? <Check size={11} strokeWidth={2.25} /> : <Copy size={11} strokeWidth={1.75} />}
          </button>
        )}
      </span>
    </div>
  );
}

const cardStyle = {
  background: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: 10,
  padding: 16,
};

const headerBtn = {
  display: 'inline-flex', alignItems: 'center', gap: 5,
  height: 28, padding: '0 10px', borderRadius: 6,
  border: '1px solid #E2E8F0', background: '#FFFFFF',
  color: '#334155', fontSize: 12, fontWeight: 500, cursor: 'pointer',
  fontFamily: 'inherit',
};

const navBtnStyle = {
  width: 26, height: 26,
  background: 'transparent',
  border: 'none', cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  padding: 0,
};

function InfoRow({ label, value, tone }) {
  const color = tone ? (TONE[tone] || TONE.info).text : '#0F172A';
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '6px 0', borderBottom: '1px solid #F1F5F9' }}>
      <span style={{ fontSize: 12, color: '#94A3B8', flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 500, color, textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value}</span>
    </div>
  );
}

const primBtn = {
  display: 'inline-flex', alignItems: 'center', gap: 5,
  height: 32, padding: '0 12px', border: 'none', borderRadius: 6,
  background: '#0F172A', color: '#FFFFFF', fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
};
const secBtn = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5,
  height: 32, padding: '0 12px', borderRadius: 6,
  border: '1px solid #E2E8F0', background: '#FFFFFF',
  color: '#0F172A', fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
};

function TagPickerDropdown({ open, onClose, tags, onPick, onCreate }) {
  const [newTag, setNewTag] = useState('');
  if (!open) return null;
  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 20 }} />
      <div style={{
        position: 'absolute', top: 'calc(100% + 4px)', right: 0, zIndex: 21,
        minWidth: 220, background: '#FFFFFF',
        border: '1px solid #E2E8F0', borderRadius: 8,
        boxShadow: '0 8px 24px rgba(15,23,42,0.08)', padding: 4,
      }}>
        <div style={{ fontSize: 10, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.06em', padding: '6px 10px 4px' }}>
          Tag auswählen
        </div>
        {tags.length === 0 && (
          <div style={{ padding: '8px 10px', fontSize: 12, color: '#94A3B8' }}>Noch keine Tags</div>
        )}
        {tags.map(t => (
          <button key={t} type="button" onClick={() => onPick(t)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              width: '100%', textAlign: 'left', border: 'none', cursor: 'pointer',
              padding: '6px 10px', borderRadius: 5,
              background: 'transparent', color: '#334155', fontSize: 12, fontWeight: 500,
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#F8FAFC'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
            <span style={{ padding: '2px 10px', borderRadius: 9999, background: '#FFFFFF', color: '#64748B', fontSize: 10.5, fontWeight: 500, border: '1px solid #E2E8F0', lineHeight: 1 }}>{t}</span>
          </button>
        ))}
        <div style={{ height: 1, background: '#F1F5F9', margin: '4px 0' }} />
        <div style={{ padding: '6px 8px' }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 4 }}>
            Neuen Tag erstellen
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            <input
              value={newTag} onChange={e => setNewTag(e.target.value)}
              placeholder="Name..."
              onKeyDown={e => { if (e.key === 'Enter' && newTag.trim()) { onCreate(newTag); setNewTag(''); } }}
              style={{
                flex: 1, height: 26, fontSize: 12,
                border: '1px solid #E2E8F0', borderRadius: 5,
                padding: '0 8px', color: '#334155',
                outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
              }}
            />
            <button type="button"
              onClick={() => { if (newTag.trim()) { onCreate(newTag); setNewTag(''); } }}
              style={{
                height: 26, padding: '0 10px', borderRadius: 5, border: 'none',
                background: '#0F172A', color: '#FFFFFF', fontSize: 11, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
              }}>
              +
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function TagManagerDropdown({ open, onClose, tags, onRename, onDelete, onCreate }) {
  const [editing, setEditing] = useState(null);
  const [editVal, setEditVal] = useState('');
  const [newTag, setNewTag] = useState('');
  if (!open) return null;
  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 20 }} />
      <div style={{
        position: 'absolute', top: 'calc(100% + 4px)', right: 0, zIndex: 21,
        width: 280, background: '#FFFFFF',
        border: '1px solid #E2E8F0', borderRadius: 8,
        boxShadow: '0 8px 24px rgba(15,23,42,0.08)', padding: 4,
      }}>
        <div style={{ fontSize: 10, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.06em', padding: '6px 10px 4px' }}>
          Tags verwalten
        </div>
        {tags.length === 0 && (
          <div style={{ padding: '8px 10px', fontSize: 12, color: '#94A3B8' }}>Keine Tags</div>
        )}
        {tags.map(t => {
          const isEdit = editing === t;
          return (
            <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 8px', borderRadius: 5 }}>
              {isEdit ? (
                <>
                  <input
                    autoFocus value={editVal} onChange={e => setEditVal(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') { onRename(t, editVal); setEditing(null); }
                      if (e.key === 'Escape') setEditing(null);
                    }}
                    style={{ flex: 1, height: 24, fontSize: 12, border: '1px solid #0F172A', borderRadius: 4, padding: '0 6px', outline: 'none', fontFamily: 'inherit' }}
                  />
                  <button type="button" onClick={() => { onRename(t, editVal); setEditing(null); }}
                    style={{ border: 'none', background: '#0F172A', color: '#FFFFFF', fontSize: 11, fontWeight: 500, padding: '3px 8px', borderRadius: 4, cursor: 'pointer', fontFamily: 'inherit' }}>OK</button>
                </>
              ) : (
                <>
                  <span style={{ padding: '2px 10px', borderRadius: 9999, background: '#FFFFFF', color: '#64748B', fontSize: 11, fontWeight: 500, border: '1px solid #E2E8F0', lineHeight: 1, alignSelf: 'flex-start' }}>{t}</span>
                  <button type="button" onClick={() => { setEditing(t); setEditVal(t); }}
                    style={{ border: 'none', background: 'transparent', color: '#64748B', fontSize: 11, fontWeight: 500, cursor: 'pointer', padding: '2px 6px', fontFamily: 'inherit' }}>
                    Umbenennen
                  </button>
                  <button type="button" onClick={() => onDelete(t)}
                    style={{ border: 'none', background: 'transparent', color: '#B91C1C', fontSize: 11, fontWeight: 500, cursor: 'pointer', padding: '2px 6px', fontFamily: 'inherit' }}>
                    Löschen
                  </button>
                </>
              )}
            </div>
          );
        })}
        <div style={{ height: 1, background: '#F1F5F9', margin: '4px 0' }} />
        <div style={{ padding: '6px 8px' }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 4 }}>
            Neuer Tag
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            <input
              value={newTag} onChange={e => setNewTag(e.target.value)}
              placeholder="Name..."
              onKeyDown={e => { if (e.key === 'Enter' && newTag.trim()) { onCreate(newTag); setNewTag(''); } }}
              style={{
                flex: 1, height: 26, fontSize: 12,
                border: '1px solid #E2E8F0', borderRadius: 5,
                padding: '0 8px', color: '#334155',
                outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
              }}
            />
            <button type="button"
              onClick={() => { if (newTag.trim()) { onCreate(newTag); setNewTag(''); } }}
              style={{
                height: 26, padding: '0 10px', borderRadius: 5, border: 'none',
                background: '#0F172A', color: '#FFFFFF', fontSize: 11, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
              }}>
              +
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function PackageTable({ rows, cols, widths, onReorder, onResize, sel, toggle, allChecked, toggleAll, onRowClick, ctx }) {
  const [dragKey, setDragKey] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);

  function startResize(key, e) {
    e.preventDefault(); e.stopPropagation();
    const startX = e.clientX;
    const startW = widths[key];
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    function move(ev) {
      const dx = ev.clientX - startX;
      onResize(key, Math.max(60, startW + dx));
    }
    function up() {
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  }

  return (
    <div style={{ flex: 1, overflowX: 'hidden', overflowY: 'auto', padding: '12px 0 0' }}>
      <table style={{ borderCollapse: 'separate', borderSpacing: 0, fontSize: 12, tableLayout: 'fixed', width: '100%' }}>
        <colgroup>
          <col style={{ width: 40 }} />
          {cols.map(k => <col key={k} style={{ width: widths[k] }} />)}
        </colgroup>
        <thead>
          <tr>
            <th style={{ ...thStyle, paddingLeft: 20 }}>
              <input type="checkbox" checked={allChecked} onChange={toggleAll} style={{ cursor: 'pointer' }} />
            </th>
            {cols.map(k => {
              const def = COLUMN_DEFS[k];
              const isDrag = dragKey === k;
              const isTarget = dropTarget === k && dragKey && dragKey !== k;
              return (
                <th
                  key={k}
                  draggable
                  onDragStart={(e) => { setDragKey(k); e.dataTransfer.effectAllowed = 'move'; }}
                  onDragOver={(e) => { e.preventDefault(); if (dragKey && dragKey !== k) setDropTarget(k); }}
                  onDragLeave={() => setDropTarget(t => t === k ? null : t)}
                  onDrop={(e) => { e.preventDefault(); if (dragKey && dragKey !== k) onReorder(dragKey, k); setDragKey(null); setDropTarget(null); }}
                  onDragEnd={() => { setDragKey(null); setDropTarget(null); }}
                  style={{
                    ...thStyle,
                    position: 'sticky', top: 0,
                    cursor: 'grab',
                    opacity: isDrag ? 0.5 : 1,
                    boxShadow: isTarget ? 'inset 3px 0 0 #0F172A' : 'none',
                    userSelect: 'none',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    {def.label}
                  </span>
                  {/* Resize handle */}
                  <span
                    draggable={false}
                    onMouseDown={(e) => startResize(k, e)}
                    onDragStart={e => { e.preventDefault(); e.stopPropagation(); }}
                    style={{
                      position: 'absolute', top: 0, right: -10, bottom: 0, width: 20,
                      cursor: 'col-resize',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      zIndex: 5,
                    }}
                    onMouseEnter={e => { e.currentTarget.firstChild.style.opacity = 1; }}
                    onMouseLeave={e => { e.currentTarget.firstChild.style.opacity = 0; }}
                  >
                    <span style={{
                      width: 3, height: '55%', background: '#0F172A', borderRadius: 2,
                      opacity: 0, transition: 'opacity 100ms', pointerEvents: 'none',
                    }} />
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map(r => {
            const checked = sel.has(r.tracking);
            return (
              <tr
                key={r.tracking}
                onClick={() => onRowClick(r)}
                style={{
                  cursor: 'pointer',
                  background: checked ? '#F8F8FF' : '#FFFFFF',
                  borderBottom: '1px solid #F1F5F9',
                }}
                onMouseEnter={e => { if (!checked) e.currentTarget.style.background = '#F8FAFC'; }}
                onMouseLeave={e => { if (!checked) e.currentTarget.style.background = '#FFFFFF'; }}
              >
                <td style={{ ...tdStyle, paddingLeft: 20 }} onClick={e => e.stopPropagation()}>
                  <input type="checkbox" checked={checked} onChange={() => toggle(r.tracking)} style={{ cursor: 'pointer' }} />
                </td>
                {cols.map(k => (
                  <td key={k} style={{ ...tdStyle, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {COLUMN_DEFS[k].render(r, ctx)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      {rows.length === 0 && (
        <div style={{ padding: 40, textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>Keine Sendungen gefunden</div>
      )}
    </div>
  );
}

export default function SupplierPaketeView() {
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [statusF, setStatusF] = useState('Alle');
  const [platformF, setPlatformF] = useState('Alle');
  const [destF, setDestF] = useState('Alle');
  const [carrierF, setCarrierF] = useState('Alle');
  const [tipOpen, setTipOpen] = useState(true);
  const [sel, setSel] = useState(new Set());
  const [drawer, setDrawer] = useState(null);
  const [cols, setCols] = useState(DEFAULT_COLS);
  const [widths, setWidths] = useState(() => Object.fromEntries(DEFAULT_COLS.map(k => [k, COLUMN_DEFS[k].width])));
  const [pageSize, setPageSize] = useState(15);
  const [page, setPage] = useState(1);
  const [tagLibrary, setTagLibrary] = useState(['Priorität', 'Claim', 'VIP', 'Express']);
  const [rowTags, setRowTags] = useState(() => {
    // Seed from initial PACKAGES.tags
    const m = {};
    PACKAGES.forEach(p => { if (p.tags.length) m[p.tracking] = [...p.tags]; });
    return m;
  });
  const [tagDropdownOpen, setTagDropdownOpen] = useState(false);
  const [tagManagerOpen, setTagManagerOpen] = useState(false);
  const [colsMenuOpen, setColsMenuOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState('cols'); // cols | substatus
  const [hiddenSubs, setHiddenSubs] = useState(new Set());
  const [archived, setArchived] = useState(new Set());
  const toggleArchive = (trackingId) => setArchived(prev => {
    const n = new Set(prev); n.has(trackingId) ? n.delete(trackingId) : n.add(trackingId); return n;
  });
  const toggleSub = (name) => setHiddenSubs(prev => { const n = new Set(prev); n.has(name) ? n.delete(name) : n.add(name); return n; });
  const toggleGroupSubs = (subs) => {
    setHiddenSubs(prev => {
      const allHidden = subs.every(s => prev.has(s));
      const n = new Set(prev);
      if (allHidden) subs.forEach(s => n.delete(s));
      else subs.forEach(s => n.add(s));
      return n;
    });
  };
  const [refreshing, setRefreshing] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const refreshedAt = useMemo(() => {
    const now = new Date(Date.now() - refreshTick);
    return now.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }, [refreshTick]);

  const handleRefresh = () => {
    if (refreshing) return;
    setRefreshing(true);
    setTimeout(() => {
      setRefreshTick(Date.now());
      setRefreshing(false);
    }, 600);
  };

  const toggleColVisibility = (key) => {
    setCols(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };

  const applyTag = (name) => {
    setRowTags(prev => {
      const next = { ...prev };
      sel.forEach(trackingId => {
        const cur = next[trackingId] || [];
        if (!cur.includes(name)) next[trackingId] = [...cur, name];
      });
      return next;
    });
  };

  const applyTagToTracking = (trackingId, name) => {
    if (!tagLibrary.includes(name)) setTagLibrary(prev => [...prev, name]);
    setRowTags(prev => {
      const cur = prev[trackingId] || [];
      if (cur.includes(name)) return prev;
      return { ...prev, [trackingId]: [...cur, name] };
    });
  };

  const removeTagFromTracking = (trackingId, name) => {
    setRowTags(prev => ({ ...prev, [trackingId]: (prev[trackingId] || []).filter(t => t !== name) }));
  };

  const createTagAndApply = (trackingId, name) => {
    const clean = name.trim();
    if (!clean) return;
    if (!tagLibrary.includes(clean)) setTagLibrary(prev => [...prev, clean]);
    applyTagToTracking(trackingId, clean);
  };

  const createTag = (name) => {
    const clean = name.trim();
    if (!clean) return;
    if (!tagLibrary.includes(clean)) setTagLibrary(prev => [...prev, clean]);
    applyTag(clean);
  };

  const renameTag = (oldName, newName) => {
    const clean = newName.trim();
    if (!clean || clean === oldName) return;
    setTagLibrary(prev => prev.map(t => t === oldName ? clean : t));
    setRowTags(prev => {
      const next = {};
      Object.entries(prev).forEach(([k, v]) => { next[k] = v.map(t => t === oldName ? clean : t); });
      return next;
    });
  };

  const deleteTag = (name) => {
    setTagLibrary(prev => prev.filter(t => t !== name));
    setRowTags(prev => {
      const next = {};
      Object.entries(prev).forEach(([k, v]) => { next[k] = v.filter(t => t !== name); });
      return next;
    });
  };

  const reorderCols = (dragKey, targetKey) => {
    setCols(prev => {
      const next = prev.filter(k => k !== dragKey);
      const idx = next.indexOf(targetKey);
      next.splice(idx, 0, dragKey);
      return next;
    });
  };
  const resizeCol = (key, w) => setWidths(prev => ({ ...prev, [key]: w }));

  // Simulate fresh data after refresh
  const packages = useMemo(() => {
    if (!refreshTick) return PACKAGES;
    const rotated = ['gerade eben', 'vor 1 min', 'vor 3 min', 'vor 5 min', 'vor 12 min', 'vor 25 min', 'vor 42 min', 'vor 1h'];
    return PACKAGES.map((p, i) => ({ ...p, last: rotated[(i + refreshTick) % rotated.length] }));
  }, [refreshTick]);

  const filtered = useMemo(() => packages.filter(p => {
    if (tab !== 'all' && p.status !== tab) return false;
    if (statusF !== 'Alle' && p.statusLabel !== statusF) return false;
    if (platformF !== 'Alle' && PLATFORM_LABELS[p.platform] !== platformF) return false;
    if (hiddenSubs.has(p.sub)) return false;
    if (destF !== 'Alle' && p.dest !== destF) return false;
    if (carrierF !== 'Alle' && p.carrier !== carrierF) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!p.tracking.toLowerCase().includes(q) && !p.order.includes(q) && !p.customer.toLowerCase().includes(q)) return false;
    }
    return true;
  }), [packages, tab, statusF, platformF, destF, carrierF, search, hiddenSubs]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const curPage = Math.min(page, totalPages);
  const rows = useMemo(() => filtered.slice((curPage - 1) * pageSize, curPage * pageSize), [filtered, curPage, pageSize]);

  // Reset page when filters change
  useEffect(() => { setPage(1); }, [tab, statusF, platformF, destF, carrierF, search, pageSize]);

  const allChecked = rows.length > 0 && rows.every(r => sel.has(r.tracking));
  const toggle = (key) => setSel(prev => { const n = new Set(prev); n.has(key) ? n.delete(key) : n.add(key); return n; });
  const toggleAll = () => setSel(prev => allChecked ? new Set() : new Set(rows.map(r => r.tracking)));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, height: '100%', minHeight: 0, background: '#FFFFFF' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      {/* Header */}
      <div style={{ padding: '24px 24px 12px', flexShrink: 0 }}>
        <h1 style={{ fontSize: 22, fontWeight: 600, color: '#1A1F36', margin: 0, lineHeight: 1.3 }}>
          Pakete
        </h1>
        <p style={{ fontSize: 14, fontWeight: 400, color: '#6B7280', marginTop: 4, marginBottom: 0 }}>
          Alle Sendungen, Tags und Filter auf einen Blick.
        </p>
      </div>
      {/* Status tabs */}
      <Tabs active={tab} onChange={setTab} tabs={useMemo(() => buildStatusTabs(packages), [packages])} />

      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 20px', borderBottom: '1px solid rgba(226,232,240,0.7)', flexShrink: 0, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', minWidth: 260, flex: '0 1 280px' }}>
          <Search size={13} color="#94A3B8" strokeWidth={1.8} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Bestellung, Tracking-Nummer oder E-Mail"
            style={{
              width: '100%', height: 30, fontSize: 12,
              border: '1px solid #E2E8F0', borderRadius: 6,
              padding: '0 10px 0 30px', color: '#334155',
              outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
            }}
          />
        </div>
        <ToolbarSelect label="Status"    value={statusF}   options={['Alle','In Wartestellung','Unterwegs','Abholen','Zugestellt','Warnung']} onChange={setStatusF} />
        <ToolbarSelect label="Plattform" value={platformF} options={['Alle', ...PLATFORMS.map(p => p.label)]} onChange={setPlatformF} />
        <ToolbarSelect label="Ziel"      value={destF}     options={['Alle','Deutschland','Österreich','Schweiz']} onChange={setDestF} />
        <ToolbarSelect label="Carrier"   value={carrierF}  options={['Alle','DHL','DPD','Hermes']} onChange={setCarrierF} />
        <button style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          height: 30, padding: '0 10px', border: '1px solid #E2E8F0', borderRadius: 6,
          background: '#FFFFFF', color: '#334155', fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
        }}>
          <Plus size={12} strokeWidth={2} /> Mehr Filter
        </button>
        <div style={{ flex: 1 }} />
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            disabled={sel.size === 0}
            onClick={() => setTagDropdownOpen(v => !v)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              height: 30, padding: '0 10px', borderRadius: 6,
              border: '1px solid #E2E8F0',
              background: sel.size > 0 ? '#FFFFFF' : '#F8FAFC',
              color: sel.size > 0 ? '#334155' : '#CBD5E1',
              fontSize: 12, fontWeight: 500,
              cursor: sel.size > 0 ? 'pointer' : 'not-allowed',
              fontFamily: 'inherit',
            }}>
            <Tag size={12} strokeWidth={1.75} />
            Tag hinzufügen {sel.size > 0 && `(${sel.size})`}
          </button>
          <TagPickerDropdown
            open={tagDropdownOpen} onClose={() => setTagDropdownOpen(false)}
            tags={tagLibrary}
            onPick={(name) => { applyTag(name); setTagDropdownOpen(false); }}
            onCreate={(name) => { createTag(name); setTagDropdownOpen(false); }}
          />
        </div>
        <div style={{
          display: 'flex', alignItems: 'center',
          border: '1px solid rgba(226,232,240,0.5)', borderRadius: 6,
          overflow: 'visible',
        }}>
          <div style={{ position: 'relative' }}>
            <button type="button"
              onClick={() => setTagManagerOpen(v => !v)}
              title="Tags verwalten"
              style={groupBtn(tagManagerOpen)}
              onMouseEnter={e => { if (!tagManagerOpen) e.currentTarget.style.background = '#F8FAFC'; }}
              onMouseLeave={e => { if (!tagManagerOpen) e.currentTarget.style.background = 'transparent'; }}>
              <Tag size={14} color="#94A3B8" strokeWidth={1.8} />
            </button>
            <TagManagerDropdown
              open={tagManagerOpen} onClose={() => setTagManagerOpen(false)}
              tags={tagLibrary} onRename={renameTag} onDelete={deleteTag}
              onCreate={(n) => { const c = n.trim(); if (c && !tagLibrary.includes(c)) setTagLibrary(p => [...p, c]); }}
            />
          </div>
          <div style={groupDivider} />
          <button type="button"
            onClick={handleRefresh}
            title={`Zuletzt: ${refreshedAt}`}
            style={groupBtn(refreshing)}
            onMouseEnter={e => { if (!refreshing) e.currentTarget.style.background = '#F8FAFC'; }}
            onMouseLeave={e => { if (!refreshing) e.currentTarget.style.background = 'transparent'; }}>
            <RefreshCw size={14} color="#94A3B8" strokeWidth={1.8}
              style={{ animation: refreshing ? 'spin 600ms linear' : 'none' }} />
          </button>
          <div style={groupDivider} />
          <div style={{ position: 'relative' }}>
            <button type="button"
              onClick={() => setColsMenuOpen(v => !v)}
              title="Einstellungen"
              style={groupBtn(colsMenuOpen)}
              onMouseEnter={e => { if (!colsMenuOpen) e.currentTarget.style.background = '#F8FAFC'; }}
              onMouseLeave={e => { if (!colsMenuOpen) e.currentTarget.style.background = 'transparent'; }}>
              <Settings2 size={14} color="#94A3B8" strokeWidth={1.8} />
            </button>
          {colsMenuOpen && (
            <>
              <div onClick={() => setColsMenuOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 20 }} />
              <div style={{
                position: 'absolute', top: 'calc(100% + 4px)', right: 0, zIndex: 21,
                width: 300, background: '#FFFFFF',
                border: '1px solid #E2E8F0', borderRadius: 8,
                boxShadow: '0 8px 24px rgba(15,23,42,0.08)', padding: 0,
                maxHeight: '70vh', display: 'flex', flexDirection: 'column',
              }}>
                {/* Tab Header */}
                <div style={{ display: 'flex', borderBottom: '1px solid #F1F5F9', flexShrink: 0 }}>
                  {[{ k: 'cols', l: 'Spalten' }, { k: 'substatus', l: 'Unterstatus' }].map(t => (
                    <button key={t.k} type="button" onClick={() => setSettingsTab(t.k)}
                      style={{
                        flex: 1, padding: '10px 12px', border: 'none', background: 'transparent',
                        cursor: 'pointer', fontSize: 12, fontWeight: settingsTab === t.k ? 600 : 500,
                        color: settingsTab === t.k ? '#0F172A' : '#64748B',
                        borderBottom: `2px solid ${settingsTab === t.k ? '#0F172A' : 'transparent'}`,
                        marginBottom: -1, fontFamily: 'inherit',
                      }}>
                      {t.l}
                    </button>
                  ))}
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: 4 }}>
                  {settingsTab === 'cols' && (
                    <>
                      <div style={{ fontSize: 10, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.06em', padding: '6px 10px 4px' }}>
                        Spalten anzeigen
                      </div>
                      {DEFAULT_COLS.map(k => {
                        const shown = cols.includes(k);
                        return (
                          <button key={k} type="button" onClick={() => toggleColVisibility(k)}
                            style={menuItem}
                            onMouseEnter={e => { e.currentTarget.style.background = '#F8FAFC'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
                            <CheckboxBox checked={shown} />
                            {COLUMN_DEFS[k].label}
                          </button>
                        );
                      })}
                      <div style={{ height: 1, background: '#F1F5F9', margin: '4px 0' }} />
                      <button type="button"
                        onClick={() => { setCols(DEFAULT_COLS); setWidths(Object.fromEntries(DEFAULT_COLS.map(k => [k, COLUMN_DEFS[k].width]))); }}
                        style={{ ...menuItem, color: '#64748B' }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#F8FAFC'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
                        Zurücksetzen
                      </button>
                    </>
                  )}

                  {settingsTab === 'substatus' && (
                    <>
                      {STATUS_TREE.map(group => {
                        const allHidden = group.subs.every(s => hiddenSubs.has(s));
                        const someHidden = group.subs.some(s => hiddenSubs.has(s));
                        return (
                          <div key={group.key} style={{ marginBottom: 2 }}>
                            <button type="button"
                              onClick={() => toggleGroupSubs(group.subs)}
                              style={{
                                ...menuItem,
                                background: '#F8FAFC', marginTop: 4,
                                fontWeight: 600, color: '#0F172A',
                              }}>
                              <CheckboxBox checked={!allHidden} indeterminate={!allHidden && someHidden} />
                              {group.label}
                              <span style={{ marginLeft: 'auto', fontSize: 10.5, color: '#94A3B8', fontWeight: 500 }}>
                                {group.subs.length}
                              </span>
                            </button>
                            {group.subs.map(sub => (
                              <button key={sub} type="button"
                                onClick={() => toggleSub(sub)}
                                style={{ ...menuItem, paddingLeft: 28 }}
                                onMouseEnter={e => { e.currentTarget.style.background = '#F8FAFC'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
                                <CheckboxBox checked={!hiddenSubs.has(sub)} />
                                <span style={{ fontSize: 11.5, color: '#475569', fontWeight: 500 }}>{sub}</span>
                              </button>
                            ))}
                          </div>
                        );
                      })}
                      <div style={{ height: 1, background: '#F1F5F9', margin: '4px 0' }} />
                      <button type="button"
                        onClick={() => setHiddenSubs(new Set())}
                        style={{ ...menuItem, color: '#64748B' }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#F8FAFC'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
                        Alle aktivieren
                      </button>
                    </>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
        </div>
      </div>

      {/* Tip banner */}
      {tipOpen && <TipBanner onClose={() => setTipOpen(false)} />}

      {/* Table */}
      <PackageTable
        rows={rows} cols={cols} widths={widths}
        onReorder={reorderCols} onResize={resizeCol}
        sel={sel} toggle={toggle} allChecked={allChecked} toggleAll={toggleAll}
        onRowClick={setDrawer}
        ctx={{ rowTags }}
      />

      {/* Pagination Footer */}
      <div style={{
        height: 44, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 20px', borderTop: '1px solid rgba(226,232,240,0.7)',
        flexShrink: 0, fontSize: 12, color: '#64748B', background: '#FFFFFF',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span>Zeige {filtered.length === 0 ? 0 : (curPage - 1) * pageSize + 1}–{Math.min(curPage * pageSize, filtered.length)} von {filtered.length}</span>
          {sel.size > 0 && <span style={{ color: '#334155', fontWeight: 500 }}>· {sel.size} ausgewählt</span>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            Einträge pro Seite:
            <select
              value={pageSize}
              onChange={e => setPageSize(Number(e.target.value))}
              style={{
                height: 26, padding: '0 8px', fontSize: 12,
                border: '1px solid #E2E8F0', borderRadius: 5,
                background: '#FFFFFF', color: '#334155',
                fontFamily: 'inherit', cursor: 'pointer', outline: 'none',
              }}>
              {[10, 15, 25, 50, 100].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button
              type="button"
              disabled={curPage <= 1}
              onClick={() => setPage(Math.max(1, curPage - 1))}
              style={pageBtn(curPage <= 1)}>
              Zurück
            </button>
            <span style={{ padding: '0 8px', fontSize: 12, color: '#334155' }}>
              Seite <strong style={{ fontWeight: 600, color: '#0F172A' }}>{curPage}</strong> von {totalPages}
            </span>
            <button
              type="button"
              disabled={curPage >= totalPages}
              onClick={() => setPage(Math.min(totalPages, curPage + 1))}
              style={pageBtn(curPage >= totalPages)}>
              Weiter
            </button>
          </div>
        </div>
      </div>

      {/* Drawer */}
      {drawer && (() => {
        const idx = rows.findIndex(r => r.tracking === drawer.tracking);
        const hasPrev = idx > 0;
        const hasNext = idx >= 0 && idx < rows.length - 1;
        return (
          <>
            <div onClick={() => setDrawer(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.25)', zIndex: 30 }} />
            <PackageDetail
              pkg={drawer}
              onClose={() => setDrawer(null)}
              hasPrev={hasPrev} hasNext={hasNext}
              onPrev={() => hasPrev && setDrawer(rows[idx - 1])}
              onNext={() => hasNext && setDrawer(rows[idx + 1])}
              rowTags={rowTags}
              tagLibrary={tagLibrary}
              applyTagToTracking={applyTagToTracking}
              removeTagFromTracking={removeTagFromTracking}
              createTagAndApply={createTagAndApply}
              archived={archived}
              onToggleArchive={toggleArchive}
            />
          </>
        );
      })()}
    </div>
  );
}

const thStyle = {
  textAlign: 'left', padding: '10px 14px',
  fontSize: 10.5, fontWeight: 600, color: '#94A3B8',
  textTransform: 'uppercase', letterSpacing: '.05em',
  background: '#FAFBFC', borderBottom: '1px solid #E2E8F0',
  whiteSpace: 'nowrap', position: 'relative', zIndex: 2,
};

const tdStyle = {
  padding: '11px 14px', color: '#334155',
  whiteSpace: 'nowrap',
};

const groupBtn = (active) => ({
  width: 28, height: 28,
  background: active ? '#F1F5F9' : 'transparent',
  border: 'none', cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  transition: 'background 100ms', padding: 0,
  fontFamily: 'inherit',
});
const groupDivider = {
  width: 1, alignSelf: 'stretch', background: 'rgba(226,232,240,0.5)',
};

const menuItem = {
  display: 'flex', alignItems: 'center', gap: 8,
  width: '100%', textAlign: 'left', border: 'none', cursor: 'pointer',
  padding: '6px 10px', borderRadius: 5,
  background: 'transparent', color: '#334155', fontSize: 12, fontWeight: 500,
  fontFamily: 'inherit',
};

function CheckboxBox({ checked, indeterminate }) {
  return (
    <span style={{
      width: 14, height: 14, borderRadius: 3,
      border: `1px solid ${checked || indeterminate ? '#0F172A' : '#CBD5E1'}`,
      background: checked ? '#0F172A' : (indeterminate ? '#F1F5F9' : '#FFFFFF'),
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    }}>
      {checked && <Check size={10} color="#FFFFFF" strokeWidth={3} />}
      {indeterminate && !checked && <span style={{ width: 6, height: 2, background: '#0F172A', borderRadius: 1 }} />}
    </span>
  );
}

const pageBtn = (disabled) => ({
  height: 26, padding: '0 10px', borderRadius: 5,
  border: '1px solid #E2E8F0',
  background: disabled ? '#F8FAFC' : '#FFFFFF',
  color: disabled ? '#CBD5E1' : '#334155',
  fontSize: 12, fontWeight: 500,
  cursor: disabled ? 'not-allowed' : 'pointer',
  fontFamily: 'inherit',
});
