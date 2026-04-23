import React, { useEffect, useRef, useState } from 'react';
import {
  Monitor,
  Smartphone,
  ArrowLeftRight,
  Coins,
  RefreshCw,
  Store,
  Ticket,
  Wallet,
  ChevronLeft,
  Globe,
  ExternalLink,
  Check,
} from 'lucide-react';

/* ============================================================
   DEMO CUSTOMER
   ============================================================ */

const DEMO = {
  brand: 'Dein Shop',
  orderNumber: '1017',
  customer: 'Max Mustermann',
  item: {
    name: 'Basic T-Shirt Schwarz',
    variant: 'Größe M · Schwarz',
    price: 29.99,
    initial: 'B',
  },
};

const fmt = (n) => n.toLocaleString('de-DE', { minimumFractionDigits: 2 }) + ' €';

/* ============================================================
   KEY TO ANCHOR — maps a setting path to the DOM element to highlight
   ============================================================ */

const KEY_TO_ANCHOR = {
  'options.exchange_enabled': 'hl-exchange',
  'options.exchange_variant_filter_in_stock': 'hl-exchange',
  'options.exchange_variant_filter_with_image': 'hl-exchange',
  'options.keep_with_discount_enabled': 'hl-keep',
  'options.keep_discount_percent': 'hl-keep',
  'options.return_shipping_enabled': 'hl-return',
  'credit_options.shop_now_enabled': 'hl-shop',
  'credit_options.shop_bonus_percent': 'hl-shop',
  'credit_options.shop_filter_in_stock': 'hl-shop',
  'credit_options.voucher_code_enabled': 'hl-voucher',
  'credit_options.voucher_bonus_percent': 'hl-voucher',
  'credit_options.refund_enabled': 'hl-refund',
};

export { KEY_TO_ANCHOR };

/* ============================================================
   MAIN
   ============================================================ */

