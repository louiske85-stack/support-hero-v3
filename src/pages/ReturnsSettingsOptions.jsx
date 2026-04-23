import React, { useState, useEffect, useRef, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/api/apiClient";
import { Package, Coins, Truck, ShoppingBag, Info, ArrowRight, Handshake, Sparkles, Plus, X, ChevronDown } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Link as RouterLink } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { toast } from "sonner";
import SettingsPageShell, {
  SettingsSection,
  SettingsIsland,
  IconTile,
  Toggle,
  T,
} from "@/components/returns-settings/SettingsPageShell";
import PortalPreviewContent, { computeActiveSteps, STEP_LABELS } from "@/components/returns-portal/PortalPreviewContent";
import { useWorkspace } from "@/hooks/useWorkspace";
import { Monitor, Smartphone, ExternalLink, ChevronLeft, Lock, Signal, Wifi, Battery, RotateCw, Globe } from "lucide-react";

// Map setting path → Portal-Step (nur Auto-Jump, kein Highlight mehr)
const KEY_TO_STEP = {
  'options.exchange_enabled':                   4,
  'options.exchange_variant_filter_in_stock':   4,
  'options.exchange_variant_filter_with_image': 4,
  'options.exchange_different_product_enabled': 4,
  'options.exchange_different_product_filter_in_stock': 4,
  'options.return_shipping_enabled':            4,
  'options.partial_refund_enabled':             4,
  'options.partial_refund_percent':             4,
  'options.partial_refund_exceptions':          4,
  'credit_options.shop_now_enabled':            5,
  'credit_options.shop_bonus_percent':          5,
  'credit_options.shop_filter_in_stock':        5,
  'credit_options.voucher_code_enabled':        5,
  'credit_options.voucher_bonus_percent':       5,
  'credit_options.refund_enabled':              5,
};

// Portal-Settings werden vom Portal-Dashboard geteilt (gleicher localStorage-Key)
const PORTAL_SETTINGS_KEY = 'returns_portal_settings';
const loadPortalBranding = () => {
  try {
    const raw = localStorage.getItem(PORTAL_SETTINGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
};

// (alter PortalPreview entfernt — ersetzt durch KundenoptionenPreview)

// ========== TOGGLE ROW ==========
function LogoChip({ src, alt, size = 16, title }) {
  return (
    <img
      src={src}
      alt={alt}
      title={title || alt}
      style={{
        height: size,
        width: 'auto',
        maxWidth: size * 3,
        objectFit: 'contain',
        display: 'inline-block',
        flexShrink: 0,
        verticalAlign: 'middle',
      }}
    />
  );
}

/**
 * PaymentLogo — scharfe Inline-SVG-Logos für die Zahlungsmittel, die
 * per Gesetz (Widerrufsrecht) immer als Erstattungsweg offen bleiben.
 * Reihenfolge wie auf der Checkout-Page: PayPal, Mastercard, Visa, Amex, Klarna.
 */
function PaymentLogo({ brand, size = 16, title }) {
  const h = size;
  const common = {
    title: title || brand,
    style: {
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      height: h,
      flexShrink: 0,
      verticalAlign: 'middle',
    },
  };
  switch (brand) {
    case 'paypal':
      return (
        <span {...common} title={title || 'PayPal'}>
          <img src="/logos/paypal.png" alt="PayPal"
            style={{ height: h, width: 'auto', objectFit: 'contain' }} />
        </span>
      );
    case 'visa':
      return (
        <span {...common} title={title || 'Visa'}>
          <img src="/logos/visa.png" alt="Visa"
            style={{ height: h, width: 'auto', objectFit: 'contain' }} />
        </span>
      );
    case 'klarna': {
      // Rosa Pille mit dunklem „Klarna"-Wordmark — angelehnt an das offizielle Badge.
      const w = Math.round(h * 2.2);
      return (
        <span {...common} title={title || 'Klarna'} style={{ ...common.style, width: w }}>
          <svg width={w} height={h} viewBox="0 0 44 20" aria-hidden="true">
            <rect width="44" height="20" rx="5" fill="#FFB3C7" />
            <text
              x="22" y="14"
              textAnchor="middle"
              fontFamily="Helvetica, Arial, sans-serif"
              fontWeight="700"
              fontSize="10"
              letterSpacing="-0.3"
              fill="#0B051D"
            >
              Klarna
            </text>
          </svg>
        </span>
      );
    }
    case 'mastercard': {
      // Zwei überlappende Kreise — rot + gelb, Schnittmenge orange.
      const w = Math.round(h * 1.55);
      return (
        <span {...common} title={title || 'Mastercard'} style={{ ...common.style, width: w }}>
          <svg width={w} height={h} viewBox="0 0 31 20" aria-hidden="true">
            <circle cx="11.5" cy="10" r="9" fill="#EB001B" />
            <circle cx="19.5" cy="10" r="9" fill="#F79E1B" />
            <path
              d="M15.5 3.2a9 9 0 0 1 0 13.6 9 9 0 0 1 0-13.6Z"
              fill="#FF5F00"
            />
          </svg>
        </span>
      );
    }
    case 'amex':
      // Offizielles AMEX-Brand-Mark (blauer Rounded-Square mit AM/EX gestapelt)
      return (
        <span {...common} title={title || 'American Express'}>
          <img
            src="/logos/amex.svg"
            alt="American Express"
            style={{ height: h, width: 'auto', objectFit: 'contain', display: 'block' }}
          />
        </span>
      );
    default:
      return null;
  }
}

function ToggleRow({ label, description, checked, onChange, locked }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 16,
        opacity: locked ? 0.55 : 1,
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 500,
            color: checked ? T.text : T.textMuted,
            lineHeight: 1.4,
          }}
        >
          {label}
        </div>
        {description && (
          <div style={{ fontSize: 12.5, color: T.textMuted, marginTop: 2, lineHeight: 1.5 }}>
            {description}
          </div>
        )}
      </div>
      <Toggle checked={checked} onChange={(v) => !locked && onChange(v)} disabled={locked} />
    </div>
  );
}

// ========== CHECK OPTION (quadratische Checkbox, Vercel-Style in T.accent) ==========
function RadioOption({ label, description, checked, onChange, disabled = false }) {
  const [hovered, setHovered] = React.useState(false);
  return (
    <button
      type="button"
      onClick={() => !disabled && onChange?.()}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      disabled={disabled}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        background: hovered && !disabled ? T.soft : 'transparent',
        border: 'none',
        padding: '6px 10px',
        margin: '-6px -10px',
        borderRadius: 7,
        cursor: disabled ? 'not-allowed' : 'pointer',
        textAlign: 'left',
        width: 'calc(100% + 20px)',
        opacity: disabled ? 0.55 : 1,
        transition: 'background 120ms ease',
      }}
    >
      <span
        style={{
          width: 15,
          height: 15,
          borderRadius: 4,
          border: checked ? 'none' : `1px solid ${hovered && !disabled ? '#94A3B8' : '#CBD5E1'}`,
          background: checked ? T.accent : '#FFFFFF',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          transition: 'background 120ms ease, border-color 120ms ease',
        }}
      >
        {checked && (
          <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M3.5 8.5L6.5 11.5L12.5 5"
              stroke="#FFFFFF"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontSize: 12.5,
            color: checked ? T.text : T.textBody,
            fontWeight: checked ? 500 : 400,
            lineHeight: 1.4,
          }}
        >
          {label}
        </div>
        {description && (
          <div style={{ fontSize: 11.5, color: T.textMuted, marginTop: 1, lineHeight: 1.5 }}>
            {description}
          </div>
        )}
      </div>
    </button>
  );
}

