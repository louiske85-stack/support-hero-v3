import React, { useState, useMemo } from 'react';
import {
  Search, RefreshCw, Filter, ChevronDown, Tag, MoreHorizontal, Download,
  ArrowRight, Settings2, X, CreditCard, ExternalLink,
} from 'lucide-react';
import { getProviderDisputeUrl, getProviderLabel, openProviderDispute } from './providerLinks';

/* ============================================================
   Disputes-Tabelle im Supplier-Pakete-Muster
   - Payment-Provider-Logos wie Carrier-/Platform-Logos
   - Horizontale Status-Tabs mit Counter
   - Toolbar mit Search + Selects + Button-Gruppe
   - Tabelle mit Severity-Dots, Provider-Logos, Row-Hover
   - Right-Slide-Drawer für Detail
   ============================================================ */

const PURPLE = '#645CFF';

/* Severity-Tokens (identisch zu Supplier TONE) */
const TONE = {
  ok:    { text: '#059669', bg: '#ECFDF5', dot: '#10B981' },
  warn:  { text: '#B45309', bg: '#FEF3C7', dot: '#F59E0B' },
  err:   { text: '#B91C1C', bg: '#FEE2E2', dot: '#EF4444' },
  info:  { text: '#475569', bg: '#F1F5F9', dot: '#94A3B8' },
  brand: { text: '#4338CA', bg: '#EEF0FF', dot: PURPLE },
};

/* Dispute-Status-Tree (Chargeflow-konform) */
const STATUS_TREE = [
  { key: 'all',        label: 'Alle'           },
  { key: 'optimize',   label: 'Optimierbar',    tone: 'brand' },
  { key: 'processing', label: 'In Bearbeitung', tone: 'brand' },
  { key: 'open',       label: 'Offen',          tone: 'warn' },
  { key: 'buyer',      label: 'Käufer-Review',  tone: 'info' },
  { key: 'bank',       label: 'Bank-Review',    tone: 'info' },
  { key: 'won',        label: 'Gewonnen',       tone: 'ok' },
  { key: 'lost',       label: 'Verloren',       tone: 'err' },
  { key: 'appealable', label: 'Widerrufbar',    tone: 'warn' },
  { key: 'insured',    label: 'Versichert',     tone: 'ok' },
  { key: 'prevented',  label: 'Verhindert',     tone: 'brand' },
];

/* Payment-Provider-Registry — Logos aus /public/logos */
const PROVIDER_REGISTRY = {
  stripe:          { label: 'Stripe',          initial: 'S', color: '#635BFF' },
  paypal:          { label: 'PayPal',          logo: '/logos/paypal.png' },
  klarna:          { label: 'Klarna',          initial: 'K', color: '#FFA8CD' },
  adyen:           { label: 'Adyen',           logo: '/logos/adyen.webp' },
  airwallex:       { label: 'Airwallex',       logo: '/logos/airwallex.png' },
  mollie:          { label: 'Mollie',          logo: '/logos/mollie.png' },
  shopifyPayments: { label: 'Shopify Payments',logo: '/logos/shopify.png', blend: false },
  braintree:       { label: 'Braintree',       initial: 'B', color: '#36A9E0' },
  wooPayments:     { label: 'WooPayments',     initial: 'W', color: '#7F54B3' },
  checkout:        { label: 'Checkout.com',    initial: 'C', color: '#031549' },
  affirm:          { label: 'Affirm',          initial: 'A', color: '#0FA0EA' },
  nuvei:           { label: 'Nuvei',           initial: 'N', color: '#1D1D1B' },
  afterpay:        { label: 'Afterpay',        initial: 'A', color: '#B2FCE4' },
};

/* Shop-Platform-Registry (für Order-Spalte) */
const PLATFORM_REGISTRY = {
  shopify:     { label: 'Shopify',     logo: '/logos/integrations/shopify.png' },
  woocommerce: { label: 'WooCommerce', logo: '/logos/integrations/woocommerce.png' },
  amazon:      { label: 'Amazon',      logo: '/logos/integrations/amazon.jpg', blend: true },
};