export default function KundenoptionenPreview({
  options,
  creditOptions,
  primaryColor = '#6366F1',
  highlightKey,
  onHighlightConsumed,
  lastUpdatedAt,
}) {
  const [device, setDevice] = useState('desktop');
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState('');
  const scrollRef = useRef(null);

  // "aktualisiert vor X s"
  useEffect(() => {
    if (!lastUpdatedAt) return;
    const tick = () => {
      const diff = Math.max(0, Date.now() - lastUpdatedAt);
      const s = Math.floor(diff / 1000);
      if (s < 2) setLastUpdatedLabel('gerade aktualisiert');
      else if (s < 60) setLastUpdatedLabel(`aktualisiert vor ${s} s`);
      else setLastUpdatedLabel(`aktualisiert vor ${Math.floor(s / 60)} min`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [lastUpdatedAt]);

  // Highlight on changes
  useEffect(() => {
    if (!highlightKey) return;
    const anchor = KEY_TO_ANCHOR[highlightKey];
    if (!anchor || !scrollRef.current) return;

    const el = scrollRef.current.querySelector(`[data-hl="${anchor}"]`);
    if (!el) return;

    // Scroll element into center of preview
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Apply pulse via data attribute (CSS keyframes below)
    el.setAttribute('data-hl-active', 'true');
    const timer = setTimeout(() => {
      el.removeAttribute('data-hl-active');
      onHighlightConsumed?.();
    }, 2200);

    return () => clearTimeout(timer);
  }, [highlightKey, onHighlightConsumed]);

  const isMobile = device === 'mobile';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 560,
      }}
    >
      {/* Keyframes for highlight pulse */}
      <style>{`
        @keyframes kop-pulse {
          0%   { box-shadow: 0 0 0 0 rgba(99,102,241,0.0), 0 0 0 1px rgba(99,102,241,0.0); }
          20%  { box-shadow: 0 0 0 6px rgba(99,102,241,0.15), 0 0 0 1.5px rgba(99,102,241,0.8); }
          70%  { box-shadow: 0 0 0 6px rgba(99,102,241,0.08), 0 0 0 1.5px rgba(99,102,241,0.55); }
          100% { box-shadow: 0 0 0 0 rgba(99,102,241,0.0), 0 0 0 1px rgba(99,102,241,0.0); }
        }
        [data-hl-active="true"] {
          animation: kop-pulse 2.2s ease-out;
          border-color: rgba(99,102,241,0.55) !important;
        }
      `}</style>

      {/* Preview toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          padding: '8px 10px',
          background: '#FFFFFF',
          border: '1px solid rgba(226,232,240,0.8)',
          borderRadius: 10,
          marginBottom: 10,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 11,
            fontWeight: 500,
            color: '#64748B',
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: '#10B981',
            }}
          />
          Live-Vorschau
          {lastUpdatedLabel && (
            <span style={{ color: '#CBD5E1', marginLeft: 6, fontWeight: 400 }}>
              · {lastUpdatedLabel}
            </span>
          )}
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          {/* Device toggle */}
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
                width: 24,
                height: 22,
                border: 'none',
                cursor: 'pointer',
                borderRadius: 5,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: device === 'desktop' ? '#FFFFFF' : 'transparent',
                boxShadow: device === 'desktop' ? '0 1px 2px rgba(15,23,42,0.05)' : 'none',
              }}
            >
              <Monitor size={12} color="#475569" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={() => setDevice('mobile')}
              title="Mobile"
              style={{
                width: 24,
                height: 22,
                border: 'none',
                cursor: 'pointer',
                borderRadius: 5,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: device === 'mobile' ? '#FFFFFF' : 'transparent',
                boxShadow: device === 'mobile' ? '0 1px 2px rgba(15,23,42,0.05)' : 'none',
              }}
            >
              <Smartphone size={12} color="#475569" strokeWidth={1.8} />
            </button>
          </div>

          <button
            type="button"
            title="Portal in neuem Tab öffnen"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              height: 24,
              padding: '0 8px',
              fontSize: 11,
              fontWeight: 500,
              color: '#64748B',
              background: 'transparent',
              border: '1px solid #E2E8F0',
              borderRadius: 6,
              cursor: 'pointer',
            }}
          >
            <ExternalLink size={11} strokeWidth={1.8} />
            Als Kunde öffnen
          </button>
        </div>
      </div>

      {/* Portal frame */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
          background: '#F8FAFC',
          border: '1px solid #F1F5F9',
          borderRadius: 12,
          padding: isMobile ? '18px 12px' : '20px',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <div
          ref={scrollRef}
          style={{
            width: isMobile ? 320 : 480,
            maxWidth: '100%',
            height: '100%',
            maxHeight: '100%',
            background: '#FFFFFF',
            border: '1px solid rgba(226,232,240,0.8)',
            borderRadius: 14,
            boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 10px 24px rgba(15,23,42,0.06)',
            overflowY: 'auto',
            overflowX: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <PortalHeader primaryColor={primaryColor} isMobile={isMobile} />

          <div
            style={{
              padding: isMobile ? '16px 16px 20px' : '20px 22px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <StepBreadcrumb currentStep={4} />

            <div>
              <div
                style={{
                  fontSize: isMobile ? 16 : 18,
                  fontWeight: 600,
                  color: '#0F172A',
                  letterSpacing: '-0.01em',
                  lineHeight: 1.2,
                }}
              >
                Was möchtest du mit dem Artikel tun?
              </div>
              <div
                style={{
                  fontSize: 12.5,
                  color: '#64748B',
                  marginTop: 3,
                  lineHeight: 1.55,
                }}
              >
                Wähle eine Option für deine Rückgabe.
              </div>
            </div>

            <ItemRow />

            <ArticleDecisions
              options={options}
              primaryColor={primaryColor}
              price={DEMO.item.price}
            />

            <RefundDivider />

            <RefundMethods
              creditOptions={creditOptions}
              primaryColor={primaryColor}
              price={DEMO.item.price}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   PORTAL HEADER
   ============================================================ */

function PortalHeader({ primaryColor, isMobile }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: isMobile ? '12px 16px' : '14px 22px',
        borderBottom: '1px solid #F1F5F9',
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <div
          style={{
            width: 22,
            height: 22,
            borderRadius: 6,
            background: primaryColor,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            fontSize: 11,
            fontWeight: 700,
          }}
        >
          D
        </div>
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: '#0F172A',
            letterSpacing: '-0.005em',
          }}
        >
          {DEMO.brand}
        </span>
      </div>
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          fontSize: 11,
          color: '#94A3B8',
        }}
      >
        <Globe size={11} strokeWidth={1.8} />
        DE
      </div>
    </div>
  );
}

/* ============================================================
   STEP BREADCRUMB — dimmed, shows where we are
   ============================================================ */

function StepBreadcrumb({ currentStep = 4 }) {
  const steps = ['Login', 'Artikel', 'Grund', 'Entscheidung', 'Zusammenfassung'];
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        fontSize: 10.5,
        fontWeight: 500,
        color: '#CBD5E1',
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
      }}
    >
      {steps.map((s, i) => {
        const active = i + 1 === currentStep;
        return (
          <React.Fragment key={s}>
            <span
              style={{
                color: active ? '#6366F1' : i + 1 < currentStep ? '#94A3B8' : '#CBD5E1',
                fontWeight: active ? 600 : 500,
              }}
            >
              {s}
            </span>
            {i < steps.length - 1 && <span style={{ color: '#E2E8F0' }}>·</span>}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/* ============================================================
   ITEM ROW — the demo article card
   ============================================================ */

function ItemRow() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: 12,
        background: '#FAFBFC',
        border: '1px solid #F1F5F9',
        borderRadius: 10,
      }}
    >
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: 8,
          background: '#0F172A',
          color: '#FFFFFF',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 14,
          fontWeight: 600,
          flexShrink: 0,
        }}
      >
        {DEMO.item.initial}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: '#0F172A',
            letterSpacing: '-0.005em',
          }}
        >
          {DEMO.item.name}
        </div>
        <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 1 }}>
          {DEMO.item.variant}
        </div>
      </div>
      <div
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: '#0F172A',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {fmt(DEMO.item.price)}
      </div>
    </div>
  );
}