// ========== SLIDER ==========
function Slider({ label, value, onChange, min, max, prefix = '', example }) {
  const percentage = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontSize: 12, color: T.textMuted }}>{label}</span>
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: T.text,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {prefix}
          {value}%
        </span>
      </div>
      <div style={{ position: 'relative', height: 6 }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: '#E2E8F0',
            borderRadius: 999,
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            height: '100%',
            borderRadius: 999,
            background: T.accent,
            width: `${percentage}%`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '50%',
            transform: 'translateY(-50%)',
            width: 14,
            height: 14,
            borderRadius: '50%',
            background: '#FFFFFF',
            border: `1px solid ${T.line}`,
            boxShadow: '0 1px 2px rgba(15,23,42,0.1)',
            left: `calc(${percentage}% - 7px)`,
            pointerEvents: 'none',
          }}
        />
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value))}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            opacity: 0,
            cursor: 'pointer',
          }}
        />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
        <span style={{ fontSize: 11, color: T.textFaint }}>{min}%</span>
        <span style={{ fontSize: 11, color: T.textFaint }}>{max}%</span>
      </div>
      {example && (
        <p
          style={{
            fontSize: 11.5,
            color: T.textMuted,
            marginTop: 8,
            lineHeight: 1.5,
          }}
        >
          {example}
        </p>
      )}
    </div>
  );
}

// ========== LOCK PILL — small badge for locked/mandatory toggles ==========
function LockPill({ children }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        fontSize: 9.5,
        fontWeight: 600,
        color: '#64748B',
        background: '#F1F5F9',
        border: '1px solid #E2E8F0',
        padding: '1px 6px',
        borderRadius: 3,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
      }}
    >
      {children}
    </span>
  );
}