/* Provider-Logo-Komponente mit Fallback auf Initial-Kreis */
function ProviderLogo({ provider, size = 18 }) {
  const p = PROVIDER_REGISTRY[provider];
  if (!p) return null;
  if (p.logo) {
    return (
      <span style={{
        width: size, height: size, display: 'inline-flex',
        alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <img
          src={p.logo}
          alt={p.label}
          style={{
            maxWidth: '100%', maxHeight: '100%',
            objectFit: 'contain',
            mixBlendMode: p.blend === false ? 'normal' : 'multiply',
          }}
        />
      </span>
    );
  }
  return (
    <span style={{
      width: size, height: size, borderRadius: '50%',
      background: p.color || '#E2E8F0',
      color: '#FFFFFF',
      fontSize: size * 0.5, fontWeight: 700,
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
      letterSpacing: '-0.02em',
    }}>
      {p.initial || p.label[0]}
    </span>
  );
}

function PlatformLogo({ platform, size = 16 }) {
  const p = PLATFORM_REGISTRY[platform];
  if (!p) return null;
  return (
    <span style={{
      width: size, height: size, display: 'inline-flex',
      alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>
      <img
        src={p.logo}
        alt={p.label}
        style={{
          maxWidth: '100%', maxHeight: '100%',
          objectFit: 'contain',
          mixBlendMode: p.blend ? 'multiply' : 'normal',
        }}
      />
    </span>
  );
}

/* ─── Demo-Disputes ───────────────────────────────────────── */
const DEMO_DISPUTES = [
  { id: 'dp_42091', orderId: '#DE-5401', provider: 'paypal',          platform: 'shopify',     customer: 'Max Müller',    country: 'DE', amount: 149.90, reason: 'Artikel nicht erhalten',     status: 'open',       subStatus: 'Antwort ausstehend',  tone: 'warn', sla: '+2 T',      lastEvent: 'Frist läuft in 2 Tagen',             tags: ['Priorität'] },
  { id: 'dp_42085', orderId: '#DE-5394', provider: 'stripe',          platform: 'shopify',     customer: 'Anna Schmidt',  country: 'DE', amount:  89.00, reason: 'Nicht autorisiert',          status: 'bank',       subStatus: 'Bank prüft Evidence', tone: 'info', sla: '—',         lastEvent: 'Rebuttal eingereicht vor 1 T',       tags: [] },
  { id: 'dp_42074', orderId: '#DE-5380', provider: 'klarna',          platform: 'woocommerce', customer: 'Peter Koch',    country: 'AT', amount:  59.90, reason: 'Doppelbelastung',            status: 'won',        subStatus: 'Erstattung genehmigt',tone: 'ok',   sla: 'Pünktlich', lastEvent: 'Gewonnen vor 3 T',                   tags: [] },
  { id: 'dp_42053', orderId: '#DE-5359', provider: 'airwallex',       platform: 'shopify',     customer: 'Lisa Weber',    country: 'CH', amount: 249.00, reason: 'Nicht wie beschrieben',      status: 'buyer',      subStatus: 'Käufer antwortet',    tone: 'info', sla: '+1 T',      lastEvent: 'Käufer-Statement eingegangen',       tags: ['Claim'] },
  { id: 'dp_42048', orderId: '#DE-5354', provider: 'shopifyPayments', platform: 'shopify',     customer: 'Tom Fischer',   country: 'DE', amount: 199.00, reason: 'Abo nicht storniert',        status: 'optimize',   subStatus: 'AI sammelt Evidence', tone: 'brand', sla: '—',        lastEvent: 'Evidence-Profil 88%',                tags: [] },
  { id: 'dp_42029', orderId: '#DE-5335', provider: 'adyen',           platform: 'shopify',     customer: 'Julia Bauer',   country: 'DE', amount:  79.00, reason: 'Produkt defekt',             status: 'processing', subStatus: 'Rebuttal wird erstellt', tone: 'brand', sla: '—',      lastEvent: 'Seit 4 Std in Bearbeitung',          tags: [] },
  { id: 'dp_42018', orderId: '#DE-5324', provider: 'paypal',          platform: 'shopify',     customer: 'Marco Rossi',   country: 'IT', amount: 329.50, reason: 'Service nicht erbracht',     status: 'lost',       subStatus: 'Endgültig verloren',  tone: 'err',  sla: 'Abgeschlossen', lastEvent: 'Verloren vor 7 T',               tags: [] },
  { id: 'dp_42014', orderId: '#DE-5320', provider: 'klarna',          platform: 'woocommerce', customer: 'Sophie Klein',  country: 'DE', amount:  49.90, reason: 'Nicht erhalten',             status: 'prevented',  subStatus: 'Alert-Refund',        tone: 'brand', sla: 'Präventiv', lastEvent: 'Präventiv refundet — $15 gespart',  tags: ['Alert'] },
  { id: 'dp_42002', orderId: '#DE-5308', provider: 'stripe',          platform: 'amazon',      customer: 'Nils Haug',     country: 'DE', amount: 119.00, reason: 'Unbekannter Kauf',           status: 'appealable', subStatus: 'Erneut einreichbar',  tone: 'warn', sla: '+5 T',      lastEvent: 'Compelling Evidence 3.0 verfügbar',  tags: [] },
  { id: 'dp_41994', orderId: '#DE-5300', provider: 'mollie',          platform: 'shopify',     customer: 'Karin Lang',    country: 'NL', amount:  39.00, reason: 'Nicht erhalten',             status: 'insured',    subStatus: 'Garantie greift',     tone: 'ok',   sla: '—',          lastEvent: 'Durch Garantie gedeckt',            tags: [] },
];

/* ─── Status-Tabs ─────────────────────────────────────────── */
function Tabs({ active, onChange, counts }) {
  return (
    <div style={{
      padding: '14px 20px 0',
      borderBottom: '1px solid rgba(226,232,240,0.7)',
      display: 'flex', gap: 6, alignItems: 'flex-end',
      overflowX: 'auto',
    }}>
      {STATUS_TREE.map((t) => {
        const is = active === t.key;
        const c = counts[t.key] || 0;
        return (
          <button
            key={t.key}
            onClick={() => onChange(t.key)}
            style={{
              padding: '10px 14px 12px',
              marginBottom: -1,
              borderBottom: `2px solid ${is ? PURPLE : 'transparent'}`,
              background: 'transparent', border: 'none',
              fontSize: 13, fontWeight: is ? 600 : 500,
              color: is ? '#0F172A' : '#64748B',
              cursor: 'pointer', whiteSpace: 'nowrap',
              display: 'inline-flex', alignItems: 'center', gap: 8,
              fontFamily: 'inherit',
            }}
          >
            {t.label}
            <span style={{
              fontSize: 11, fontWeight: 500,
              padding: '1px 7px', borderRadius: 10,
              background: is ? '#EEF0FF' : '#F1F5F9',
              color: is ? PURPLE : '#94A3B8',
            }}>
              {c}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ─── Toolbar-Dropdown ────────────────────────────────────── */
function ToolbarSelect({ label, value, options, onChange, icon: Icon }) {
  const [open, setOpen] = useState(false);
  const active = value !== 'all';

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(v => !v)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        style={{
          height: 30, padding: '0 10px',
          border: `1px solid ${active ? '#0F172A' : '#E2E8F0'}`,
          borderRadius: 6, background: '#FFFFFF',
          fontSize: 12, fontWeight: 500, color: active ? '#0F172A' : '#64748B',
          display: 'inline-flex', alignItems: 'center', gap: 6,
          cursor: 'pointer', fontFamily: 'inherit',
        }}
      >
        {Icon && <Icon size={12} />}
        {label}{active ? `: ${options.find(o => o.value === value)?.label || ''}` : ''}
        <ChevronDown size={12} />
      </button>
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', left: 0,
          minWidth: 200, background: '#FFFFFF',
          border: '1px solid rgba(226,232,240,0.8)',
          borderRadius: 8, boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
          padding: 4, zIndex: 10,
        }}>
          {options.map(opt => (
            <button
              key={opt.value}
              onMouseDown={(e) => { e.preventDefault(); onChange(opt.value); setOpen(false); }}
              style={{
                width: '100%', textAlign: 'left',
                padding: '7px 10px', borderRadius: 6,
                background: value === opt.value ? '#F1F5F9' : 'transparent',
                border: 'none', cursor: 'pointer',
                fontSize: 12, color: '#334155', fontFamily: 'inherit',
                display: 'flex', alignItems: 'center', gap: 8,
              }}
            >
              {opt.icon}
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Toolbar ─────────────────────────────────────────────── */
function Toolbar({ search, onSearch, provider, onProvider, platform, onPlatform, country, onCountry, onRefresh }) {
  return (
    <div style={{
      display: 'flex', gap: 8,
      padding: '12px 20px',
      borderBottom: '1px solid rgba(226,232,240,0.7)',
      flexWrap: 'wrap', alignItems: 'center',
    }}>
      {/* Search */}
      <div style={{ position: 'relative', minWidth: 260, flex: '0 1 280px' }}>
        <Search size={13} style={{
          position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)',
          color: '#94A3B8',
        }} />
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Suche: Case-ID, Kunde, Order …"
          style={{
            width: '100%', height: 30, fontSize: 12,
            border: '1px solid #E2E8F0', borderRadius: 6,
            padding: '0 10px 0 30px',
            color: '#0F172A', background: '#FFFFFF',
            outline: 'none',
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = PURPLE; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; }}
        />
      </div>

      <ToolbarSelect
        label="Provider"
        value={provider}
        onChange={onProvider}
        icon={CreditCard}
        options={[
          { value: 'all', label: 'Alle' },
          ...Object.entries(PROVIDER_REGISTRY).map(([k, v]) => ({
            value: k, label: v.label,
            icon: <ProviderLogo provider={k} size={14} />,
          })),
        ]}
      />

      <ToolbarSelect
        label="Shop"
        value={platform}
        onChange={onPlatform}
        options={[
          { value: 'all', label: 'Alle' },
          ...Object.entries(PLATFORM_REGISTRY).map(([k, v]) => ({
            value: k, label: v.label,
            icon: <PlatformLogo platform={k} size={14} />,
          })),
        ]}
      />

      <ToolbarSelect
        label="Land"
        value={country}
        onChange={onCountry}
        options={[
          { value: 'all', label: 'Alle' },
          { value: 'DE',  label: 'Deutschland' },
          { value: 'AT',  label: 'Österreich' },
          { value: 'CH',  label: 'Schweiz' },
          { value: 'IT',  label: 'Italien' },
          { value: 'NL',  label: 'Niederlande' },
        ]}
      />

      <button style={{
        height: 30, padding: '0 10px',
        border: '1px solid #E2E8F0', borderRadius: 6, background: '#FFFFFF',
        fontSize: 12, fontWeight: 500, color: '#64748B',
        display: 'inline-flex', alignItems: 'center', gap: 6,
        cursor: 'pointer', fontFamily: 'inherit',
      }}>
        <Filter size={12} /> Mehr Filter
      </button>

      {/* Button-Gruppe rechts */}
      <div style={{
        marginLeft: 'auto',
        display: 'inline-flex', alignItems: 'center',
        border: '1px solid rgba(226,232,240,0.8)', borderRadius: 6,
        overflow: 'hidden', height: 30,
      }}>
        <button
          onClick={onRefresh}
          title="Aktualisieren"
          style={{
            padding: '0 10px', border: 'none', background: '#FFFFFF',
            color: '#64748B', cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', gap: 6,
            fontSize: 12, fontFamily: 'inherit',
          }}
        >
          <RefreshCw size={12} />
        </button>
        <span style={{ width: 1, background: 'rgba(226,232,240,0.8)', height: '100%' }} />
        <button
          title="Export"
          style={{
            padding: '0 10px', border: 'none', background: '#FFFFFF',
            color: '#64748B', cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', gap: 6,
            fontSize: 12, fontFamily: 'inherit',
          }}
        >
          <Download size={12} /> Export
        </button>
        <span style={{ width: 1, background: 'rgba(226,232,240,0.8)', height: '100%' }} />
        <button
          title="Tabelle anpassen"
          style={{
            padding: '0 10px', border: 'none', background: '#FFFFFF',
            color: '#64748B', cursor: 'pointer',
          }}
        >
          <Settings2 size={12} />
        </button>
      </div>
    </div>
  );
}

/* ─── Table ───────────────────────────────────────────────── */
const thStyle = {
  textAlign: 'left', padding: '10px 14px',
  fontSize: 10.5, fontWeight: 600, color: '#94A3B8',
  textTransform: 'uppercase', letterSpacing: '.05em',
  background: '#FAFBFC', borderBottom: '1px solid #E2E8F0',
  whiteSpace: 'nowrap',
};
const tdStyle = { padding: '11px 14px', color: '#334155', whiteSpace: 'nowrap', fontSize: 12.5 };

function Row({ d, hovered, selected, onHover, onClick }) {
  const tone = TONE[d.tone] || TONE.info;
  return (
    <tr
      onMouseEnter={() => onHover(d.id)}
      onMouseLeave={() => onHover(null)}
      onClick={() => onClick(d.id)}
      style={{
        background: selected ? '#F8F8FF' : (hovered ? '#F8FAFC' : '#FFFFFF'),
        cursor: 'pointer',
      }}
    >
      {/* 1. Checkbox */}
      <td style={{ ...tdStyle, width: 40, paddingLeft: 20 }}>
        <input
          type="checkbox"
          onClick={(e) => e.stopPropagation()}
          style={{ accentColor: PURPLE }}
        />
      </td>

      {/* 2. Case-ID */}
      <td style={{ ...tdStyle, color: '#334155', fontWeight: 500 }}>
        #{d.id.slice(-5).toUpperCase()}
      </td>

      {/* 3. Order — Platform-Logo + Order-Badge */}
      <td style={tdStyle}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
          <PlatformLogo platform={d.platform} />
          <span style={{
            padding: '2px 8px', borderRadius: 4,
            background: '#F1F5F9', fontSize: 11, fontWeight: 500,
            color: '#475569',
          }}>
            {d.orderId}
          </span>
        </span>
      </td>

      {/* 4. Status — Dot + Label */}
      <td style={tdStyle}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          color: '#334155', fontWeight: 500,
        }}>
          <span style={{
            width: 8, height: 8, borderRadius: '50%',
            background: tone.dot,
            boxShadow: `0 0 0 2px ${tone.dot}22`,
          }} />
          {STATUS_TREE.find(s => s.key === d.status)?.label}
        </span>
      </td>

      {/* 5. Sub-Status */}
      <td style={{ ...tdStyle, color: '#64748B' }}>{d.subStatus}</td>

      {/* 6. Letztes Ereignis */}
      <td style={{ ...tdStyle, color: '#334155' }}>
        {d.lastEvent}
      </td>

      {/* 7. Processor — Logo + Name */}
      <td style={tdStyle}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
          <ProviderLogo provider={d.provider} />
          <span style={{ color: '#475569' }}>{PROVIDER_REGISTRY[d.provider]?.label}</span>
        </span>
      </td>

      {/* 8. Land */}
      <td style={{ ...tdStyle, color: '#475569' }}>
        {COUNTRY_LABEL[d.country] || d.country}
      </td>

      {/* 9. Betrag */}
      <td style={{ ...tdStyle, color: '#0F172A', fontWeight: 600, textAlign: 'right' }}>
        {d.amount.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
      </td>

      {/* 10. Tags */}
      <td style={tdStyle}>
        {d.tags.length > 0 && d.tags.map(t => (
          <span key={t} style={{
            display: 'inline-flex', padding: '2px 10px',
            borderRadius: 9999, background: '#FFFFFF',
            color: '#64748B', fontSize: 10.5, fontWeight: 500,
            border: '1px solid #E2E8F0', marginRight: 4,
          }}>{t}</span>
        ))}
      </td>

      {/* 11. Row-Action — "Arbeiten" öffnet Provider-Dashboard in neuem Tab */}
      <td style={{ ...tdStyle, width: 120, textAlign: 'right' }}>
        <WorkButton provider={d.provider} disputeId={d.id} />
      </td>
    </tr>
  );
}

function WorkButton({ provider, disputeId, variant = 'ghost' }) {
  const [hov, setHov] = useState(false);
  const url = getProviderDisputeUrl(provider, disputeId);
  if (!url) return null;

  const primary = variant === 'primary';
  return (
    <button
      onClick={(e) => { e.stopPropagation(); openProviderDispute(provider, disputeId); }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      title={`Beim ${getProviderLabel(provider)} bearbeiten`}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: primary ? '8px 14px' : '5px 10px',
        fontSize: primary ? 13 : 12,
        fontWeight: 500,
        border: primary ? 'none' : `1px solid ${hov ? '#CBD5E1' : '#E2E8F0'}`,
        background: primary
          ? (hov ? '#4F46E5' : PURPLE)
          : (hov ? '#F8FAFC' : '#FFFFFF'),
        color: primary ? '#FFFFFF' : (hov ? '#0F172A' : '#334155'),
        borderRadius: primary ? 8 : 6,
        cursor: 'pointer', fontFamily: 'inherit',
        transition: 'all 120ms ease',
      }}
    >
      Arbeiten
      <ExternalLink size={primary ? 13 : 11} strokeWidth={2} />
    </button>
  );
}

const COUNTRY_LABEL = {
  DE: 'Deutschland',
  AT: 'Österreich',
  CH: 'Schweiz',
  IT: 'Italien',
  NL: 'Niederlande',
};

/* ─── Detail-Drawer ─────────────────────────────────────────── */
function Drawer({ dispute, onClose, onPrev, onNext }) {
  if (!dispute) return null;
  const tone = TONE[dispute.tone] || TONE.info;
  const stageLabel = STATUS_TREE.find(s => s.key === dispute.status)?.label;

  return (
    <div style={{
      position: 'fixed', top: 0, right: 0, bottom: 0,
      width: 'min(95vw, 1040px)',
      background: '#F8FAFC',
      borderLeft: '1px solid #E2E8F0',
      boxShadow: '-8px 0 24px rgba(15,23,42,0.08)',
      zIndex: 40, display: 'flex', flexDirection: 'column',
    }}>
      {/* Header */}
      <div style={{
        height: 56, display: 'flex', alignItems: 'center',
        padding: '0 20px', borderBottom: '1px solid #E2E8F0',
        background: '#FFFFFF', flexShrink: 0, gap: 12,
      }}>
        <button
          onClick={onClose}
          style={{
            width: 28, height: 28, border: 'none', background: 'transparent',
            color: '#64748B', cursor: 'pointer', borderRadius: 6,
          }}
        >
          <X size={15} />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#0F172A' }}>
            #{dispute.id.slice(-5).toUpperCase()}
          </div>
          <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 1 }}>
            {PROVIDER_REGISTRY[dispute.provider]?.label} · {dispute.orderId}
          </div>
        </div>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          fontSize: 12, fontWeight: 500, color: '#334155',
          padding: '4px 10px', borderRadius: 999,
          background: tone.bg,
        }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: tone.dot }} />
          {stageLabel}
        </span>
        <div style={{
          display: 'inline-flex', border: '1px solid #E2E8F0', borderRadius: 6, overflow: 'hidden',
        }}>
          <button onClick={onPrev} style={drawerNavBtn}><ArrowRight size={13} style={{ transform: 'rotate(180deg)' }} /></button>
          <span style={{ width: 1, background: '#E2E8F0' }} />
          <button onClick={onNext} style={drawerNavBtn}><ArrowRight size={13} /></button>
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', gap: 16, padding: 20 }}>
        {/* Left */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <DrawerCard>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 10 }}>Status</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', rowGap: 8, columnGap: 16, fontSize: 13 }}>
              <span style={{ color: '#94A3B8' }}>Aktuell</span>
              <span style={{ color: '#0F172A', fontWeight: 500 }}>{stageLabel} · {dispute.subStatus}</span>
              <span style={{ color: '#94A3B8' }}>SLA</span>
              <span style={{ color: TONE[dispute.tone]?.text || '#334155', fontWeight: 600 }}>{dispute.sla}</span>
              <span style={{ color: '#94A3B8' }}>Letzte Aktion</span>
              <span style={{ color: '#334155' }}>{dispute.lastEvent}</span>
            </div>
          </DrawerCard>

          <DrawerCard>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 10 }}>Rebuttal-Pipeline</div>
            <Timeline dispute={dispute} />
          </DrawerCard>

          <DrawerCard>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 4 }}>Bearbeiten</div>
            <div style={{ fontSize: 12, color: '#64748B', marginBottom: 12 }}>
              Dieser Dispute wird bei {getProviderLabel(dispute.provider)} bearbeitet. Öffne das Provider-Dashboard, um Evidence einzureichen oder zu antworten.
            </div>
            <WorkButton provider={dispute.provider} disputeId={dispute.id} variant="primary" />
          </DrawerCard>
        </div>

        {/* Right */}
        <div style={{ width: 340, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <DrawerCard>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 10 }}>Zahlung</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <ProviderLogo provider={dispute.provider} size={22} />
              <span style={{ fontSize: 13, color: '#0F172A', fontWeight: 500 }}>
                {PROVIDER_REGISTRY[dispute.provider]?.label}
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', rowGap: 6, columnGap: 12, fontSize: 12, color: '#64748B' }}>
              <span>Betrag</span><span style={{ color: '#0F172A', fontWeight: 600, textAlign: 'right' }}>{dispute.amount.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}</span>
              <span>Grund</span><span style={{ color: '#334155', textAlign: 'right' }}>{dispute.reason}</span>
            </div>
          </DrawerCard>

          <DrawerCard>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 10 }}>Kunde & Bestellung</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <PlatformLogo platform={dispute.platform} size={20} />
              <div>
                <div style={{ fontSize: 13, color: '#0F172A', fontWeight: 500 }}>{dispute.customer}</div>
                <div style={{ fontSize: 11, color: '#94A3B8' }}>{PLATFORM_REGISTRY[dispute.platform]?.label} · {dispute.country}</div>
              </div>
            </div>
            <div style={{ fontSize: 12, color: '#475569' }}>
              Order: <span style={{ fontWeight: 600, color: '#0F172A' }}>{dispute.orderId}</span>
            </div>
          </DrawerCard>

          <DrawerCard>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>Tags</div>
              <button style={{
                background: 'none', border: 'none', color: PURPLE,
                fontSize: 12, fontWeight: 500, cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', gap: 4,
              }}>
                <Tag size={11} /> Hinzufügen
              </button>
            </div>
            {dispute.tags.length === 0 ? (
              <div style={{ fontSize: 12, color: '#94A3B8' }}>Keine Tags vergeben.</div>
            ) : (
              <div>
                {dispute.tags.map(t => (
                  <span key={t} style={{
                    display: 'inline-flex', padding: '3px 10px',
                    borderRadius: 9999, background: '#FFFFFF',
                    color: '#64748B', fontSize: 11.5, fontWeight: 500,
                    border: '1px solid #E2E8F0', marginRight: 4,
                  }}>{t}</span>
                ))}
              </div>
            )}
          </DrawerCard>
        </div>
      </div>
    </div>
  );
}