/* ============================================================
   DECISION TILE — one option
   ============================================================ */

function DecisionTile({ hl, icon: Icon, title, hint, primaryColor, muted = false }) {
  return (
    <div
      data-hl={hl}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 14px',
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: 10,
        transition: 'all 180ms ease',
        opacity: muted ? 0.55 : 1,
      }}
    >
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          background: '#F8FAFC',
          border: '1px solid #F1F5F9',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon size={15} color="#64748B" strokeWidth={1.8} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: '#0F172A',
            letterSpacing: '-0.005em',
            lineHeight: 1.35,
          }}
        >
          {title}
        </div>
        {hint && (
          <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 1, lineHeight: 1.5 }}>
            {hint}
          </div>
        )}
      </div>
      <div
        style={{
          width: 18,
          height: 18,
          borderRadius: '50%',
          border: '1.5px solid #CBD5E1',
          flexShrink: 0,
        }}
      />
    </div>
  );
}

/* ============================================================
   ARTICLE DECISIONS — "Was möchtest du tun?"
   ============================================================ */

function ArticleDecisions({ options, primaryColor, price }) {
  const keepPct = options?.keep_discount_percent || 20;
  const keepAmount = (price * keepPct) / 100;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {options?.exchange_enabled && (
        <DecisionTile
          hl="hl-exchange"
          icon={ArrowLeftRight}
          title="Umtauschen"
          hint="Andere Größe, Farbe oder Variante"
          primaryColor={primaryColor}
        />
      )}

      {options?.keep_with_discount_enabled && (
        <DecisionTile
          hl="hl-keep"
          icon={Coins}
          title={`Artikel behalten, ${keepPct} % Erstattung`}
          hint={`Du behältst den Artikel und bekommst ${fmt(keepAmount)} zurück`}
          primaryColor={primaryColor}
        />
      )}

      <DecisionTile
        hl="hl-return"
        icon={RefreshCw}
        title="Zurücksenden & Geld zurück"
        hint="Volle Erstattung nach Wareneingang"
        primaryColor={primaryColor}
      />
    </div>
  );
}

/* ============================================================
   REFUND DIVIDER
   ============================================================ */

function RefundDivider() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        marginTop: 4,
      }}
    >
      <div style={{ flex: 1, height: 1, background: '#F1F5F9' }} />
      <span
        style={{
          fontSize: 10.5,
          fontWeight: 600,
          color: '#94A3B8',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
        }}
      >
        Bei Geld zurück
      </span>
      <div style={{ flex: 1, height: 1, background: '#F1F5F9' }} />
    </div>
  );
}

/* ============================================================
   REFUND METHODS — "Wie soll die Erstattung erfolgen?"
   ============================================================ */

function RefundMethods({ creditOptions, primaryColor, price }) {
  const shopBonus = creditOptions?.shop_bonus_percent || 0;
  const voucherBonus = creditOptions?.voucher_bonus_percent || 0;
  const shopTotal = price + (price * shopBonus) / 100;
  const voucherTotal = price + (price * voucherBonus) / 100;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {creditOptions?.shop_now_enabled && (
        <DecisionTile
          hl="hl-shop"
          icon={Store}
          title={
            shopBonus > 0
              ? `Shop-Guthaben — ${fmt(shopTotal)} (+${shopBonus} % Bonus)`
              : 'Shop-Guthaben'
          }
          hint="Direkt im Shop einlösen"
          primaryColor={primaryColor}
        />
      )}

      {creditOptions?.voucher_code_enabled && (
        <DecisionTile
          hl="hl-voucher"
          icon={Ticket}
          title={
            voucherBonus > 0
              ? `Gutscheincode — ${fmt(voucherTotal)} (+${voucherBonus} % Bonus)`
              : 'Gutscheincode'
          }
          hint="Rabattcode per E-Mail"
          primaryColor={primaryColor}
        />
      )}

      <DecisionTile
        hl="hl-refund"
        icon={Wallet}
        title={`Geld zurück — ${fmt(price)}`}
        hint="Auf das ursprüngliche Zahlungsmittel"
        primaryColor={primaryColor}
      />
    </div>
  );
}