// ========== EXCHANGE FLOW INFO — erklärt den Gutschein-+-Hold-Mechanismus ==========
// Statt eines Settings (nur EIN Flow macht Sinn) erklären wir den Ablauf —
// der Shop-Betreiber soll wissen, wie Gutschein & On-Hold-Bestellung zusammenspielen.
function ExchangeFlowInfoPanel() {
  const [expanded, setExpanded] = useState(false);
  const steps = [
    { title: 'Kunde bekommt Gutschein sofort',             description: 'Gilt im normalen Shop, deckt den Altwarenwert ab' },
    { title: 'Neue Bestellung wird „On Hold" gesetzt',     description: 'Shopify erstellt die Order, hält sie aber vom Versand zurück' },
    { title: 'Du markierst den Wareneingang',              description: 'In der Retourenliste · setzt die Hold-Order automatisch frei' },
  ];

  return (
    <div
      style={{
        padding: expanded ? '8px 12px 10px' : '6px 12px',
        background: '#F8FAFC',
        border: '1px solid rgba(99,102,241,0.28)',
        borderRadius: 8,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        transition: 'padding 160ms ease',
      }}
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          background: 'transparent',
          border: 'none',
          padding: 0,
          margin: 0,
          cursor: 'pointer',
          width: '100%',
          textAlign: 'left',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <ChevronDown
            size={11}
            color="#64748B"
            strokeWidth={2}
            style={{
              transition: 'transform 160ms ease',
              transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)',
            }}
          />
          <span style={{ fontSize: 10.5, fontWeight: 500, color: '#64748B' }}>
            So funktioniert der Umtausch
          </span>
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 9.5, color: '#94A3B8' }}>
          Automatisch via
          <img
            src="/logos/shopify.png"
            alt="Shopify"
            title="Shopify"
            style={{ height: 10, width: 'auto', maxWidth: 42, objectFit: 'contain', display: 'inline-block', flexShrink: 0, verticalAlign: 'middle' }}
          />
        </span>
      </button>

      {expanded && (
        <>
          <p style={{ fontSize: 11, color: '#64748B', margin: 0, lineHeight: 1.5 }}>
            Der Kunde kauft sein Ersatzprodukt direkt im Shop ein — Preisdifferenzen werden
            im Checkout verrechnet. Die neue Bestellung wird erst versendet, sobald die
            Rücksendung bei dir eintrifft.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {steps.map((s, idx) => (
              <div key={idx} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <span
                  style={{
                    width: 15, height: 15, borderRadius: '50%',
                    background: '#FFFFFF', border: '1px solid rgba(99,102,241,0.35)',
                    color: '#6366F1', fontSize: 9, fontWeight: 600,
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0, marginTop: 1, fontVariantNumeric: 'tabular-nums',
                    lineHeight: 1,
                  }}
                >
                  {idx + 1}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 500, color: '#334155', lineHeight: 1.4 }}>
                    {s.title}
                  </div>
                  <div style={{ fontSize: 10.5, color: '#94A3B8', marginTop: 1, lineHeight: 1.4 }}>
                    {s.description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ========== PARTIAL REFUND PERCENT PANEL — Rabatt-Voreinstellung ==========
// Pattern vom „Retouren-Fenster" im Portal-Dashboard: Default-Wert oben,
// Ausnahmen-Liste unten. Ausnahmen überschreiben den Standard pro Produkt.
// Produkte werden direkt aus dem gelinkten Shopify-Store gezogen
// (api.entities.ShopifyProduct) — mit Thumbnail im Dropdown.
//
// Fallback-Katalog, wenn Shopify noch nicht synchronisiert ist.
const DEMO_PRODUCTS = [
  { id: 'p-basic-tee',     title: 'Basic T-Shirt Schwarz',   image: '' },
  { id: 'p-slim-jeans',    title: 'Slim Fit Jeans Blue',     image: '' },
  { id: 'p-sneaker-white', title: 'Sneaker Classic White',   image: '' },
  { id: 'p-hoodie-grey',   title: 'Oversize Hoodie Grau',    image: '' },
  { id: 'p-cap-black',     title: 'Logo Cap Schwarz',        image: '' },
  { id: 'p-socks-pack',    title: 'Socken 3er-Pack',         image: '' },
];

function ProductThumb({ product, size = 22 }) {
  const [errored, setErrored] = React.useState(false);
  const initial = (product?.title || '?').charAt(0).toUpperCase();
  const show = product?.image && !errored;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 4,
        flexShrink: 0,
        overflow: 'hidden',
        background: T.soft,
        border: `1px solid ${T.lineFaint}`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: Math.max(9, size * 0.45),
        fontWeight: 600,
        color: T.textMuted,
      }}
    >
      {show ? (
        <img
          src={product.image}
          alt=""
          onError={() => setErrored(true)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : (
        initial
      )}
    </div>
  );
}

function PartialRefundPercentPanel({
  value,
  onChange,
  exceptions = [],
  onExceptionsChange,
  products = [],
  productsLoading = false,
}) {
  const clamp = (n) => Math.max(1, Math.min(99, n));

  // Echte Shopify-Produkte bevorzugen; sonst Demo-Fallback.
  const catalog = products.length > 0 ? products : DEMO_PRODUCTS;
  const catalogById = React.useMemo(() => {
    const m = new Map();
    catalog.forEach((p) => m.set(p.id, p));
    return m;
  }, [catalog]);

  const usedProductIds = new Set(exceptions.map((e) => e.product_id).filter(Boolean));
  const availableProducts = catalog.filter((p) => !usedProductIds.has(p.id));

  const updateException = (idx, patch) => {
    const next = [...exceptions];
    next[idx] = { ...next[idx], ...patch };
    onExceptionsChange(next);
  };
  const removeException = (idx) => {
    onExceptionsChange(exceptions.filter((_, i) => i !== idx));
  };
  const addException = () => {
    onExceptionsChange([...exceptions, { product_id: '', percent: value }]);
  };

  return (
    <div
      style={{
        marginLeft: 40,
        padding: 14,
        background: '#FFFFFF',
        border: `1px solid ${T.line}`,
        borderRadius: 10,
      }}
    >
      {/* Standard-Prozentsatz */}
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          marginBottom: 8,
          gap: 12,
        }}
      >
        <label style={{ fontSize: 11, fontWeight: 500, color: T.textMuted }}>
          Rabatt-Voreinstellung
        </label>
        <span style={{ fontSize: 10, color: T.textFaint }}>
          Standard · 25 % empfohlen
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <PercentInput value={value} onChange={(n) => onChange(clamp(n))} />
        <span style={{ fontSize: 13, color: T.textMuted, lineHeight: 1.5 }}>
          % Preisnachlass — gilt für alle Produkte
        </span>
      </div>

      {/* Ausnahmen pro Produkt */}
      <div style={{ marginTop: 16, paddingTop: 14, borderTop: `1px solid ${T.lineFaint}` }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 2,
          }}
        >
          <label style={{ fontSize: 11, fontWeight: 500, color: T.textMuted }}>
            Ausnahmen pro Produkt
          </label>
          <span
            style={{
              fontSize: 10,
              color: T.textFaint,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <img
              src="/logos/shopify.png"
              alt=""
              style={{ width: 11, height: 11, objectFit: 'contain' }}
            />
            Live aus Shopify
          </span>
        </div>
        <p
          style={{
            fontSize: 11,
            color: T.textMuted,
            margin: '0 0 10px',
            lineHeight: 1.5,
          }}
        >
          Einzelne Produkte aus deinem Shopify-Katalog mit abweichendem Rabatt.
          {products.length === 0 && !productsLoading && (
            <>
              {' '}
              <RouterLink
                to={createPageUrl('Integrations')}
                style={{ color: T.accent, fontWeight: 500, textDecoration: 'none' }}
              >
                Shopify verbinden →
              </RouterLink>
            </>
          )}
        </p>

        {exceptions.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 6 }}>
            {exceptions.map((ex, i) => {
              // Dropdown zeigt aktuell gewähltes Produkt + noch freie Produkte
              const productOptions = catalog.filter(
                (p) => p.id === ex.product_id || !usedProductIds.has(p.id)
              );
              const selected = ex.product_id ? catalogById.get(ex.product_id) : null;
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Select
                    value={ex.product_id || ''}
                    onValueChange={(v) => updateException(i, { product_id: v })}
                  >
                    <SelectTrigger
                      style={{
                        flex: 1,
                        height: 36,
                        fontSize: 12.5,
                        borderColor: '#E2E8F0',
                        minWidth: 0,
                      }}
                    >
                      {selected ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minWidth: 0, flex: 1 }}>
                          <ProductThumb product={selected} size={18} />
                          <span
                            style={{
                              minWidth: 0,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              color: T.text,
                              fontWeight: 500,
                            }}
                          >
                            {selected.title}
                          </span>
                        </span>
                      ) : (
                        <span style={{ color: T.textFaint }}>
                          {productsLoading ? 'Shopify-Produkte laden …' : 'Produkt auswählen…'}
                        </span>
                      )}
                    </SelectTrigger>
                    <SelectContent
                      className="max-h-[280px]"
                      style={{ minWidth: 260 }}
                    >
                      {productOptions.length === 0 ? (
                        <div style={{ padding: '8px 12px', fontSize: 12, color: T.textFaint }}>
                          Alle Produkte bereits konfiguriert
                        </div>
                      ) : (
                        productOptions.map((p) => (
                          <SelectItem key={p.id} value={p.id} className="py-1.5">
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                              <ProductThumb product={p} size={20} />
                              <span
                                style={{
                                  minWidth: 0,
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                  fontSize: 12.5,
                                  color: T.text,
                                }}
                              >
                                {p.title}
                              </span>
                            </span>
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>

                  <PercentInput
                    value={ex.percent ?? value}
                    onChange={(n) => updateException(i, { percent: clamp(n) })}
                    compact
                  />

                  <button
                    type="button"
                    onClick={() => removeException(i)}
                    title="Ausnahme entfernen"
                    style={{
                      width: 28,
                      height: 36,
                      borderRadius: 6,
                      border: 'none',
                      background: 'transparent',
                      color: '#CBD5E1',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      flexShrink: 0,
                      transition: 'color 120ms ease, background 120ms ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = '#DC2626';
                      e.currentTarget.style.background = '#FEF2F2';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = '#CBD5E1';
                      e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <X size={14} strokeWidth={2.2} />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={addException}
          disabled={availableProducts.length === 0}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            height: 32,
            padding: '0 10px',
            background: 'transparent',
            border: 'none',
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 500,
            color: availableProducts.length === 0 ? '#CBD5E1' : T.textMuted,
            cursor: availableProducts.length === 0 ? 'not-allowed' : 'pointer',
            transition: 'color 120ms ease, background 120ms ease',
          }}
          onMouseEnter={(e) => {
            if (availableProducts.length !== 0) {
              e.currentTarget.style.color = T.text;
              e.currentTarget.style.background = T.soft;
            }
          }}
          onMouseLeave={(e) => {
            if (availableProducts.length !== 0) {
              e.currentTarget.style.color = T.textMuted;
              e.currentTarget.style.background = 'transparent';
            }
          }}
        >
          <Plus size={14} strokeWidth={2.2} />
          Ausnahme hinzufügen
          {availableProducts.length === 0 && (
            <span style={{ fontSize: 10, marginLeft: 4 }}>(alle Produkte konfiguriert)</span>
          )}
        </button>
      </div>
    </div>
  );
}

// Kleiner Prozent-Input — Standard (72×36) oder kompakt (108×36 mit %-Unit).
function PercentInput({ value, onChange, compact }) {
  const [focused, setFocused] = React.useState(false);
  const handleChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '');
    if (raw === '') return onChange(1);
    const n = parseInt(raw, 10);
    if (!isNaN(n)) onChange(n);
  };
  if (compact) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'stretch',
          height: 36,
          width: 108,
          borderRadius: 8,
          border: `1px solid ${focused ? '#94A3B8' : '#E2E8F0'}`,
          boxShadow: focused ? '0 0 0 3px #F1F5F9' : 'none',
          background: '#FFFFFF',
          overflow: 'hidden',
          transition: 'border-color 120ms ease, box-shadow 120ms ease',
          flexShrink: 0,
        }}
      >
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={value}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={handleChange}
          style={{
            flex: 1,
            minWidth: 0,
            padding: '0 8px',
            border: 'none',
            outline: 'none',
            background: 'transparent',
            fontSize: 13,
            fontWeight: 600,
            color: T.text,
            textAlign: 'center',
            fontVariantNumeric: 'tabular-nums',
          }}
        />
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '0 10px',
            fontSize: 11.5,
            color: T.textMuted,
            background: T.soft,
            borderLeft: `1px solid ${T.line}`,
          }}
        >
          %
        </span>
      </div>
    );
  }
  return (
    <input
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      value={value}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onChange={handleChange}
      style={{
        width: 72,
        height: 36,
        borderRadius: 8,
        border: `1px solid ${focused ? '#94A3B8' : '#E2E8F0'}`,
        outline: 'none',
        boxShadow: focused ? '0 0 0 3px #F1F5F9' : 'none',
        background: '#FFFFFF',
        fontSize: 14,
        fontWeight: 600,
        color: T.text,
        textAlign: 'center',
        fontVariantNumeric: 'tabular-nums',
        transition: 'border-color 120ms ease, box-shadow 120ms ease',
      }}
    />
  );
}