const drawerNavBtn = {
  width: 26, height: 26, border: 'none', background: 'transparent',
  color: '#64748B', cursor: 'pointer',
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
};

function DrawerCard({ children }) {
  return (
    <div style={{
      background: '#FFFFFF', border: '1px solid #E2E8F0',
      borderRadius: 10, padding: 16,
    }}>{children}</div>
  );
}

function Timeline({ dispute }) {
  const events = [
    { done: true,  label: 'Dispute erstellt',     time: 'vor 5 T' },
    { done: true,  label: 'Evidence-Profil gezogen', time: 'vor 5 T' },
    { done: dispute.status !== 'optimize', label: 'Rebuttal erstellt', time: dispute.status === 'optimize' ? 'läuft' : 'vor 4 T' },
    { done: ['bank','buyer','won','lost','insured','prevented'].includes(dispute.status), label: 'Bei Issuer eingereicht', time: '—' },
    { done: ['won','lost'].includes(dispute.status), label: dispute.status === 'won' ? 'Gewonnen' : dispute.status === 'lost' ? 'Verloren' : 'Entscheidung', time: '—' },
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {events.map((e, i) => (
        <div key={i} style={{ display: 'flex', gap: 10 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
            <span style={{
              width: e.done ? 12 : 8, height: e.done ? 12 : 8,
              borderRadius: '50%',
              background: e.done ? '#0F172A' : '#FFFFFF',
              border: e.done ? 'none' : '1.5px solid #CBD5E1',
              marginTop: 2,
            }} />
            {i < events.length - 1 && (
              <span style={{ width: 1, flex: 1, background: '#E2E8F0', minHeight: 20 }} />
            )}
          </div>
          <div style={{ paddingBottom: 12, fontSize: 12.5 }}>
            <div style={{ color: e.done ? '#0F172A' : '#94A3B8', fontWeight: e.done ? 500 : 400 }}>
              {e.label}
            </div>
            <div style={{ color: '#94A3B8', fontSize: 11, marginTop: 1 }}>{e.time}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   MAIN EXPORT
   ============================================================ */
export default function DisputesTable() {
  const [active, setActive] = useState('all');
  const [search, setSearch] = useState('');
  const [provider, setProvider] = useState('all');
  const [platform, setPlatform] = useState('all');
  const [country, setCountry] = useState('all');
  const [hoveredId, setHoveredId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  const counts = useMemo(() => {
    const c = { all: DEMO_DISPUTES.length };
    STATUS_TREE.forEach(s => {
      if (s.key !== 'all') c[s.key] = DEMO_DISPUTES.filter(d => d.status === s.key).length;
    });
    return c;
  }, []);

  const filtered = useMemo(() => {
    return DEMO_DISPUTES.filter(d => {
      if (active !== 'all' && d.status !== active) return false;
      if (provider !== 'all' && d.provider !== provider) return false;
      if (platform !== 'all' && d.platform !== platform) return false;
      if (country !== 'all' && d.country !== country) return false;
      if (search) {
        const q = search.toLowerCase();
        if (!d.customer.toLowerCase().includes(q)
          && !d.id.toLowerCase().includes(q)
          && !d.orderId.toLowerCase().includes(q)
          && !d.reason.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [active, search, provider, platform, country]);

  const selected = filtered.find(d => d.id === selectedId);
  const selectedIdx = filtered.findIndex(d => d.id === selectedId);

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      flex: 1, height: '100%', minHeight: 0,
      background: '#FFFFFF',
    }}>
      {/* Page-Header — inline (wie bei SupplierPaketeView) */}
      <div style={{ padding: '24px 24px 12px', flexShrink: 0 }}>
        <h1 style={{ fontSize: 22, fontWeight: 600, color: '#1A1F36', margin: 0, lineHeight: 1.3 }}>
          Alle Disputes
        </h1>
        <p style={{ fontSize: 14, fontWeight: 400, color: '#6B7280', marginTop: 4, marginBottom: 0 }}>
          Alle Cases über alle Payment-Processor — Filter, Suche und Export.
        </p>
      </div>

      <Tabs active={active} onChange={setActive} counts={counts} />

      <Toolbar
        search={search} onSearch={setSearch}
        provider={provider} onProvider={setProvider}
        platform={platform} onPlatform={setPlatform}
        country={country} onCountry={setCountry}
        onRefresh={() => { /* noop */ }}
      />

      {/* Table — scrollbarer Bereich */}
      <div style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
        <table style={{ borderCollapse: 'separate', borderSpacing: 0, width: '100%', tableLayout: 'fixed' }}>
          <colgroup>
            <col style={{ width: 40  }} /> {/* Checkbox */}
            <col style={{ width: 120 }} /> {/* Case-ID */}
            <col style={{ width: 160 }} /> {/* Order */}
            <col style={{ width: 180 }} /> {/* Status */}
            <col style={{ width: 180 }} /> {/* Sub-Status */}
            <col style={{ width: 280 }} /> {/* Letztes Ereignis */}
            <col style={{ width: 160 }} /> {/* Processor */}
            <col style={{ width: 130 }} /> {/* Land */}
            <col style={{ width: 110 }} /> {/* Betrag */}
            <col style={{ width: 160 }} /> {/* Tags */}
            <col style={{ width: 130 }} /> {/* Arbeiten (Provider-Deep-Link) */}
          </colgroup>
          <thead>
            <tr>
              <th style={{ ...thStyle, paddingLeft: 20, position: 'sticky', top: 0, zIndex: 2 }}>
                <input type="checkbox" style={{ accentColor: PURPLE }} />
              </th>
              <th style={{ ...thStyle, position: 'sticky', top: 0, zIndex: 2 }}>Case-ID</th>
              <th style={{ ...thStyle, position: 'sticky', top: 0, zIndex: 2 }}>Order</th>
              <th style={{ ...thStyle, position: 'sticky', top: 0, zIndex: 2 }}>Status</th>
              <th style={{ ...thStyle, position: 'sticky', top: 0, zIndex: 2 }}>Sub-Status</th>
              <th style={{ ...thStyle, position: 'sticky', top: 0, zIndex: 2 }}>Letztes Ereignis</th>
              <th style={{ ...thStyle, position: 'sticky', top: 0, zIndex: 2 }}>Processor</th>
              <th style={{ ...thStyle, position: 'sticky', top: 0, zIndex: 2 }}>Land</th>
              <th style={{ ...thStyle, position: 'sticky', top: 0, zIndex: 2, textAlign: 'right' }}>Betrag</th>
              <th style={{ ...thStyle, position: 'sticky', top: 0, zIndex: 2 }}>Tags</th>
              <th style={{ ...thStyle, position: 'sticky', top: 0, zIndex: 2, textAlign: 'right' }} />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={11} style={{ padding: '48px 24px', textAlign: 'center', color: '#94A3B8' }}>
                  Keine Disputes gefunden.
                </td>
              </tr>
            ) : (
              filtered.map((d) => (
                <Row
                  key={d.id}
                  d={d}
                  hovered={hoveredId === d.id}
                  selected={selectedId === d.id}
                  onHover={setHoveredId}
                  onClick={setSelectedId}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination-Footer */}
      <div style={{
        height: 44, display: 'flex', alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 20px', borderTop: '1px solid rgba(226,232,240,0.7)',
        fontSize: 12, color: '#64748B',
        flexShrink: 0, background: '#FFFFFF',
      }}>
        <span>{filtered.length} von {DEMO_DISPUTES.length} Disputes</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button style={pagerBtn} disabled>← Zurück</button>
          <span>Seite 1 / 1</span>
          <button style={pagerBtn} disabled>Weiter →</button>
        </div>
      </div>

      {selected && (
        <Drawer
          dispute={selected}
          onClose={() => setSelectedId(null)}
          onPrev={() => { if (selectedIdx > 0) setSelectedId(filtered[selectedIdx - 1].id); }}
          onNext={() => { if (selectedIdx < filtered.length - 1) setSelectedId(filtered[selectedIdx + 1].id); }}
        />
      )}
    </div>
  );
}

const pagerBtn = {
  height: 26, padding: '0 10px', borderRadius: 5,
  border: '1px solid #E2E8F0', background: '#FFFFFF',
  color: '#334155', fontSize: 12, cursor: 'pointer',
  fontFamily: 'inherit',
};