// ========== PARTIAL REFUND CALLOUT — link to detailed settings ==========
function PartialRefundCallout() {
  return (
    <RouterLink
      to={createPageUrl('ReturnsLastChance')}
      style={{ textDecoration: 'none', display: 'block' }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '10px 12px',
          background: '#FAFBFC',
          border: '1px solid #F1F5F9',
          borderRadius: 8,
          cursor: 'pointer',
          transition: 'background 120ms ease, border-color 120ms ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = '#F1F5F9';
          e.currentTarget.style.borderColor = '#E2E8F0';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = '#FAFBFC';
          e.currentTarget.style.borderColor = '#F1F5F9';
        }}
      >
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: 7,
            background: '#FFFFFF',
            border: '1px solid #F1F5F9',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Handshake size={13} color="#64748B" strokeWidth={1.8} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 12.5,
              fontWeight: 500,
              color: T.text,
              lineHeight: 1.35,
            }}
          >
            Teilrückerstattungs­angebote einrichten
          </div>
          <div style={{ fontSize: 11.5, color: T.textMuted, marginTop: 1, lineHeight: 1.45 }}>
            Rabattstufen und Angebots-Reihenfolge im Portal konfigurieren
          </div>
        </div>
        <ArrowRight size={13} color="#94A3B8" strokeWidth={1.8} />
      </div>
    </RouterLink>
  );
}

// ========== VERSAND CALLOUT — inline hint under "Zurücksenden" ==========
function VersandCallout() {
  return (
    <RouterLink
      to={createPageUrl('ReturnsShipping')}
      style={{ textDecoration: 'none', display: 'block' }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '10px 12px',
          background: '#FAFBFC',
          border: '1px solid #F1F5F9',
          borderRadius: 8,
          cursor: 'pointer',
          transition: 'background 120ms ease, border-color 120ms ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = '#F1F5F9';
          e.currentTarget.style.borderColor = '#E2E8F0';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = '#FAFBFC';
          e.currentTarget.style.borderColor = '#F1F5F9';
        }}
      >
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: 7,
            background: '#FFFFFF',
            border: '1px solid #F1F5F9',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Package size={13} color="#64748B" strokeWidth={1.8} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              fontSize: 12.5,
              fontWeight: 500,
              color: T.text,
              lineHeight: 1.35,
              flexWrap: 'wrap',
            }}
          >
            Versand-Integration einrichten
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <img src="/logos/dhl.png" alt="DHL" title="DHL"
                style={{ height: 18, width: 'auto', objectFit: 'contain', display: 'block' }} />
              <img src="/logos/hermes.png" alt="Hermes" title="Hermes"
                style={{ height: 18, width: 'auto', objectFit: 'contain', display: 'block' }} />
              <img src="/logos/dpd.png" alt="DPD" title="DPD"
                style={{ height: 18, width: 'auto', objectFit: 'contain', display: 'block' }} />
            </span>
          </div>
          <div style={{ fontSize: 11.5, color: T.textMuted, marginTop: 2, lineHeight: 1.45 }}>
            DHL-Label, Selbstversand oder eigene Versandoptionen konfigurieren
          </div>
        </div>
        <ArrowRight size={13} color="#94A3B8" strokeWidth={1.8} style={{ alignSelf: 'center' }} />
      </div>
    </RouterLink>
  );
}

// ========== TAG ==========
function Tag({ label }) {
  return (
    <span
      style={{
        fontSize: 10.5,
        fontWeight: 500,
        color: T.textMuted,
        background: T.softer,
        padding: '2px 7px',
        borderRadius: 4,
        lineHeight: 1.5,
      }}
    >
      {label}
    </span>
  );
}

// ========== MAIN PAGE ==========
export default function ReturnsSettingsOptions() {
  const qc = useQueryClient();

  const ws = useWorkspace();

  const data = useQuery({
    queryKey: ['rps', ws.data?.id],
    enabled: !!ws.data?.id,
    queryFn: async () => (await api.entities.ReturnsPortalSettings.filter({ workspace_id: ws.data.id }))[0]
  });

  // Echte Shopify-Produkte für Ausnahmen-Dropdown
  const shopifyProductsQuery = useQuery({
    queryKey: ['shopify-products', ws.data?.id],
    enabled: !!ws.data?.id,
    queryFn: async () => {
      try {
        const raw = await api.entities.ShopifyProduct.filter(
          { workspace_id: ws.data.id, deleted_in_shopify: false },
          '-updated_date',
          200
        );
        return (raw || []).map((p) => ({
          id: p.shopify_product_id || p.id,
          title: p.title || 'Unbenanntes Produkt',
          image: p.featured_image_url || '',
        }));
      } catch {
        return [];
      }
    },
  });

  const [form, setForm] = useState({
    options: {
      exchange_enabled: true,
      exchange_variant_filter_in_stock: false,
      exchange_variant_filter_with_image: false,
      exchange_different_product_enabled: false,
      exchange_different_product_filter_in_stock: false,
      return_shipping_enabled: true,
      partial_refund_enabled: false,
      partial_refund_percent: 25,
      partial_refund_exceptions: [],
    },
    credit_options: {
      shop_now_enabled: true,
      shop_bonus_percent: 12,
      shop_filter_in_stock: false,
      voucher_code_enabled: true,
      voucher_bonus_percent: 15,
      refund_enabled: true,
    }
  });

  useEffect(() => {
    if (data.data) {
      setForm({
        ...data.data,
        options: { ...form.options, ...(data.data.options || {}), return_shipping_enabled: true },
        credit_options: { ...form.credit_options, ...(data.data.credit_options || {}), refund_enabled: true }
      });
    }
  }, [data.data?.id]);

  // Sendet das globale Sync-Event, damit Portal-Dashboard & co.
  // ihre Preview sofort refreshen (gleicher Tab).
  const broadcastSettingsUpdate = () => {
    try {
      window.dispatchEvent(new CustomEvent('returns-portal:settings-updated'));
    } catch {}
  };

  const save = useMutation({
    mutationFn: async () => {
      if (!ws.data?.id) throw new Error('Workspace nicht verfügbar — bitte Seite neu laden');
      if (data.data) {
        return api.entities.ReturnsPortalSettings.update(data.data.id, form);
      }
      return api.entities.ReturnsPortalSettings.create({ ...form, workspace_id: ws.data.id });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['rps', ws.data?.id] });
      qc.invalidateQueries({ queryKey: ['rps-for-portal'] });
      broadcastSettingsUpdate();
      toast.success('Einstellungen gespeichert');
      baselineRef.current = JSON.stringify(form);
    },
    onError: (err) => {
      console.error('[Kundenoptionen] Save failed:', err);
      toast.error(err?.message || 'Speichern fehlgeschlagen — Backend nicht erreichbar?');
    },
  });

  // Nur Auto-Jump zum passenden Portal-Step — keine Pulse-Animation mehr
  const [previewStep, setPreviewStep] = useState(4);
  const [lastUpdatedAt, setLastUpdatedAt] = useState(null);

  const jumpPreview = useCallback((key) => {
    const step = KEY_TO_STEP[key];
    if (step) setPreviewStep(step);
    setLastUpdatedAt(Date.now());
  }, []);

  const setOpt = (k, v) => {
    setForm(p => ({ ...p, options: { ...(p.options || {}), [k]: v } }));
    jumpPreview(`options.${k}`);
  };
  const setCred = (k, v) => {
    setForm(p => ({ ...p, credit_options: { ...(p.credit_options || {}), [k]: v } }));
    jumpPreview(`credit_options.${k}`);
  };

  // Counts für die Section-Header
  const artikelAktiv = [
    form.options?.exchange_enabled,
    form.options?.exchange_different_product_enabled,
    form.options?.return_shipping_enabled,
    form.options?.partial_refund_enabled,
  ].filter(Boolean).length;
  const guthabenAktiv = [
    form.credit_options?.shop_now_enabled,
    form.credit_options?.voucher_code_enabled,
    form.credit_options?.refund_enabled,
  ].filter(Boolean).length;

  // Umtausch-Parent: an, wenn MINDESTENS eine Umtausch-Variante aktiv ist
  const umtauschEnabled =
    !!(form.options?.exchange_enabled || form.options?.exchange_different_product_enabled);

  const toggleUmtauschParent = (val) => {
    if (val) {
      setForm(p => ({
        ...p,
        options: { ...(p.options || {}), exchange_enabled: true },
      }));
      jumpPreview('options.exchange_enabled');
    } else {
      setForm(p => ({
        ...p,
        options: {
          ...(p.options || {}),
          exchange_enabled: false,
          exchange_different_product_enabled: false,
        },
      }));
      jumpPreview('options.exchange_enabled');
    }
  };

  // Branding aus dem Portal-Dashboard synchronisieren (gleicher localStorage-Key)
  // Portal-Branding aus localStorage (wird beim Speichern im Portal-Dashboard
  // aktualisiert). Wir hören auf Änderungen, damit die Preview live synchron bleibt.
  const [portalBranding, setPortalBranding] = React.useState(() => loadPortalBranding() || {});
  React.useEffect(() => {
    const refresh = () => setPortalBranding(loadPortalBranding() || {});
    // andere Tabs → storage event
    const onStorage = (e) => { if (e.key === PORTAL_SETTINGS_KEY) refresh(); };
    // gleicher Tab → custom event (wird im Portal-Dashboard nach dem Speichern gefeuert)
    const onCustom = () => refresh();
    window.addEventListener('storage', onStorage);
    window.addEventListener('returns-portal:settings-updated', onCustom);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('returns-portal:settings-updated', onCustom);
    };
  }, []);

  const baselineRef = useRef(null);
  // Baseline beim ersten Render aus dem Initial-Form setzen, damit das
  // Dirty-Tracking auch ohne Backend-Response funktioniert.
  if (baselineRef.current === null) {
    baselineRef.current = JSON.stringify(form);
  }
  // Wenn echte Backend-Daten eintreffen, Baseline auf den persistierten Stand
  // setzen (sonst würden die geladenen Werte fälschlich als „dirty" gelten).
  useEffect(() => {
    if (data.data) {
      baselineRef.current = JSON.stringify({
        ...data.data,
        options: { ...form.options, ...(data.data.options || {}), return_shipping_enabled: true },
        credit_options: { ...form.credit_options, ...(data.data.credit_options || {}), refund_enabled: true },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.data?.id]);
  const hasChanges = JSON.stringify(form) !== baselineRef.current;

  return (
    <SettingsPageShell
      eyebrow="Einstellungen · Kundenportal"
      title="Kundenoptionen"
      description="Welche Entscheidungen kann der Kunde bei einer Retoure treffen — Umtausch, Guthaben oder Behalten?"
      onSave={() => save.mutate()}
      isSaving={save.isPending}
      hasChanges={hasChanges}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 640px)',
          gap: 22,
          alignItems: 'flex-start',
        }}
      >
        {/* LEFT — Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, minWidth: 0 }}>

      {/* Artikelentscheidungen */}
      <SettingsSection
        compact
        title="Artikelentscheidungen"
        description="Welche Optionen bietet sich dem Kunden pro Artikel an?"
        action={
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 11,
              fontWeight: 500,
              color: T.textMuted,
            }}
          >
            <span
              style={{
                width: 5,
                height: 5,
                borderRadius: '50%',
                background: T.accent,
              }}
            />
            {artikelAktiv} aktiv
          </span>
        }
      >
        <SettingsIsland padding={18}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Umtausch — Parent Toggle */}
            <ToggleRow
              label="Umtausch"
              description="Der Kunde wählt einen anderen Artikel statt einer Erstattung"
              checked={umtauschEnabled}
              onChange={toggleUmtauschParent}
            />

            {umtauschEnabled && (
              <div
                style={{
                  marginLeft: 12,
                  paddingLeft: 14,
                  borderLeft: `1px solid ${T.lineFaint}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                {/* Sub: andere Variante */}
                <ToggleRow
                  label="In andere Variante"
                  description="Größe, Farbe oder Modell desselben Produkts"
                  checked={!!form.options?.exchange_enabled}
                  onChange={(val) => setOpt('exchange_enabled', val)}
                />

                {form.options?.exchange_enabled && (
                  <div
                    style={{
                      marginLeft: 12,
                      paddingLeft: 14,
                      borderLeft: `1px solid ${T.lineFaint}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <RadioOption
                      label="Nur verfügbare Varianten anzeigen"
                      description="Varianten ohne Lagerbestand werden ausgeblendet"
                      checked={!!form.options?.exchange_variant_filter_in_stock}
                      onChange={() => setOpt('exchange_variant_filter_in_stock', !form.options?.exchange_variant_filter_in_stock)}
                    />
                    <RadioOption
                      label="Nur Varianten mit eigenem Bild anzeigen"
                      description="Varianten ohne eigenes Produktbild werden ausgeblendet"
                      checked={!!form.options?.exchange_variant_filter_with_image}
                      onChange={() => setOpt('exchange_variant_filter_with_image', !form.options?.exchange_variant_filter_with_image)}
                    />
                  </div>
                )}

                <div style={{ height: 1, background: T.lineFaint }} />

                {/* Sub: anderes Produkt */}
                <ToggleRow
                  label={
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                      In anderes Produkt
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          height: 16,
                          padding: '0 6px',
                          fontSize: 9.5,
                          fontWeight: 600,
                          lineHeight: 1,
                          color: '#4338CA',
                          background: '#EEF2FF',
                          border: '1px solid rgba(99,102,241,0.22)',
                          borderRadius: 4,
                          letterSpacing: '0.05em',
                          textTransform: 'uppercase',
                          position: 'relative',
                          top: -0.5,
                        }}
                      >
                        Neu
                      </span>
                    </span>
                  }
                  description="Der Kunde wählt im Shop ein komplett anderes Produkt"
                  checked={!!form.options?.exchange_different_product_enabled}
                  onChange={(val) => setOpt('exchange_different_product_enabled', val)}
                />

                {form.options?.exchange_different_product_enabled && (
                  <ExchangeFlowInfoPanel />
                )}
              </div>
            )}

            <div style={{ height: 1, background: T.lineFaint }} />

            {/* Teilrückerstattung — nur Voreinstellung, Konfiguration läuft unter Zurücksenden */}
            <ToggleRow
              label="Teilrückerstattung"
              description={'„Behalten mit Rabatt" ist die vorausgewählte Option im Portal'}
              checked={!!form.options?.partial_refund_enabled}
              onChange={(val) => setOpt('partial_refund_enabled', val)}
            />

            {form.options?.partial_refund_enabled && (
              <PartialRefundPercentPanel
                value={form.options?.partial_refund_percent ?? 25}
                onChange={(val) => setOpt('partial_refund_percent', val)}
                exceptions={form.options?.partial_refund_exceptions || []}
                onExceptionsChange={(next) => setOpt('partial_refund_exceptions', next)}
                products={shopifyProductsQuery.data || []}
                productsLoading={shopifyProductsQuery.isLoading}
              />
            )}

            <div style={{ height: 1, background: T.lineFaint }} />

            {/* Zurücksenden — Pflicht */}
            <ToggleRow
              label={
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  Zurücksenden &amp; erstatten
                  <LockPill>Pflicht</LockPill>
                </span>
              }
              description="Der Kunde sendet die Ware zurück und erhält den Betrag"
              checked={true}
              onChange={() => {}}
              locked
            />

            <VersandCallout />
            <PartialRefundCallout />
          </div>
        </SettingsIsland>
      </SettingsSection>

      {/* Erstattungsformen */}
      <SettingsSection
        compact
        title="Erstattungsformen"
        description="Wie bekommt der Kunde sein Geld — oder Guthaben — zurück?"
        action={
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 11,
              fontWeight: 500,
              color: T.textMuted,
            }}
          >
            <span
              style={{
                width: 5,
                height: 5,
                borderRadius: '50%',
                background: T.accent,
              }}
            />
            {guthabenAktiv} aktiv
          </span>
        }
      >
        <SettingsIsland padding={18}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <ToggleRow
              label={
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  Shop Pay Guthaben hinzufügen
                  <LogoChip src="/logos/shopify.png" alt="Shop Pay" size={16} title="Shop Pay von Shopify" />
                </span>
              }
              description="Der Betrag wird direkt dem Shop-Pay-Account des Kunden gutgeschrieben — einlösbar bei der nächsten Bestellung"
              checked={!!form.credit_options?.shop_now_enabled}
              onChange={(val) => setCred('shop_now_enabled', val)}
            />

            {form.credit_options?.shop_now_enabled && (
              <div
                style={{
                  marginLeft: 12,
                  paddingLeft: 14,
                  borderLeft: `1px solid ${T.lineFaint}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <Slider
                  label="Bonus-Aufschlag"
                  value={form.credit_options?.shop_bonus_percent || 0}
                  onChange={(val) => setCred('shop_bonus_percent', val)}
                  min={0}
                  max={25}
                  prefix="+"
                  example={`100 € + ${form.credit_options?.shop_bonus_percent || 0} % Bonus = ${100 + (form.credit_options?.shop_bonus_percent || 0)} € zum Einkaufen`}
                />
                <div
                  style={{
                    fontSize: 10.5,
                    fontWeight: 600,
                    color: T.textFaint,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                  }}
                >
                  Shop-Filter
                </div>
                <RadioOption
                  label="Nur Produkte mit Lagerbestand anzeigen"
                  description="Produkte ohne verfügbare Varianten werden ausgeblendet"
                  checked={!!form.credit_options?.shop_filter_in_stock}
                  onChange={() => setCred('shop_filter_in_stock', !form.credit_options?.shop_filter_in_stock)}
                />
              </div>
            )}

            <div style={{ height: 1, background: T.lineFaint }} />

            <ToggleRow
              label={
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  Gutscheincode per E-Mail
                  <LogoChip src="/logos/shopify.png" alt="Shopify" size={16} title="Einlösbar im Shopify-Checkout" />
                </span>
              }
              description="Einlösbar bei der nächsten Bestellung im Shopify-Checkout"
              checked={!!form.credit_options?.voucher_code_enabled}
              onChange={(val) => setCred('voucher_code_enabled', val)}
            />

            {form.credit_options?.voucher_code_enabled && (
              <div
                style={{
                  marginLeft: 12,
                  paddingLeft: 14,
                  borderLeft: `1px solid ${T.lineFaint}`,
                }}
              >
                <Slider
                  label="Bonus-Aufschlag"
                  value={form.credit_options?.voucher_bonus_percent || 0}
                  onChange={(val) => setCred('voucher_bonus_percent', val)}
                  min={0}
                  max={25}
                  prefix="+"
                  example={`100 € + ${form.credit_options?.voucher_bonus_percent || 0} % Bonus = ${100 + (form.credit_options?.voucher_bonus_percent || 0)} € Gutschein`}
                />
              </div>
            )}

            <div style={{ height: 1, background: T.lineFaint }} />

            <ToggleRow
              label={
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  Geld zurück auf Zahlungsmittel
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <PaymentLogo brand="paypal"     size={16} />
                    <PaymentLogo brand="mastercard" size={16} />
                    <PaymentLogo brand="visa"       size={16} />
                    <PaymentLogo brand="amex"       size={16} />
                    <PaymentLogo brand="klarna"     size={16} />
                  </span>
                  <LockPill>gesetzlich verpflichtend</LockPill>
                </span>
              }
              description="Standard-Erstattung auf die Original-Zahlungsmethode (PayPal, Mastercard, Visa, Amex, Klarna) — kann laut Widerrufsrecht nicht deaktiviert werden"
              checked={true}
              onChange={() => {}}
              locked
            />
          </div>
        </SettingsIsland>
      </SettingsSection>
        </div>

        {/* RIGHT — Live Preview (sticky) */}
        <PreviewPane
          options={form.options}
          creditOptions={form.credit_options}
          branding={portalBranding}
          previewStep={previewStep}
          onPreviewStepChange={setPreviewStep}
          lastUpdatedAt={lastUpdatedAt}
        />
      </div>
    </SettingsPageShell>
  );
}

/* ============================================================
   PREVIEW PANE — sticky live portal preview with toolbar
   ============================================================ */

// Demo-Decisions für die Settings-Preview — müssen zu den Demo-Werten in
// PortalPreviewContent passen (Item 1 tauscht, Item 2 bleibt default).
function computePreviewStepNames(options) {
  const selectedItems = [1, 2];
  const anyExchangeOn =
    !!options?.exchange_enabled || !!options?.exchange_different_product_enabled;
  const decisions = {};
  if (anyExchangeOn) {
    decisions[1] = options?.exchange_enabled ? 'exchange_variant' : 'exchange_shop';
  }
  const keys = computeActiveSteps({
    selectedItems,
    decisions,
    partialEnabled: !!options?.partial_refund_enabled,
  });
  return keys.map((k) => STEP_LABELS[k] || k);
}

function PreviewPane({
  options,
  creditOptions,
  branding = {},
  previewStep,
  onPreviewStepChange,
  lastUpdatedAt,
}) {
  const [device, setDevice] = useState('desktop');
  const [pulseActive, setPulseActive] = useState(false);

  // Step-Namen dynamisch aus aktuellen Options ableiten
  const stepNames = React.useMemo(() => computePreviewStepNames(options), [options]);

  // Wenn sich die Step-Liste verkürzt (z. B. User hat Umtausch deaktiviert),
  // den aktuellen Step auf den letzten gültigen Index zurückziehen.
  useEffect(() => {
    if (previewStep > stepNames.length) {
      onPreviewStepChange(stepNames.length);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepNames.length]);

  // Pulse indicator: briefly glow when updates arrive, then fade
  useEffect(() => {
    if (!lastUpdatedAt) return;
    setPulseActive(true);
    const id = setTimeout(() => setPulseActive(false), 1400);
    return () => clearTimeout(id);
  }, [lastUpdatedAt]);

  const goPrev = () => onPreviewStepChange(Math.max(1, previewStep - 1));
  const goNext = () => onPreviewStepChange(Math.min(stepNames.length, previewStep + 1));

  return (
    <div
      style={{
        position: 'sticky',
        top: 20,
        alignSelf: 'flex-start',
        height: 'calc(100vh - 140px)',
        minHeight: 720,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      {/* Compact unified toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          height: 38,
          padding: '0 10px',
          background: '#FFFFFF',
          border: '1px solid rgba(226,232,240,0.8)',
          borderRadius: 10,
          flexShrink: 0,
        }}
      >
        {/* Left: Live pulse */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            fontSize: 11,
            fontWeight: 500,
            color: '#64748B',
          }}
        >
          <span
            style={{
              position: 'relative',
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: pulseActive ? '#10B981' : '#A7F3D0',
              boxShadow: pulseActive
                ? '0 0 0 3px rgba(16,185,129,0.15)'
                : '0 0 0 0 rgba(16,185,129,0)',
              transition: 'background 150ms ease, box-shadow 300ms ease',
            }}
          />
          Live
        </div>

        {/* Center: Step navigator — prev/next with name */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            flex: 1,
            justifyContent: 'center',
            minWidth: 0,
          }}
        >
          <button
            type="button"
            onClick={goPrev}
            disabled={previewStep === 1}
            title="Vorheriger Schritt"
            style={{
              width: 22,
              height: 22,
              border: 'none',
              borderRadius: 5,
              cursor: previewStep === 1 ? 'default' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'transparent',
              color: previewStep === 1 ? '#CBD5E1' : '#64748B',
              transition: 'background 100ms ease',
            }}
            onMouseEnter={(e) => {
              if (previewStep !== 1) e.currentTarget.style.background = '#F1F5F9';
            }}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <ChevronLeft size={13} strokeWidth={1.8} />
          </button>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'baseline',
              gap: 6,
              fontSize: 11.5,
              fontWeight: 500,
              color: '#334155',
              minWidth: 140,
              justifyContent: 'center',
            }}
          >
            <span
              style={{
                fontSize: 10.5,
                color: '#94A3B8',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {previewStep} / {stepNames.length}
            </span>
            <span style={{ color: '#E2E8F0' }}>·</span>
            <span
              style={{
                color: '#1E293B',
                fontWeight: 600,
                letterSpacing: '-0.005em',
              }}
            >
              {stepNames[previewStep - 1]}
            </span>
          </div>
          <button
            type="button"
            onClick={goNext}
            disabled={previewStep === stepNames.length}
            title="Nächster Schritt"
            style={{
              width: 22,
              height: 22,
              border: 'none',
              borderRadius: 5,
              cursor: previewStep === stepNames.length ? 'default' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'transparent',
              color: previewStep === stepNames.length ? '#CBD5E1' : '#64748B',
              transition: 'background 100ms ease',
              transform: 'rotate(180deg)',
            }}
            onMouseEnter={(e) => {
              if (previewStep !== stepNames.length) e.currentTarget.style.background = '#F1F5F9';
            }}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <ChevronLeft size={13} strokeWidth={1.8} />
          </button>
        </div>

        {/* Right: Device toggle + open-in-new-tab */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <div
            style={{
              display: 'inline-flex',
              padding: 2,
              background: '#F1F5F9',
              borderRadius: 6,
              gap: 1,
            }}
          >
            <button
              type="button"
              onClick={() => setDevice('desktop')}
              title="Desktop"
              style={{
                width: 22,
                height: 20,
                border: 'none',
                cursor: 'pointer',
                borderRadius: 4,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: device === 'desktop' ? '#FFFFFF' : 'transparent',
                boxShadow: device === 'desktop' ? '0 1px 2px rgba(15,23,42,0.05)' : 'none',
              }}
            >
              <Monitor size={11} color="#475569" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={() => setDevice('mobile')}
              title="Mobile"
              style={{
                width: 22,
                height: 20,
                border: 'none',
                cursor: 'pointer',
                borderRadius: 4,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: device === 'mobile' ? '#FFFFFF' : 'transparent',
                boxShadow: device === 'mobile' ? '0 1px 2px rgba(15,23,42,0.05)' : 'none',
              }}
            >
              <Smartphone size={11} color="#475569" strokeWidth={1.8} />
            </button>
          </div>
          <button
            type="button"
            title="Portal in neuem Tab öffnen"
            style={{
              width: 24,
              height: 22,
              border: 'none',
              background: 'transparent',
              borderRadius: 5,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#64748B',
              transition: 'background 100ms ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#F1F5F9')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <ExternalLink size={12} strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/* Portal frame — Mac browser chrome wie im Portal-Dashboard */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          background: '#F1F5F9',
          borderRadius: 12,
          padding: device === 'mobile' ? '28px 20px' : 12,
          overflow: 'auto',
          display: 'flex',
          justifyContent: 'center',
          alignItems: device === 'mobile' ? 'center' : 'flex-start',
        }}
      >
        {device === 'desktop' ? (
          <div
            style={{
              width: '100%',
              background: '#FFFFFF',
              borderRadius: 8,
              overflow: 'hidden',
              border: '1px solid #CBD5E1',
              boxShadow: '0 25px 50px -12px rgba(15,23,42,0.25)',
            }}
          >
            {/* Mac browser chrome — 1:1 wie im Portal-Dashboard */}
            <div
              style={{
                background: '#F1F5F9',
                borderBottom: '1px solid #E2E8F0',
                padding: '8px 12px',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <span style={{ display: 'inline-flex', gap: 6, flexShrink: 0 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#FF5F56' }} />
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#FFBD2E' }} />
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#27C93F' }} />
              </span>
              <div
                style={{
                  position: 'relative',
                  flex: 1,
                  marginLeft: 8,
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: 6,
                  height: 24,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 28px',
                  fontSize: 11,
                  color: '#475569',
                  fontWeight: 500,
                  overflow: 'hidden',
                }}
              >
                <Lock
                  size={12}
                  color="#10B981"
                  strokeWidth={2}
                  style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)' }}
                />
                <span
                  style={{
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '100%',
                    textAlign: 'center',
                  }}
                >
                  {(branding.shopDomain || 'ihre-domain.de') + '/' + (branding.portalPath || 'retourenportal')}
                </span>
              </div>
            </div>
            <div style={{ position: 'relative', height: 640 }}>
              <PortalPreviewContent
                key={`${device}-desk`}
                brandName={branding.brandName || 'Dein Shop'}
                primaryColor={branding.primaryColor || '#6366F1'}
                backgroundStyle={branding.backgroundStyle || 'weiss'}
                customBackground={branding.customBackground}
                logoPreview={branding.logoPreview}
                impressum={branding.impressum}
                datenschutz={branding.datenschutz}
                widerruf={branding.widerruf}
                isMobile={false}
                options={options}
                creditOptions={creditOptions}
                controlledStep={previewStep}
                demoMode
              />
            </div>
          </div>
        ) : (
          /* Mobile phone frame — 1:1 wie im Portal-Dashboard */
          <div
            style={{
              position: 'relative',
              width: 320,
              background: '#0F172A',
              borderRadius: 46,
              padding: 8,
              boxShadow: '0 25px 60px -15px rgba(15,23,42,0.55)',
            }}
          >
            <div
              style={{
                position: 'relative',
                background: '#FFFFFF',
                borderRadius: 38,
                overflow: 'hidden',
                height: 680,
              }}
            >
              {/* Status bar */}
              <div
                style={{
                  position: 'absolute',
                  top: 0, left: 0, right: 0,
                  height: 44,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '4px 28px 0',
                  zIndex: 30,
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', fontVariantNumeric: 'tabular-nums' }}>9:41</span>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Signal size={14} color="#0F172A" strokeWidth={2} />
                  <Wifi size={14} color="#0F172A" strokeWidth={2} />
                  <Battery size={20} color="#0F172A" strokeWidth={2} />
                </div>
              </div>

              {/* Dynamic Island */}
              <div
                style={{
                  position: 'absolute',
                  top: 10,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 104,
                  height: 28,
                  background: '#0F172A',
                  borderRadius: 999,
                  zIndex: 40,
                }}
              />

              {/* URL Bar */}
              <div
                style={{
                  position: 'absolute',
                  top: 44, left: 0, right: 0,
                  padding: '4px 12px 8px',
                  zIndex: 20,
                  background: 'rgba(248,250,252,0.9)',
                  backdropFilter: 'blur(10px)',
                  borderBottom: '1px solid #E2E8F0',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    background: '#FFFFFF',
                    borderRadius: 8,
                    padding: '0 30px',
                    height: 28,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      left: 10, top: '50%', transform: 'translateY(-50%)',
                      display: 'inline-flex', alignItems: 'center',
                    }}
                  >
                    {branding.logoPreview ? (
                      <img src={branding.logoPreview} alt="" style={{ width: 12, height: 12, objectFit: 'contain' }} />
                    ) : (
                      <Globe size={12} color="#94A3B8" strokeWidth={2} />
                    )}
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      color: '#64748B',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: '100%',
                      textAlign: 'center',
                    }}
                  >
                    {(branding.shopDomain || 'ihre-domain.de') + '/' + (branding.portalPath || 'retourenportal')}
                  </span>
                  <RotateCw
                    size={12}
                    color="#94A3B8"
                    strokeWidth={2}
                    style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)' }}
                  />
                </div>
              </div>

              {/* Portal Content */}
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: 88, overflow: 'hidden' }}>
                <PortalPreviewContent
                  key={`${device}-mob`}
                  brandName={branding.brandName || 'Dein Shop'}
                  primaryColor={branding.primaryColor || '#6366F1'}
                  backgroundStyle={branding.backgroundStyle || 'weiss'}
                  customBackground={branding.customBackground}
                  logoPreview={branding.logoPreview}
                  impressum={branding.impressum}
                  datenschutz={branding.datenschutz}
                  widerruf={branding.widerruf}
                  isMobile={true}
                  options={options}
                  creditOptions={creditOptions}
                  controlledStep={previewStep}
                  demoMode
                />
              </div>

              {/* Home Indicator */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 6,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 108,
                  height: 4,
                  background: '#0F172A',
                  borderRadius: 999,
                  zIndex: 30,
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}