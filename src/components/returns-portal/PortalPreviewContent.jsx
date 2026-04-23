import React, { useState, useEffect, useRef } from 'react';
import {
  Check, Package, Info, CheckCircle, Download,
  ChevronLeft, ChevronDown, Globe,
  Ruler, Heart, Star, ArrowLeftRight, Wrench, MessageCircle,
  Coins, RefreshCw, Store, Ticket, Wallet, Shield,
  Truck, Eye, Mail, Camera,
} from 'lucide-react';

// TODO: sobald der reCAPTCHA-Site-Key für die produktive Domain freigeschaltet
// ist, das echte Widget (react-google-recaptcha) wieder einbinden. Bis dahin:
// FakeCaptcha-Platzhalter im exakten Look & Feel.

/* ============================================================
   MOCK DATA
   ============================================================ */

const ORDER_DATA = {
  orderNumber: '1017',
  date: '28.1.2026',
  total: '199,97 €',
};

// Mock-Produktbilder via picsum.photos — im echten Portal werden die
// image-URLs später aus Shopify / Order-Items übernommen.
const _demoImg = (seed) => `https://picsum.photos/seed/${seed}/80/80`;
const ORDER_ITEMS = [
  { id: 1, name: 'Basic T-Shirt Schwarz', variant: 'Größe M, Schwarz', price: '29,99 €', initial: 'B', image: _demoImg('tshirt-black'), eligible: true },
  { id: 2, name: 'Slim Fit Jeans Blue', variant: 'Größe 32/34, Blau', price: '79,99 €', initial: 'S', image: _demoImg('slimjeans-blue'), eligible: true },
  { id: 3, name: 'Sneaker Classic White', variant: 'Größe 42, Weiß', price: '89,99 €', initial: 'S', image: _demoImg('sneaker-white'), eligible: false, expiredAt: '11.02.2026' },
];

/* ============================================================
   TRANSLATIONS
   ============================================================ */

// Liest kunden-definierte Portal-Texte aus customerFields.*Texts heraus.
// Reihenfolge: ausgewählte Sprache → Deutsch → null (→ Aufrufer nimmt I18N-Default).
function pickCustomText(bucket, lang, key) {
  if (!bucket) return '';
  const langKey = (lang || 'de').toLowerCase();
  const val = bucket?.[langKey]?.[key];
  if (val && String(val).trim()) return val;
  const de = bucket?.de?.[key];
  if (de && String(de).trim()) return de;
  return '';
}

const I18N = {
  DE: {
    returnTitle: 'Retoure anmelden',
    returnSubtitle: 'Gib deine Bestelldaten ein, um zu starten.',
    email: 'E-Mail-Adresse',
    orderNumber: 'Bestellnummer',
    next: 'Weiter',
    back: 'Zurück',
    submit: 'Absenden',
    selectItems: 'Welche Artikel möchtest du zurücksenden?',
    order: 'Bestellung',
    reasonTitle: 'Warum möchtest du retournieren?',
    reasonSubtitle: 'Wähle den passenden Grund je Artikel.',
    summaryTitle: 'Deine Retoure auf einen Blick',
    summarySubtitle: 'Prüfe alles, bevor du absendest.',
    refundAmount: 'Erstattungsbetrag',
    infoLabel: 'Nach dem Absenden erhältst du ein Retourenlabel per E-Mail.',
    successTitle: 'Retoure eingereicht',
    successSubtitle: 'Du erhältst dein Retourenlabel und alle Infos per E-Mail.',
    nextSteps: 'So geht es weiter',
    step1: 'Retourenlabel herunterladen',
    step2: 'Paket sicher verpacken',
    step3: 'Bei der Post oder DHL abgeben',
    step4: 'Erstattung nach Wareneingang',
    downloadLabel: 'Retourenlabel herunterladen',
    newReturn: 'Neue Retoure anmelden',
    expired: 'Frist abgelaufen am',
    stepOf: 'von',
    step: 'Schritt',
    otherPlaceholder: 'Bitte beschreibe kurz den Grund …',
    reasons: {
      wrong_size: 'Passt nicht',
      dont_like: 'Gefällt nicht',
      quality: 'Qualitätsproblem',
      wrong_item: 'Falscher Artikel',
      defective: 'Defekt',
      other: 'Anderer Grund',
    },
  },
  EN: {
    returnTitle: 'Start a return',
    returnSubtitle: 'Enter your order details to get started.',
    email: 'Email address',
    orderNumber: 'Order number',
    next: 'Continue',
    back: 'Back',
    submit: 'Submit',
    selectItems: 'Which items would you like to return?',
    order: 'Order',
    reasonTitle: 'Why are you returning?',
    reasonSubtitle: 'Select a reason for each item.',
    summaryTitle: 'Your return at a glance',
    summarySubtitle: 'Review everything before submitting.',
    refundAmount: 'Refund amount',
    infoLabel: 'After submitting, you will receive a return label via email.',
    successTitle: 'Return submitted',
    successSubtitle: 'You will receive your return label and all details via email.',
    nextSteps: 'Next steps',
    step1: 'Download return label',
    step2: 'Pack the item securely',
    step3: 'Drop off at the post office',
    step4: 'Refund after inspection',
    downloadLabel: 'Download return label',
    newReturn: 'Start a new return',
    expired: 'Return period expired on',
    stepOf: 'of',
    step: 'Step',
    otherPlaceholder: 'Please briefly describe the reason …',
    reasons: {
      wrong_size: "Doesn't fit",
      dont_like: "Don't like it",
      quality: 'Quality issue',
      wrong_item: 'Wrong item',
      defective: 'Defective',
      other: 'Other reason',
    },
  },
  FR: {
    returnTitle: 'Demander un retour',
    returnSubtitle: 'Entrez vos données de commande pour commencer.',
    email: 'Adresse e-mail',
    orderNumber: 'Numéro de commande',
    next: 'Continuer',
    back: 'Retour',
    submit: 'Envoyer',
    selectItems: 'Quels articles souhaitez-vous retourner ?',
    order: 'Commande',
    reasonTitle: 'Pourquoi retournez-vous ?',
    reasonSubtitle: 'Sélectionnez une raison pour chaque article.',
    summaryTitle: "Votre retour en un coup d'œil",
    summarySubtitle: 'Vérifiez tout avant de soumettre.',
    refundAmount: 'Montant du remboursement',
    infoLabel: "Après l'envoi, vous recevrez une étiquette de retour par e-mail.",
    successTitle: 'Retour soumis',
    successSubtitle: "Vous recevrez votre étiquette de retour et toutes les informations par e-mail.",
    nextSteps: 'Prochaines étapes',
    step1: "Télécharger l'étiquette de retour",
    step2: "Emballer l'article en toute sécurité",
    step3: 'Déposer au bureau de poste',
    step4: 'Remboursement après réception',
    downloadLabel: "Télécharger l'étiquette",
    newReturn: 'Nouveau retour',
    expired: 'Délai expiré le',
    stepOf: 'de',
    step: 'Étape',
    otherPlaceholder: 'Veuillez décrire brièvement la raison …',
    reasons: {
      wrong_size: 'Ne convient pas',
      dont_like: 'Ne me plaît pas',
      quality: 'Problème de qualité',
      wrong_item: 'Mauvais article',
      defective: 'Défectueux',
      other: 'Autre raison',
    },
  },
  ES: {
    returnTitle: 'Solicitar devolución',
    returnSubtitle: 'Ingresa los datos de tu pedido para comenzar.',
    email: 'Correo electrónico',
    orderNumber: 'Número de pedido',
    next: 'Continuar',
    back: 'Atrás',
    submit: 'Enviar',
    selectItems: '¿Qué artículos deseas devolver?',
    order: 'Pedido',
    reasonTitle: '¿Por qué deseas devolver?',
    reasonSubtitle: 'Selecciona un motivo para cada artículo.',
    summaryTitle: 'Tu devolución de un vistazo',
    summarySubtitle: 'Revisa todo antes de enviar.',
    refundAmount: 'Monto del reembolso',
    infoLabel: 'Después de enviar, recibirás una etiqueta de devolución por correo.',
    successTitle: 'Devolución enviada',
    successSubtitle: 'Recibirás tu etiqueta de devolución y toda la información por correo.',
    nextSteps: 'Próximos pasos',
    step1: 'Descargar etiqueta de devolución',
    step2: 'Empacar el artículo de forma segura',
    step3: 'Entregar en la oficina de correos',
    step4: 'Reembolso tras recepción',
    downloadLabel: 'Descargar etiqueta',
    newReturn: 'Nueva devolución',
    expired: 'Plazo expirado el',
    stepOf: 'de',
    step: 'Paso',
    otherPlaceholder: 'Describe brevemente el motivo …',
    reasons: {
      wrong_size: 'No queda bien',
      dont_like: 'No me gusta',
      quality: 'Problema de calidad',
      wrong_item: 'Artículo incorrecto',
      defective: 'Defectuoso',
      other: 'Otro motivo',
    },
  },
};

function useTranslation(lang) {
  return I18N[lang] || I18N.DE;
}

const RETURN_REASONS = [
  { id: 'wrong_size', icon: Ruler },
  { id: 'dont_like',  icon: Heart },
  { id: 'quality',    icon: Star },
  { id: 'wrong_item', icon: ArrowLeftRight },
  { id: 'defective',  icon: Wrench },
  { id: 'other',      icon: MessageCircle, hasInput: true },
];

/* ============================================================
   DESIGN TOKENS — size-based, derived from isMobile
   ============================================================ */

function getTokens(isMobile) {
  return isMobile
    ? {
        h1: 15, h2: 13, body: 11, label: 10.5, caption: 9.5,
        pad: 14, padCard: 12, gap: 8, radius: 10,
        inputH: 32, btnH: 30, iconSm: 14, iconMd: 16,
        avatarSize: 36, progressH: 3,
      }
    : {
        h1: 18, h2: 14, body: 12.5, label: 11, caption: 10,
        pad: 18, padCard: 14, gap: 10, radius: 12,
        inputH: 38, btnH: 34, iconSm: 15, iconMd: 18,
        avatarSize: 42, progressH: 3,
      };
}

const C = {
  text: '#1A1F36',
  textMuted: '#6B7280',
  textFaint: '#94A3B8',
  line: '#E5E7EB',
  lineFaint: '#F1F5F9',
  bg: '#F8FAFC',
  surface: '#FFFFFF',
  infoBg: '#EFF6FF',
  infoText: '#1E40AF',
  infoBorder: '#DBEAFE',
  successBg: '#ECFDF5',
  successText: '#047857',
};

/* ============================================================
   PRIMITIVES
   ============================================================ */

// FakeCaptcha — Platzhalter im Look & Feel von reCAPTCHA v2.
// Wird genutzt bis der echte Site-Key für die Live-Domain freigeschaltet ist.
function FakeCaptcha({ checked, onToggle, isMobile, t }) {
  const [loading, setLoading] = useState(false);
  const compact = !!isMobile;
  // Breite/Höhe entspricht reCAPTCHA v2 (normal: 304×78, compact: 164×144).
  const width = compact ? 164 : 304;
  const height = compact ? 144 : 78;

  const handleClick = () => {
    if (checked || loading) return;
    setLoading(true);
    // kurze Verzögerung für realistisches Verhalten
    setTimeout(() => {
      setLoading(false);
      onToggle?.(true);
    }, 450);
  };

  return (
    <div
      style={{
        width,
        height,
        display: 'flex',
        flexDirection: compact ? 'column' : 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: '#F9F9F9',
        border: '1px solid #D3D3D3',
        borderRadius: 4,
        padding: compact ? '8px' : '0 12px',
        fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
        boxShadow: '0 2px 2px 0 rgba(0,0,0,0.04)',
        userSelect: 'none',
      }}
    >
      <div
        onClick={handleClick}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          cursor: checked || loading ? 'default' : 'pointer',
          flex: compact ? 'none' : 1,
        }}
      >
        {/* Checkbox */}
        <div
          style={{
            width: 24,
            height: 24,
            borderRadius: 2,
            background: '#FFFFFF',
            border: '2px solid #C1C1C1',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {loading && (
            <span
              style={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                border: '3px solid #E5E7EB',
                borderTopColor: '#4A90E2',
                animation: 'fakeCaptchaSpin 0.7s linear infinite',
              }}
            />
          )}
          {checked && !loading && (
            <Check size={18} color="#29A745" strokeWidth={3} />
          )}
        </div>
        <span style={{ fontSize: 14, color: '#000000' }}>Ich bin kein Roboter</span>
      </div>

      {/* Logo-Block rechts (oder unten bei compact) */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          marginTop: compact ? 6 : 0,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 1,
          }}
        >
          {/* reCAPTCHA-Symbol nachgebaut */}
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              border: '3px solid #4A90E2',
              borderTopColor: 'transparent',
              transform: 'rotate(45deg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            <span
              style={{
                transform: 'rotate(-45deg)',
                fontSize: 16,
                fontWeight: 700,
                color: '#4A90E2',
                lineHeight: 1,
                fontFamily: 'Arial, sans-serif',
              }}
            >
              ↻
            </span>
          </div>
          <span style={{ fontSize: 10, fontWeight: 500, color: '#555', letterSpacing: '0.02em' }}>
            reCAPTCHA
          </span>
        </div>
        <span style={{ fontSize: 7.5, color: '#9B9B9B', letterSpacing: '-0.01em' }}>
          Datenschutz · Nutzungsbed.
        </span>
      </div>

      {/* Spinner-Keyframes nur hier injizieren */}
      <style>{`@keyframes fakeCaptchaSpin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function InputField({ label, type = 'text', placeholder, required, t }) {
  return (
    <div>
      <label style={{
        display: 'block', marginBottom: 4,
        fontSize: t.label, fontWeight: 500, color: C.textMuted,
      }}>
        {label}{required && ' *'}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        style={{
          width: '100%', height: t.inputH,
          padding: '0 10px',
          border: `1px solid ${C.line}`,
          borderRadius: t.radius - 2,
          background: C.surface,
          fontSize: t.body, color: C.text,
          outline: 'none',
          boxSizing: 'border-box',
          transition: 'border-color 0.15s',
        }}
        onFocus={(e) => (e.target.style.borderColor = '#94A3B8')}
        onBlur={(e) => (e.target.style.borderColor = C.line)}
      />
    </div>
  );
}

function PrimaryButton({ label, onClick, disabled, color, t, icon: Icon }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        width: '100%', height: t.btnH,
        border: 'none', borderRadius: t.radius - 2,
        background: disabled ? '#CBD5E1' : color,
        color: disabled ? '#94A3B8' : '#FFFFFF',
        fontSize: t.body, fontWeight: 600,
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'opacity 0.15s',
        opacity: disabled ? 0.7 : 1,
      }}
    >
      {Icon && <Icon size={t.iconSm} strokeWidth={2.2} />}
      {label}
    </button>
  );
}

function SecondaryButton({ label, onClick, t, icon: Icon }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        width: '100%', height: t.btnH,
        border: `1px solid ${C.line}`,
        borderRadius: t.radius - 2,
        background: C.surface,
        color: C.text,
        fontSize: t.body, fontWeight: 500,
        cursor: 'pointer',
        transition: 'background 0.15s',
      }}
      onMouseEnter={(e) => (e.target.style.background = C.bg)}
      onMouseLeave={(e) => (e.target.style.background = C.surface)}
    >
      {Icon && <Icon size={t.iconSm} strokeWidth={2} />}
      {label}
    </button>
  );
}

function ProductAvatar({ initial, image, t }) {
  const [errored, setErrored] = useState(false);
  const showImage = image && !errored;
  return (
    <div style={{
      width: t.avatarSize, height: t.avatarSize,
      borderRadius: t.radius - 2,
      background: showImage ? '#FFFFFF' : C.lineFaint,
      border: `1px solid ${C.line}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: t.body, fontWeight: 600, color: C.textFaint,
      flexShrink: 0,
      overflow: 'hidden',
    }}>
      {showImage ? (
        <img
          src={image}
          alt=""
          onError={() => setErrored(true)}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      ) : (
        initial
      )}
    </div>
  );
}

/* ============================================================
   HEADER + FOOTER + PROGRESS
   ============================================================ */

const LANGUAGES = [
  { code: 'DE', label: 'Deutsch' },
  { code: 'EN', label: 'English' },
  { code: 'FR', label: 'Français' },
  { code: 'ES', label: 'Español' },
  { code: 'IT', label: 'Italiano' },
  { code: 'NL', label: 'Nederlands' },
];

function FlagIcon({ code, size = 14 }) {
  const w = size;
  const h = Math.round(size * 0.72);
  const r = 2;
  const common = {
    width: w, height: h,
    style: {
      display: 'inline-block', flexShrink: 0, borderRadius: r,
      boxShadow: 'inset 0 0 0 1px rgba(15,23,42,0.08)',
    },
    viewBox: '0 0 30 20',
    preserveAspectRatio: 'none',
  };
  switch (code) {
    case 'DE':
      return (
        <svg {...common}>
          <rect width="30" height="20" fill="#000000" />
          <rect y="6.67" width="30" height="6.67" fill="#DD0000" />
          <rect y="13.33" width="30" height="6.67" fill="#FFCE00" />
        </svg>
      );
    case 'EN':
    case 'GB': {
      return (
        <svg {...common}>
          <rect width="30" height="20" fill="#012169" />
          <path d="M0,0 L30,20 M30,0 L0,20" stroke="#FFFFFF" strokeWidth="4" />
          <path d="M0,0 L30,20 M30,0 L0,20" stroke="#C8102E" strokeWidth="2" />
          <path d="M15,0 V20 M0,10 H30" stroke="#FFFFFF" strokeWidth="6" />
          <path d="M15,0 V20 M0,10 H30" stroke="#C8102E" strokeWidth="3.5" />
        </svg>
      );
    }
    case 'FR':
      return (
        <svg {...common}>
          <rect width="10" height="20" fill="#0055A4" />
          <rect x="10" width="10" height="20" fill="#FFFFFF" />
          <rect x="20" width="10" height="20" fill="#EF4135" />
        </svg>
      );
    case 'ES':
      return (
        <svg {...common}>
          <rect width="30" height="20" fill="#AA151B" />
          <rect y="5" width="30" height="10" fill="#F1BF00" />
        </svg>
      );
    case 'IT':
      return (
        <svg {...common}>
          <rect width="10" height="20" fill="#008C45" />
          <rect x="10" width="10" height="20" fill="#FFFFFF" />
          <rect x="20" width="10" height="20" fill="#CD212A" />
        </svg>
      );
    case 'NL':
      return (
        <svg {...common}>
          <rect width="30" height="20" fill="#AE1C28" />
          <rect y="6.67" width="30" height="6.67" fill="#FFFFFF" />
          <rect y="13.33" width="30" height="6.67" fill="#21468B" />
        </svg>
      );
    default:
      return null;
  }
}

function SupportHeroMark({ size = 13 }) {
  return (
    <img
      src="/logos/supporthero.jpeg"
      alt="Support Hero"
      width={size}
      height={size}
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        borderRadius: Math.max(3, Math.round(size * 0.22)),
        objectFit: 'cover',
        flexShrink: 0,
      }}
    />
  );
}

function LanguageSelector({ value, onChange, t }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  const current = LANGUAGES.find((l) => l.code === value) || LANGUAGES[0];

  React.useEffect(() => {
    const handler = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 4,
          height: 24, padding: '0 7px',
          border: `1px solid ${C.line}`,
          borderRadius: 6, background: C.surface,
          fontSize: t.caption, fontWeight: 500, color: C.textMuted,
          cursor: 'pointer',
          transition: 'border-color 0.12s',
        }}
      >
        <FlagIcon code={current.code} size={t.caption + 3} />
        {current.code}
        <ChevronDown size={9} strokeWidth={2} style={{
          transform: open ? 'rotate(180deg)' : 'none',
          transition: 'transform 0.15s',
        }} />
      </button>
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', right: 0, zIndex: 50,
          minWidth: 140, background: C.surface,
          border: `1px solid ${C.line}`, borderRadius: 8,
          boxShadow: '0 6px 20px rgba(15,23,42,0.10)',
          padding: 3, overflow: 'hidden',
        }}>
          {LANGUAGES.map((lang) => {
            const active = lang.code === value;
            return (
              <button
                type="button"
                key={lang.code}
                onClick={() => { onChange(lang.code); setOpen(false); }}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  width: '100%', padding: '6px 8px', gap: 8,
                  border: 'none', borderRadius: 5,
                  background: active ? C.lineFaint : 'transparent',
                  fontSize: t.body, fontWeight: active ? 600 : 400,
                  color: active ? C.text : C.textMuted,
                  cursor: 'pointer',
                  transition: 'background 0.1s',
                }}
                onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = C.bg; }}
                onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = 'transparent'; }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <FlagIcon code={lang.code} size={t.body + 3} />
                  {lang.label}
                </span>
                {active && <Check size={12} strokeWidth={2.5} color={C.text} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function PortalHeader({ brandName, onBack, showBack = true, t, language, onLanguageChange, logoPreview }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center',
      marginBottom: t.gap * 1.5,
      flexShrink: 0,
    }}>
      {/* Left — flex:1 so center stays centered */}
      <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-start' }}>
        {showBack ? (
          <button
            type="button"
            onClick={onBack}
            style={{
              width: 28, height: 28,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: 'none', background: 'transparent',
              borderRadius: 999, cursor: 'pointer',
              transition: 'background 0.12s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = C.lineFaint)}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <ChevronLeft size={t.iconMd} color={C.textMuted} strokeWidth={2} />
          </button>
        ) : (
          <div style={{ width: 28 }} />
        )}
      </div>

      {/* Center — logo or brand name, always centered */}
      {logoPreview ? (
        <img src={logoPreview} alt="Logo" style={{ height: t.avatarSize * 0.5, objectFit: 'contain' }} />
      ) : (
        <span style={{
          fontSize: t.body, fontWeight: 600, color: C.text,
          letterSpacing: '-0.01em', whiteSpace: 'nowrap',
        }}>
          {brandName}
        </span>
      )}

      {/* Right — flex:1 so center stays centered */}
      <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>
        <LanguageSelector value={language} onChange={onLanguageChange} t={t} />
      </div>
    </div>
  );
}

const FOOTER_LABELS = {
  DE: { impressum: 'Impressum', datenschutz: 'Datenschutz', widerruf: 'Widerruf' },
  EN: { impressum: 'Legal', datenschutz: 'Privacy', widerruf: 'Withdrawal' },
  FR: { impressum: 'Mentions légales', datenschutz: 'Confidentialité', widerruf: 'Rétractation' },
  ES: { impressum: 'Aviso legal', datenschutz: 'Privacidad', widerruf: 'Desistimiento' },
};

function PortalFooter({ impressum, datenschutz, widerruf, t, language }) {
  const labels = FOOTER_LABELS[language] || FOOTER_LABELS.DE;
  const hasLinks = impressum || datenschutz || widerruf;
  const Link = ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        color: C.textFaint, textDecoration: 'none',
        transition: 'color 0.12s',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.color = C.textMuted)}
      onMouseLeave={(e) => (e.currentTarget.style.color = C.textFaint)}
    >
      {children}
    </a>
  );
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      gap: 14, marginTop: t.gap * 1.5,
      fontSize: t.caption, color: C.textFaint,
      flexShrink: 0,
    }}>
      {hasLinks && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          {impressum && <Link href={impressum}>{labels.impressum}</Link>}
          {datenschutz && <Link href={datenschutz}>{labels.datenschutz}</Link>}
          {widerruf && <Link href={widerruf}>{labels.widerruf}</Link>}
        </div>
      )}
      {/* Powered by Support Hero — always shown */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          fontSize: Math.max(9, t.caption - 2),
          color: C.textFaint,
          opacity: 0.75,
          letterSpacing: '0.01em',
        }}
      >
        <span>Powered by</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
          <SupportHeroMark size={Math.max(11, t.caption)} />
          <span style={{ fontWeight: 600, color: C.textMuted, letterSpacing: '-0.005em' }}>
            SupportHero
          </span>
        </span>
      </div>
    </div>
  );
}

function ProgressBar({ step, total, color, t, i }) {
  const pct = ((step - 1) / total) * 100;
  const txt = i || { step: 'Schritt', stepOf: 'von' };
  return (
    <div style={{ marginBottom: t.gap * 1.5 }}>
      <div style={{
        height: t.progressH, borderRadius: 999,
        background: C.lineFaint, overflow: 'hidden',
      }}>
        <div style={{
          width: `${pct}%`, height: '100%',
          borderRadius: 999, background: color,
          transition: 'width 0.3s ease',
        }} />
      </div>
      <div style={{
        marginTop: 6, textAlign: 'center',
        fontSize: t.caption, color: C.textFaint, fontWeight: 500,
      }}>
        {txt.step} {step - 1} {txt.stepOf} {total}
      </div>
    </div>
  );
}

/* ============================================================
   STEP 1 — Anmeldung
   ============================================================ */

function CaptchaPlaceholder({ t }) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        padding: '10px 12px',
        background: '#F9FAFB',
        border: '1px solid #D1D5DB',
        borderRadius: 4,
        width: 260,
      }}
    >
      <span
        style={{
          width: 20,
          height: 20,
          borderRadius: 3,
          border: '2px solid #C1C1C1',
          background: '#FFFFFF',
          flexShrink: 0,
        }}
      />
      <span style={{ fontSize: t.caption + 1, color: '#000000', flex: 1 }}>
        Ich bin kein Roboter
      </span>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1,
          opacity: 0.7,
        }}
      >
        <Shield size={18} color="#4285F4" strokeWidth={1.6} />
        <span style={{ fontSize: 7, color: '#555555', letterSpacing: '0.02em' }}>reCAPTCHA</span>
      </div>
    </div>
  );
}

function Step1({ brandName, primaryColor, onNext, impressum, datenschutz, widerruf, t, logoPreview, language, onLanguageChange, i, isMobile, demoMode }) {
  const [captchaToken, setCaptchaToken] = useState(null);
  // Im Preview (Settings-Seite) wird der Weiter-Button auch ohne Captcha freigegeben,
  // damit man durch die Steps klicken kann. Echte Kunden müssen es lösen.
  const captchaReady = demoMode ? true : !!captchaToken;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflowY: 'auto' }}>
      {/* Top bar — same flex:1 trick for perfect centering */}
      <div style={{
        display: 'flex', alignItems: 'center',
        marginBottom: t.gap * 1.5, flexShrink: 0,
      }}>
        <div style={{ flex: 1 }} />
        {logoPreview ? (
          <img src={logoPreview} alt="Logo" style={{ height: t.avatarSize * 0.6, objectFit: 'contain' }} />
        ) : (
          <span style={{ fontSize: t.body, fontWeight: 600, color: C.text, whiteSpace: 'nowrap' }}>{brandName}</span>
        )}
        <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>
          <LanguageSelector value={language} onChange={onLanguageChange} t={t} />
        </div>
      </div>

      <div style={{ textAlign: 'center', marginBottom: t.gap * 2 }}>
        <h1 style={{
          fontSize: t.h1, fontWeight: 700, color: C.text,
          margin: 0, letterSpacing: '-0.01em',
        }}>
          {i.returnTitle}
        </h1>
        <p style={{
          fontSize: t.body, color: C.textMuted,
          margin: `${t.gap * 0.5}px 0 0`,
        }}>
          {i.returnSubtitle}
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: t.gap }}>
        <InputField label={i.email} type="email" placeholder="ihre@email.de" required t={t} />
        <InputField label={i.orderNumber} placeholder="#1001" required t={t} />
      </div>

      {/* Fake-reCAPTCHA — Platzhalter, bis Site-Key für die echte Domain freigeschaltet ist */}
      <div
        style={{
          marginTop: t.gap,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <FakeCaptcha
          checked={!!captchaToken}
          onToggle={(v) => setCaptchaToken(v ? 'fake-token' : null)}
          isMobile={isMobile}
          t={t}
        />
      </div>

      <div style={{ marginTop: t.gap }}>
        <PrimaryButton
          label={i.next}
          onClick={() => captchaReady && onNext()}
          color={primaryColor}
          t={t}
          disabled={!captchaReady}
        />
      </div>

      <PortalFooter impressum={impressum} datenschutz={datenschutz} widerruf={widerruf} t={t} language={language} />
    </div>
  );
}

/* ============================================================
   STEP 2 — Artikel auswählen
   ============================================================ */

function ItemRow({ item, selected, onToggle, t, primaryColor, expiredLabel }) {
  const expired = item.eligible === false;

  return (
    <button
      type="button"
      onClick={() => !expired && onToggle(item.id)}
      disabled={expired}
      style={{
        display: 'flex', alignItems: 'center', gap: t.gap,
        width: '100%',
        padding: t.padCard,
        border: expired
          ? `1px solid ${C.lineFaint}`
          : selected
            ? `1.5px solid ${primaryColor}`
            : `1px solid ${C.line}`,
        borderRadius: t.radius - 2,
        background: expired
          ? C.bg
          : selected
            ? `${primaryColor}08`
            : C.surface,
        cursor: expired ? 'not-allowed' : 'pointer',
        textAlign: 'left',
        transition: 'all 0.15s',
        opacity: expired ? 0.65 : 1,
      }}
    >
      {/* Checkbox circle */}
      <div style={{
        width: 18, height: 18, borderRadius: 999, flexShrink: 0,
        border: expired
          ? `1.5px solid ${C.lineFaint}`
          : selected
            ? 'none'
            : `1.5px solid ${C.line}`,
        background: expired ? C.lineFaint : selected ? primaryColor : 'transparent',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 0.15s',
      }}>
        {selected && !expired && <Check size={11} color="#FFFFFF" strokeWidth={3} />}
      </div>

      <ProductAvatar initial={item.initial} image={item.image} t={t} />

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: t.body, fontWeight: 600,
          color: expired ? C.textFaint : C.text,
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {item.name}
        </div>
        {expired ? (
          <div style={{
            fontSize: t.caption, color: '#B91C1C',
            marginTop: 2, fontWeight: 500,
          }}>
            {expiredLabel} {item.expiredAt}
          </div>
        ) : (
          <div style={{ fontSize: t.caption, color: C.textFaint, marginTop: 2 }}>
            {item.variant}
          </div>
        )}
      </div>

      <div style={{
        fontSize: t.body, fontWeight: 600,
        color: expired ? C.textFaint : C.text,
        flexShrink: 0, fontVariantNumeric: 'tabular-nums',
      }}>
        {item.price}
      </div>
    </button>
  );
}

function Step2({ selectedItems, onToggle, primaryColor, onNext, onBack, brandName, impressum, datenschutz, widerruf, t, language, onLanguageChange, i, logoPreview, progressStep = 2, progressTotal = 6 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      <PortalHeader brandName={brandName} onBack={onBack} t={t} language={language} onLanguageChange={onLanguageChange} logoPreview={logoPreview} />
      <ProgressBar step={2} total={6} color={primaryColor} t={t} i={i} />

      <h2 style={{
        fontSize: t.h2, fontWeight: 700, color: C.text,
        margin: `0 0 ${t.gap * 0.5}px`,
      }}>
        {i.selectItems}
      </h2>

      {/* Order info */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: `${t.gap}px ${t.padCard}px`,
        background: C.bg, borderRadius: t.radius - 2,
        marginBottom: t.gap,
        fontSize: t.caption, color: C.textMuted,
      }}>
        <span>Bestellung <span style={{ color: C.text, fontWeight: 600 }}>#{ORDER_DATA.orderNumber}</span></span>
        <span>{ORDER_DATA.date} · {ORDER_DATA.total}</span>
      </div>

      {/* Items */}
      <div style={{
        display: 'flex', flexDirection: 'column', gap: t.gap * 0.75,
        flex: 1, overflowY: 'auto', minHeight: 0,
      }}>
        {ORDER_ITEMS.map((item) => (
          <ItemRow
            key={item.id}
            item={item}
            selected={selectedItems.includes(item.id)}
            onToggle={onToggle}
            expiredLabel={i.expired}
            t={t}
            primaryColor={primaryColor}
          />
        ))}
      </div>

      {/* Nav */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: t.gap, marginTop: t.gap * 1.5, flexShrink: 0 }}>
        <SecondaryButton label={i.back} onClick={onBack} t={t} icon={ChevronLeft} />
        <PrimaryButton label={i.next} onClick={onNext} disabled={selectedItems.length === 0} color={primaryColor} t={t} />
      </div>

      <PortalFooter impressum={impressum} datenschutz={datenschutz} widerruf={widerruf} t={t} language={language} />
    </div>
  );
}

/* ============================================================
   STEP 3 — Retourengründe
   ============================================================ */

// Reason tile — icon + label, responsive grid tile
function ReasonTile({ reason, reasonLabel, selected, onSelect, t, primaryColor }) {
  const isSelected = selected === reason.id;
  const Icon = reason.icon;
  const compact = t.pad <= 14; // mobile
  return (
    <button
      type="button"
      onClick={() => onSelect(reason.id)}
      style={{
        display: 'flex',
        flexDirection: compact ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: compact ? 'flex-start' : 'center',
        gap: compact ? t.gap * 0.6 : t.gap * 0.5,
        padding: compact ? `${t.gap * 0.7}px ${t.gap * 0.6}px` : `${t.gap}px ${t.gap * 0.5}px`,
        border: isSelected ? `1.5px solid ${primaryColor}` : `1px solid ${C.line}`,
        borderRadius: t.radius - 2,
        background: isSelected ? `${primaryColor}08` : C.surface,
        cursor: 'pointer',
        textAlign: compact ? 'left' : 'center',
        transition: 'all 0.15s',
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
      }}
    >
      <div style={{
        width: compact ? 22 : 28,
        height: compact ? 22 : 28,
        borderRadius: compact ? 6 : 8,
        background: isSelected ? `${primaryColor}14` : C.lineFaint,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 0.15s',
        flexShrink: 0,
      }}>
        <Icon
          size={compact ? 11 : t.iconSm}
          strokeWidth={1.8}
          color={isSelected ? primaryColor : C.textFaint}
        />
      </div>
      <span style={{
        fontSize: compact ? t.caption : t.caption,
        fontWeight: isSelected ? 600 : 500,
        color: isSelected ? C.text : C.textMuted,
        lineHeight: 1.25,
      }}>
        {reasonLabel || reason.id}
      </span>
    </button>
  );
}

// Note input — optional text for any reason, required for "other"
function NoteInput({ noteText, onNoteText, t, placeholder, required = true }) {
  const compact = t.pad <= 14;
  return (
    <div style={{ marginTop: t.gap * 0.75 }}>
      <label style={{
        display: 'block', marginBottom: 3,
        fontSize: t.caption, fontWeight: 500,
        color: C.textMuted,
      }}>
        Notiz{required ? ' (erforderlich)' : ''}
      </label>
      <textarea
        value={noteText || ''}
        onChange={(e) => onNoteText(e.target.value)}
        placeholder={placeholder}
        rows={compact ? 1 : 2}
        style={{
          width: '100%',
          padding: t.gap,
          border: `1px solid ${C.line}`,
          borderRadius: t.radius - 4,
          background: C.surface,
          fontSize: t.body, color: C.text,
          resize: 'none', outline: 'none',
          boxSizing: 'border-box',
          fontFamily: 'inherit',
          transition: 'border-color 0.15s',
        }}
        onFocus={(e) => (e.target.style.borderColor = '#94A3B8')}
        onBlur={(e) => (e.target.style.borderColor = C.line)}
      />
    </div>
  );
}

function Step3({ selectedItems, selectedReasons, otherTexts, onReasonSelect, onOtherText, primaryColor, onNext, onBack, brandName, impressum, datenschutz, widerruf, t, language, onLanguageChange, i, logoPreview, progressStep = 3, progressTotal = 6, customerFields }) {
  const items = ORDER_ITEMS.filter((item) => selectedItems.includes(item.id));

  // Gründe aus customer_fields überschreiben die hardcoded Defaults.
  // Schema v4: translations + active + noteShown/Required + photoShown/Required + conditionShown/Required + allowedDecisions
  const cfLang = language || 'de';
  const pickLabel = (r) =>
    r.translations?.[cfLang]?.label
    || r.translations?.de?.label
    || r.translations?.en?.label
    || r.label
    || '';
  const configuredReasons = Array.isArray(customerFields?.gruende) && customerFields.gruende.length > 0
    ? customerFields.gruende
        // Nur aktive Gründe werden dem Kunden angezeigt
        .filter((r) => typeof r === 'string' || r.active !== false)
        .map((r) => {
          if (typeof r === 'string') {
            return {
              id: r, label: r,
              noteShown: true, noteRequired: false,
              photoShown: false, photoRequired: false,
              conditionShown: false, conditionRequired: false,
            };
          }
          // v2-Fallback: requiresNote / demandsPhotos → v4
          const noteShown = r.noteShown !== undefined ? !!r.noteShown : true;
          const noteRequired = r.noteRequired !== undefined ? !!r.noteRequired : !!r.requiresNote;
          const photoShown = r.photoShown !== undefined ? !!r.photoShown : !!r.demandsPhotos;
          const photoRequired = r.photoRequired !== undefined ? !!r.photoRequired : !!r.demandsPhotos;
          return {
            id: r.id,
            label: pickLabel(r),
            description: r.translations?.[cfLang]?.description || r.translations?.de?.description || '',
            noteShown, noteRequired,
            photoShown, photoRequired,
            conditionShown: !!r.conditionShown,
            conditionRequired: !!r.conditionRequired,
            allowedDecisions: r.allowedDecisions,
            locked: !!r.locked,
          };
        })
    : null;

  // Sichtbare Gründe
  const visibleReasons = configuredReasons
    ? configuredReasons.map((r) => ({
        ...r,
        icon: RETURN_REASONS.find((x) => x.id === r.id)?.icon || MessageCircle,
      }))
    : RETURN_REASONS.map((r) => ({
        ...r, label: i.reasons[r.id],
        noteShown: true, noteRequired: r.id === 'other',
        photoShown: false, photoRequired: false,
      }));

  const reasonById = (reasonId) => visibleReasons.find((r) => r.id === reasonId);
  const showNoteFor     = (reasonId) => !!reasonById(reasonId)?.noteShown;
  const requiresNoteFor = (reasonId) => !!reasonById(reasonId)?.noteRequired;
  const showPhotoFor    = (reasonId) => !!reasonById(reasonId)?.photoShown;
  const requiresPhotoFor = (reasonId) => !!reasonById(reasonId)?.photoRequired;

  const allComplete = items.every((item) => {
    const reasonId = selectedReasons[item.id];
    if (!reasonId) return false;
    if (showNoteFor(reasonId) && requiresNoteFor(reasonId)) {
      return !!otherTexts[item.id]?.trim();
    }
    return true;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      <PortalHeader brandName={brandName} onBack={onBack} t={t} language={language} onLanguageChange={onLanguageChange} logoPreview={logoPreview} />
      <ProgressBar step={3} total={6} color={primaryColor} t={t} i={i} />

      <h2 style={{
        fontSize: t.h2, fontWeight: 700, color: C.text,
        margin: `0 0 ${t.gap * 0.5}px`,
      }}>
        {pickCustomText(customerFields?.gruendeTexts, cfLang, 'title') || i.reasonTitle}
      </h2>
      <p style={{
        fontSize: t.caption, color: C.textMuted,
        margin: `0 0 ${t.gap}px`,
      }}>
        {pickCustomText(customerFields?.gruendeTexts, cfLang, 'subtitle') || i.reasonSubtitle}
      </p>

      <div style={{
        flex: 1, overflowY: 'auto', minHeight: 0,
        display: 'flex', flexDirection: 'column', gap: t.gap * 2,
      }}>
        {items.map((item) => {
          const selectedReason = selectedReasons[item.id];
          return (
            <div key={item.id}>
              {/* Item header */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: t.gap,
                marginBottom: t.gap,
              }}>
                <ProductAvatar initial={item.initial} image={item.image} t={{ ...t, avatarSize: t.avatarSize * 0.75 }} />
                <div>
                  <div style={{ fontSize: t.body, fontWeight: 600, color: C.text }}>{item.name}</div>
                  <div style={{ fontSize: t.caption, color: C.textFaint }}>{item.variant}</div>
                </div>
              </div>

              {/* Reasons grid — 2 cols on mobile, 3 on desktop, all rows same height */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: t.pad <= 14 ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)',
                gridAutoRows: '1fr',
                gap: t.gap * 0.6,
              }}>
                {visibleReasons.map((reason) => (
                  <ReasonTile
                    key={reason.id}
                    reason={reason}
                    reasonLabel={reason.label || i.reasons[reason.id] || reason.id}
                    selected={selectedReason}
                    onSelect={(reasonId) => onReasonSelect(item.id, reasonId)}
                    t={t}
                    primaryColor={primaryColor}
                  />
                ))}
              </div>

              {/* Note field — nur wenn der Grund es vorsieht */}
              {selectedReason && showNoteFor(selectedReason) && (
                <NoteInput
                  noteText={otherTexts[item.id]}
                  onNoteText={(text) => onOtherText(item.id, text)}
                  t={t}
                  placeholder={i.otherPlaceholder}
                  required={requiresNoteFor(selectedReason)}
                />
              )}

              {/* Bilder-Hinweis — wenn der Grund Fotos vorsieht */}
              {selectedReason && showPhotoFor(selectedReason) && (
                <div style={{
                  marginTop: t.gap * 0.5,
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  padding: '4px 8px',
                  fontSize: t.caption * 0.95,
                  color: '#047857',
                  background: '#ECFDF5',
                  border: '1px solid #A7F3D0',
                  borderRadius: 5,
                }}>
                  <Camera size={t.caption} strokeWidth={2} />
                  <span>
                    {requiresPhotoFor(selectedReason)
                      ? 'Im nächsten Schritt brauchst du Bilder.'
                      : 'Im nächsten Schritt kannst du optional Bilder hinzufügen.'}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Nav */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: t.gap, marginTop: t.gap * 1.5, flexShrink: 0 }}>
        <SecondaryButton label={i.back} onClick={onBack} t={t} icon={ChevronLeft} />
        <PrimaryButton label={i.next} onClick={onNext} disabled={!allComplete} color={primaryColor} t={t} />
      </div>

      <PortalFooter impressum={impressum} datenschutz={datenschutz} widerruf={widerruf} t={t} language={language} />
    </div>
  );
}

/* ============================================================
   STEP 4 — Entscheidung pro Artikel + Erstattungsart
   ============================================================ */

function DecisionTile({ hl, icon: Icon, title, titleBadge, hint, trailing, trailingMuted, trailingAccent, selected, onSelect, primaryColor, t }) {
  return (
    <button
      type="button"
      data-hl={hl}
      onClick={onSelect}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        width: '100%',
        padding: `${Math.max(10, t.padCard - 2)}px ${t.padCard}px`,
        background: '#FFFFFF',
        border: `1px solid ${selected ? primaryColor : '#E2E8F0'}`,
        borderRadius: t.radius - 2,
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'border-color 150ms ease',
      }}
    >
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: 7,
          background: '#F8FAFC',
          border: '1px solid #F1F5F9',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon size={13} color={selected ? primaryColor : '#64748B'} strokeWidth={1.8} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: t.body - 0.5,
            fontWeight: 600,
            color: '#0F172A',
            letterSpacing: '-0.005em',
            lineHeight: 1.3,
          }}
        >
          {title}
          {titleBadge && (
            <span
              style={{
                fontWeight: 500,
                color: '#64748B',
                marginLeft: 6,
                fontVariantNumeric: 'tabular-nums',
                whiteSpace: 'nowrap',
              }}
            >
              {titleBadge}
            </span>
          )}
        </div>
        {hint && (
          <div
            style={{
              fontSize: t.caption - 0.5,
              color: '#64748B',
              marginTop: 1,
              lineHeight: 1.45,
            }}
          >
            {hint}
          </div>
        )}
      </div>
      {trailing && (
        <div
          style={{
            fontSize: t.body - 0.5,
            fontWeight: 600,
            color: trailingAccent
              ? primaryColor
              : trailingMuted
                ? '#94A3B8'
                : '#0F172A',
            fontVariantNumeric: 'tabular-nums',
            flexShrink: 0,
            letterSpacing: '-0.005em',
            whiteSpace: 'nowrap',
          }}
        >
          {trailing}
        </div>
      )}
    </button>
  );
}

/* ============================================================
   TEIL­RÜCK­ERSTATTUNGS-ANGEBOT — aufgestufter Rabatt-Intercept
   wird angezeigt, wenn Kunde "Zurücksenden" gewählt hat
   ============================================================ */

function PartialRefundOffer({
  primaryColor, t, price,
  level, levelIndex = 0, totalLevels = 1, language = 'de',
  pct: legacyPct,
  onAccept, onDecline,
}) {
  // Backwards-compat: wenn kein `level` übergeben, bauen wir eins aus dem Legacy-pct.
  const effectiveLevel = level || { prozent: legacyPct };
  const pct = Number(effectiveLevel?.prozent) || 0;
  const texts =
    effectiveLevel?.texte?.[language] ||
    effectiveLevel?.texte?.de ||
    {};
  const titel      = texts.titel      || 'Artikel behalten & sparen';
  const annehmen   = texts.annehmen   || `${pct}% Rabatt annehmen`;
  const ablehnen   = texts.ablehnen   || 'Trotzdem zurücksenden';
  const vorteileRaw = texts.vorteile  || 'Kein Rückversand nötig\nSofortige Teilrückerstattung\nZeit und Aufwand sparen';
  const vorteile   = String(vorteileRaw).split('\n').map((x) => x.trim()).filter(Boolean);

  const refund = (price * pct) / 100;
  const effective = price - refund;
  const fmt = (n) =>
    n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const isCompact = t.pad <= 14;
  const hasMore = totalLevels > 1 && levelIndex < totalLevels - 1;

  return (
    <div
      style={{
        /* Negativ-Inset bricht durch die Portal-Card-Padding (t.pad),
           sodass der Backdrop bis an die Card-Kante reicht. overflow:hidden
           auf der Portal-Card clipt die Ränder sauber. */
        position: 'absolute',
        top: -t.pad, left: -t.pad, right: -t.pad, bottom: -t.pad,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(15,23,42,0.55)',
        backdropFilter: 'blur(3px)',
        WebkitBackdropFilter: 'blur(3px)',
        zIndex: 20,
        padding: isCompact ? 14 : 20,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: isCompact ? 280 : 320,
          maxHeight: '100%',
          overflowY: 'auto',
          background: '#FFFFFF',
          borderRadius: isCompact ? 14 : 16,
          boxShadow: '0 24px 48px rgba(15,23,42,0.22), 0 4px 14px rgba(15,23,42,0.1)',
          padding: isCompact ? '18px 18px 14px' : '22px 22px 16px',
          display: 'flex', flexDirection: 'column',
        }}
      >
        {/* Eyebrow */}
        <div style={{
          fontSize: 10.5, fontWeight: 700,
          color: primaryColor,
          letterSpacing: '0.09em', textTransform: 'uppercase',
          marginBottom: 4,
        }}>
          Exklusives Angebot
        </div>

        {/* Title */}
        <div style={{
          fontSize: isCompact ? 15.5 : 17.5, fontWeight: 700, color: C.text,
          letterSpacing: '-0.014em', lineHeight: 1.22,
          marginBottom: isCompact ? 12 : 14,
        }}>
          {titel}
        </div>

        {/* Circle */}
        <div style={{
          display: 'flex', justifyContent: 'center',
          marginBottom: isCompact ? 8 : 10,
        }}>
          <div style={{
            width: isCompact ? 60 : 70,
            height: isCompact ? 60 : 70,
            borderRadius: '50%',
            background: `${primaryColor}14`,
            border: `2px solid ${primaryColor}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: primaryColor,
            fontSize: isCompact ? 19 : 22,
            fontWeight: 700,
            letterSpacing: '-0.02em',
            fontVariantNumeric: 'tabular-nums',
          }}>
            {pct}%
          </div>
        </div>

        {/* Geld */}
        <div style={{ textAlign: 'center', marginBottom: isCompact ? 12 : 14 }}>
          <div style={{
            fontSize: 11.5, color: C.textMuted,
            lineHeight: 1.4,
            marginBottom: 2,
          }}>
            Behalte deinen Artikel und erhalte
          </div>
          <div style={{
            fontSize: isCompact ? 20 : 23, fontWeight: 700, color: C.text,
            letterSpacing: '-0.02em', lineHeight: 1.1,
            fontVariantNumeric: 'tabular-nums',
          }}>
            {fmt(refund)} zurück
          </div>
        </div>

        {/* Breakdown — explizite fontSize, damit Row nicht auf Browser-Default fällt.
            Labels nowrap, Values nowrap (sonst bricht „29,99 €" am Leerzeichen um). */}
        <div style={{
          border: `1px solid ${C.line}`,
          borderRadius: 8,
          padding: '8px 10px',
          marginBottom: isCompact ? 12 : 14,
          display: 'flex', flexDirection: 'column', gap: 2,
          fontSize: isCompact ? 11 : 11.5,
          lineHeight: 1.35,
        }}>
          <Row label="Artikelpreis" value={fmt(price)} t={t} />
          <Row label="Deine Rückerstattung" value={`−${fmt(refund)}`} t={t} accent={primaryColor} bold />
          <Row label="Du zahlst effektiv" value={fmt(effective)} t={t} bold />
        </div>

        {/* Bullets — aus Level-Texten */}
        <div style={{
          display: 'flex', flexDirection: 'column', gap: 5,
          marginBottom: isCompact ? 12 : 14,
        }}>
          {vorteile.slice(0, 4).map((b) => (
            <div key={b} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Check size={13} color={primaryColor} strokeWidth={2.6} style={{ flexShrink: 0 }} />
              <span style={{ fontSize: 11.5, color: C.text }}>{b}</span>
            </div>
          ))}
        </div>

        {/* Annehmen — groß, solid, ein klarer CTA */}
        <button
          type="button"
          onClick={onAccept}
          style={{
            width: '100%',
            height: isCompact ? 42 : 46,
            background: primaryColor,
            border: 'none',
            borderRadius: 10,
            color: '#FFFFFF',
            fontSize: isCompact ? 13 : 14,
            fontWeight: 700,
            fontFamily: 'inherit',
            letterSpacing: '-0.005em',
            cursor: 'pointer',
            boxShadow: `0 1px 2px ${primaryColor}33`,
          }}
        >
          {annehmen}
        </button>

        {/* Ablehnen — klein, grau, ohne Unterstrich, enger Abstand.
            Text zeigt bei Kaskade „Nächstes Angebot" statt „Trotzdem zurücksenden". */}
        <button
          type="button"
          onClick={onDecline}
          style={{
            marginTop: 4,
            width: '100%',
            padding: '6px 0',
            border: 'none',
            background: 'transparent',
            fontSize: 11.5,
            fontWeight: 500,
            color: '#94A3B8',
            fontFamily: 'inherit',
            letterSpacing: '-0.003em',
            cursor: 'pointer',
          }}
        >
          Trotzdem zurücksenden
        </button>
      </div>
    </div>
  );
}

function Row({ label, value, bold, accent, t }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
      gap: 8,
      padding: '3px 0',
    }}>
      <span style={{
        color: C.textMuted,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}>
        {label}
      </span>
      <span style={{
        fontWeight: bold ? 700 : 600,
        color: accent || C.text,
        fontVariantNumeric: 'tabular-nums',
        whiteSpace: 'nowrap',
        flexShrink: 0,
      }}>
        {value}
      </span>
    </div>
  );
}

function Step4Decision({
  selectedItems, selectedReasons, primaryColor, onNext, onBack,
  brandName, impressum, datenschutz, widerruf, t, language, onLanguageChange, i, logoPreview,
  options, decisions, onDecisionChange,
  partialPcts, onPartialPctChange,
  progressStep = 4, progressTotal = 6,
}) {
  // Intercept-Popup state — wird gezeigt, wenn Nutzer mit "return" weiter klickt
  const [offerShown, setOfferShown] = useState(false);
  const [offerItemId, setOfferItemId] = useState(null);
  // Last-Chance-Level-Kaskade: aktueller Level-Index
  const [offerLevelIdx, setOfferLevelIdx] = useState(0);

  const items = ORDER_ITEMS.filter((item) => selectedItems.includes(item.id));
  const exchangeVariantEnabled = !!options?.exchange_enabled;
  const exchangeProductEnabled = !!options?.exchange_different_product_enabled;
  const anyExchangeEnabled = exchangeVariantEnabled || exchangeProductEnabled;
  const bothExchangeEnabled = exchangeVariantEnabled && exchangeProductEnabled;
  const partialEnabled = !!options?.partial_refund_enabled;
  // Last-Chance-Levels (Kaskade). Fallback auf Einzelwert partial_refund_percent.
  const lcLevels = ((options?.lastChance?.levels) || []).filter((l) => l && l.aktiv);
  const hasCascade = lcLevels.length > 0;
  // Vorauswahl-Prozent aus den Einstellungen (Fallback 25 %).
  const partialPct = Math.max(
    1,
    Math.min(
      99,
      hasCascade
        ? Number(lcLevels[0].prozent)
        : (Number(options?.partial_refund_percent) || 25)
    )
  );
  // Default-Entscheidung: bei aktivem Partial Refund ist „Behalten" vorausgewählt (wie bei Resolvia)
  const defaultDec = partialEnabled ? 'partial_refund' : 'return';

  // Auto-Open: wenn options.previewAutoOffer gesetzt, Modal direkt öffnen;
  // sobald es wieder ausgeschaltet wird, Modal schließen — damit die Einstellungs-
  // Preview den Master-Schalter in Echtzeit spiegelt.
  React.useEffect(() => {
    if (options?.previewAutoOffer) {
      if (offerShown) return;
      const firstItem = items[0];
      if (!firstItem) return;
      setOfferItemId(firstItem.id);
      setOfferLevelIdx(0);
      setOfferShown(true);
    } else if (offerShown) {
      setOfferShown(false);
      setOfferItemId(null);
      setOfferLevelIdx(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options?.previewAutoOffer, items.length]);

  const parsePrice = (str) =>
    parseFloat(String(str).replace(/[€\s]/g, '').replace('.', '').replace(',', '.')) || 0;
  const formatPrice = (n) =>
    n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';

  // normalize decisions: exchange_variant/exchange_shop → alles "exchange" für Main-View
  const mainDec = (id) => {
    const d = decisions?.[id] || defaultDec;
    if (d === 'exchange_variant' || d === 'exchange_shop') return 'exchange';
    return d;
  };

  const exchangeItems = items.filter((it) => {
    const d = decisions?.[it.id] || defaultDec;
    return d === 'exchange' || d === 'exchange_variant' || d === 'exchange_shop';
  });

  const handleMainNext = () => {
    // Alle generischen "exchange"-Entscheidungen direkt auf die finale Variante
    // auflösen, bevor wir weitergehen — sonst scheitert Summary.
    // - nur Variante aktiv  → exchange_variant
    // - nur Shop aktiv      → exchange_shop
    // - beide aktiv         → exchange_variant als Default (User kann
    //                         in Step 5 per Tab wechseln)
    exchangeItems.forEach((it) => {
      const d = decisions?.[it.id];
      if (d !== 'exchange') return;
      if (bothExchangeEnabled || exchangeVariantEnabled) {
        onDecisionChange?.(it.id, 'exchange_variant');
      } else {
        onDecisionChange?.(it.id, 'exchange_shop');
      }
    });

    // Partial-Refund Intercept: nur wenn partialEnabled aktiv UND mind. 1
    // Artikel auf "return" steht
    if (!partialEnabled) return onNext();
    const returnItem = items.find((it) => mainDec(it.id) === 'return');
    if (returnItem) {
      setOfferItemId(returnItem.id);
      setOfferShown(true);
    } else {
      onNext();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, position: 'relative' }}>
      <PortalHeader brandName={brandName} onBack={onBack} t={t} language={language} onLanguageChange={onLanguageChange} logoPreview={logoPreview} />
      <ProgressBar step={progressStep} total={progressTotal} color={primaryColor} t={t} i={i} />

      <h2 style={{
        fontSize: t.h2, fontWeight: 700, color: C.text,
        margin: `0 0 ${t.gap * 0.4}px`,
      }}>
        Was möchtest du tun?
      </h2>
      <p style={{
        fontSize: t.caption, color: C.textMuted,
        margin: `0 0 ${t.gap}px`,
      }}>
        {items.length > 1 ? 'Wähle pro Artikel eine Option.' : 'Wähle eine Option für deinen Artikel.'}
      </p>

      {/* Scrollable decision body */}
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', margin: `0 -${t.pad / 4}px`, padding: `0 ${t.pad / 4}px` }}>
        {items.map((item, idx) => {
          const dec = mainDec(item.id);
          const itemPriceNum = parsePrice(item.price);
          const partialAmount = itemPriceNum * (partialPct / 100);
          return (
            <div key={item.id} style={{ marginBottom: t.gap }}>
              {/* Item context */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: t.gap * 0.6,
                paddingBottom: t.gap * 0.5,
              }}>
                <ProductAvatar initial={item.initial} image={item.image} t={{ ...t, avatarSize: t.avatarSize * 0.7 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: t.caption + 0.5, fontWeight: 600, color: C.text,
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    lineHeight: 1.3,
                  }}>
                    {item.name}
                  </div>
                  <div style={{ fontSize: t.caption - 1, color: C.textFaint, marginTop: 1 }}>
                    {item.price}
                  </div>
                </div>
              </div>

              {/* Tiles — maximal 3: Umtausch/Ersatz, Behalten mit Rabatt, Zurücksenden */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {anyExchangeEnabled && (
                  <DecisionTile
                    hl="hl-exchange"
                    icon={ArrowLeftRight}
                    title="Umtausch / Ersatz"
                    hint={
                      bothExchangeEnabled
                        ? 'Andere Variante oder anderes Produkt'
                        : exchangeVariantEnabled
                          ? 'Andere Größe oder Farbe wählen'
                          : 'Ein anderes Produkt aus dem Shop'
                    }
                    selected={dec === 'exchange'}
                    onSelect={() => onDecisionChange?.(item.id, 'exchange')}
                    primaryColor={primaryColor}
                    t={t}
                  />
                )}
                {partialEnabled && (() => {
                  // Angezeigter %-Wert: pro Item merken wir, was der Kunde
                  // über das Modal angenommen hat. Fallback auf Default-% (Level 1 bzw. options).
                  const itemPct = partialPcts?.[item.id] ?? partialPct;
                  const itemAmount = itemPriceNum * (itemPct / 100);
                  return (
                    <DecisionTile
                      hl="hl-partial-refund"
                      icon={Coins}
                      title="Behalten mit Rabatt"
                      hint={`${itemPct} % Preisnachlass — Artikel behalten`}
                      trailing={`+${formatPrice(itemAmount)}`}
                      trailingAccent
                      selected={dec === 'partial_refund'}
                      onSelect={() => {
                        onDecisionChange?.(item.id, 'partial_refund');
                        // Beim direkten Klick: Default-% speichern, falls noch nicht gesetzt
                        if (partialPcts?.[item.id] == null) {
                          onPartialPctChange?.(item.id, partialPct);
                        }
                      }}
                      primaryColor={primaryColor}
                      t={t}
                    />
                  );
                })()}
                <DecisionTile
                  hl="hl-return"
                  icon={RefreshCw}
                  title="Zurücksenden"
                  hint="Vollständige Rückerstattung"
                  trailing={formatPrice(itemPriceNum)}
                  selected={dec === 'return'}
                  onSelect={() => onDecisionChange?.(item.id, 'return')}
                  primaryColor={primaryColor}
                  t={t}
                />
              </div>

              {idx < items.length - 1 && (
                <div style={{ height: 1, background: C.lineFaint, margin: `${t.gap}px 0 0` }} />
              )}
            </div>
          );
        })}
      </div>

      {/* Nav — Weiter-Button prüft, ob Kunde „return" gewählt hat → Angebot zeigen */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: t.gap, marginTop: t.gap, flexShrink: 0 }}>
        <SecondaryButton label={i.back} onClick={onBack} t={t} icon={ChevronLeft} />
        <PrimaryButton
          label={i.next}
          color={primaryColor}
          t={t}
          onClick={handleMainNext}
        />
      </div>

      {/* Teilrückerstattungs-Angebot (Intercept-Popup bei Zurücksenden).
          Wenn Last-Chance-Levels konfiguriert sind, wird pro Ablehnung das
          nächste Level angezeigt (Kaskade). Sonst nur ein einzelnes Angebot. */}
      {offerShown && offerItemId && (() => {
        const offerItem = ORDER_ITEMS.find((it) => it.id === offerItemId);
        const offerPrice = parsePrice(offerItem.price);
        const currentLevel = hasCascade
          ? lcLevels[Math.min(offerLevelIdx, lcLevels.length - 1)]
          : { prozent: Math.min(50, partialPct + 5) };
        return (
          <PartialRefundOffer
            primaryColor={primaryColor}
            t={t}
            level={currentLevel}
            levelIndex={offerLevelIdx}
            totalLevels={hasCascade ? lcLevels.length : 1}
            price={offerPrice}
            language={language}
            onAccept={() => {
              // Angenommenen %-Wert pro Item merken — Step 5 und Summary
              // rechnen damit, damit der Kunde überall den gleichen Betrag sieht.
              const acceptedPct = Number(currentLevel?.prozent) || partialPct;
              onPartialPctChange?.(offerItemId, acceptedPct);
              onDecisionChange?.(offerItemId, 'partial_refund');
              setOfferShown(false);
              setOfferItemId(null);
              setOfferLevelIdx(0);
              // Direkt weiter — sonst müsste der Kunde „Weiter" noch mal klicken.
              onNext();
            }}
            onDecline={() => {
              // Kaskade: nächsten Level zeigen, wenn vorhanden
              if (hasCascade && offerLevelIdx < lcLevels.length - 1) {
                setOfferLevelIdx(offerLevelIdx + 1);
                return;
              }
              // Sonst Modal schließen und weitergehen
              setOfferShown(false);
              setOfferItemId(null);
              setOfferLevelIdx(0);
              onNext();
            }}
          />
        );
      })()}

      <PortalFooter impressum={impressum} datenschutz={datenschutz} widerruf={widerruf} t={t} language={language} />
    </div>
  );
}

/* ============================================================
   STEP 5 — Erstattungsart (wenn zurückgesendet wird)
   ============================================================ */

function Step5Erstattung({
  selectedItems, primaryColor, onNext, onBack,
  brandName, impressum, datenschutz, widerruf, t, language, onLanguageChange, i, logoPreview,
  creditOptions, decisions, creditMethod, onCreditMethodChange,
  options, partialPcts,
  progressStep = 5, progressTotal = 6,
}) {
  const shopBonus = creditOptions?.shop_bonus_percent || 0;
  const voucherBonus = creditOptions?.voucher_bonus_percent || 0;
  const showShop = !!creditOptions?.shop_now_enabled;
  const showVoucher = !!creditOptions?.voucher_code_enabled;
  const defaultPartialPct = Math.max(
    1,
    Math.min(99, Number(options?.partial_refund_percent) || 25)
  );

  // Gesamtbetrag aus allen Artikeln, die Geld/Guthaben zurück bekommen:
  // - "return" → voller Preis
  // - "partial_refund" → Teilbetrag (angenommener %-Satz pro Item aus Last-Chance)
  const refundTotal = ORDER_ITEMS.reduce((sum, item) => {
    if (!selectedItems.includes(item.id)) return sum;
    const dec = decisions?.[item.id] || 'return';
    const price = _parsePrice(item.price);
    if (dec === 'return') return sum + price;
    if (dec === 'partial_refund') {
      const itemPct = partialPcts?.[item.id] ?? defaultPartialPct;
      return sum + (price * itemPct) / 100;
    }
    return sum;
  }, 0);
  const totalFormatted = _fmtEur(refundTotal);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      <PortalHeader brandName={brandName} onBack={onBack} t={t} language={language} onLanguageChange={onLanguageChange} logoPreview={logoPreview} />
      <ProgressBar step={progressStep} total={progressTotal} color={primaryColor} t={t} i={i} />

      <h2 style={{
        fontSize: t.h2, fontWeight: 700, color: C.text,
        margin: `0 0 ${t.gap * 0.4}px`,
      }}>
        Wie möchtest du dein Geld zurück?
      </h2>
      <p style={{
        fontSize: t.caption, color: C.textMuted,
        margin: `0 0 ${t.gap}px`,
      }}>
        Erstattungsbetrag: {totalFormatted}
      </p>

      {/* Scrollable body */}
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', margin: `0 -${t.pad / 4}px`, padding: `0 ${t.pad / 4}px` }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {showShop && (
            <DecisionTile
              hl="hl-shop"
              icon={Store}
              title={shopBonus > 0 ? `Shop-Guthaben (+${shopBonus} % Bonus)` : 'Shop-Guthaben'}
              hint="Direkt im Shop einlösen"
              selected={creditMethod === 'shop'}
              onSelect={() => onCreditMethodChange?.('shop')}
              primaryColor={primaryColor}
              t={t}
            />
          )}
          {showVoucher && (
            <DecisionTile
              hl="hl-voucher"
              icon={Ticket}
              title={voucherBonus > 0 ? `Gutscheincode (+${voucherBonus} % Bonus)` : 'Gutscheincode'}
              hint="Rabattcode per E-Mail"
              selected={creditMethod === 'voucher'}
              onSelect={() => onCreditMethodChange?.('voucher')}
              primaryColor={primaryColor}
              t={t}
            />
          )}
          <DecisionTile
            hl="hl-refund"
            icon={Wallet}
            title="Geld zurück auf Zahlungsmittel"
            hint="Wird auf dein ursprüngliches Zahlungsmittel erstattet"
            selected={creditMethod === 'refund'}
            onSelect={() => onCreditMethodChange?.('refund')}
            primaryColor={primaryColor}
            t={t}
          />
        </div>
      </div>

      {/* Nav */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: t.gap, marginTop: t.gap, flexShrink: 0 }}>
        <SecondaryButton label={i.back} onClick={onBack} t={t} icon={ChevronLeft} />
        <PrimaryButton label={i.next} onClick={onNext} color={primaryColor} t={t} />
      </div>

      <PortalFooter impressum={impressum} datenschutz={datenschutz} widerruf={widerruf} t={t} language={language} />
    </div>
  );
}

/* ============================================================
   STEP — Umtausch-Details (Variante-Picker + Gutschein-Karten)
   ============================================================ */

// Mock-Varianten für das Demo-Portal — später aus Shopify-Produktdaten
const DEMO_SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const DEMO_COLORS = ['Schwarz', 'Weiß', 'Blau', 'Grau'];

// Parst „Größe M, Schwarz" → { size: 'M', color: 'Schwarz' }
function parseVariant(variantStr) {
  if (!variantStr) return { size: '', color: '' };
  const parts = variantStr.split(',').map((s) => s.trim());
  const size = (parts.find((p) => /^Größe /i.test(p)) || '').replace(/^Größe\s*/i, '');
  const color = (parts.find((p) => DEMO_COLORS.some((c) => p.toLowerCase().includes(c.toLowerCase()))) || '');
  return { size: size || '', color: color || '' };
}

function StepExchangeDetails({
  selectedItems, decisions, onDecisionChange,
  exchangeDetails, onExchangeDetailChange,
  options, primaryColor, onNext, onBack,
  brandName, impressum, datenschutz, widerruf, t, language, onLanguageChange, i, logoPreview,
  progressStep = 5, progressTotal = 6,
}) {
  const exchangeVariantEnabled = !!options?.exchange_enabled;
  const exchangeProductEnabled = !!options?.exchange_different_product_enabled;
  const bothEnabled = exchangeVariantEnabled && exchangeProductEnabled;

  // Nur die Items mit Umtausch-Entscheidung anzeigen
  const items = ORDER_ITEMS.filter((it) => {
    if (!selectedItems.includes(it.id)) return false;
    const d = decisions?.[it.id];
    return d === 'exchange' || d === 'exchange_variant' || d === 'exchange_shop';
  });

  // Mode pro Item: 'variant' oder 'shop' — wird aus decision abgeleitet
  const modeOf = (itemId) => {
    const d = decisions?.[itemId];
    if (d === 'exchange_shop') return 'shop';
    if (d === 'exchange_variant') return 'variant';
    // decision === 'exchange' (generisch) → default ableiten
    if (bothEnabled) return 'variant';
    return exchangeVariantEnabled ? 'variant' : 'shop';
  };

  // Initialisierung: beim Eintritt in Step 5 werden für alle Varianten-Artikel
  // die Original-Größen/Farben aus item.variant in exchangeDetails persistiert,
  // damit Summary und Validierung konsistent arbeiten können.
  useEffect(() => {
    items.forEach((item) => {
      if (modeOf(item.id) !== 'variant') return;
      const det = exchangeDetails?.[item.id] || {};
      const parsed = parseVariant(item.variant);
      const patch = {};
      if (det.size == null && parsed.size) patch.size = parsed.size;
      if (det.color == null && parsed.color) patch.color = parsed.color;
      if (Object.keys(patch).length > 0) {
        onExchangeDetailChange?.(item.id, patch);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.map((i) => i.id + ':' + modeOf(i.id)).join(',')]);

  // Validierung: alle Varianten-Artikel müssen Größe + Farbe gewählt haben
  const allVariantItemsComplete = items
    .filter((it) => modeOf(it.id) === 'variant')
    .every((it) => {
      const det = exchangeDetails?.[it.id] || {};
      const parsed = parseVariant(it.variant);
      return !!(det.size || parsed.size) && !!(det.color || parsed.color);
    });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      <PortalHeader brandName={brandName} onBack={onBack} t={t} language={language} onLanguageChange={onLanguageChange} logoPreview={logoPreview} />
      <ProgressBar step={progressStep} total={progressTotal} color={primaryColor} t={t} i={i} />

      <h2 style={{
        fontSize: t.h2, fontWeight: 700, color: C.text,
        margin: `0 0 ${t.gap * 0.4}px`,
      }}>
        Umtausch-Details
      </h2>
      <p style={{
        fontSize: t.caption, color: C.textMuted,
        margin: `0 0 ${t.gap}px`,
      }}>
        {items.length > 1
          ? 'Wähle pro Artikel, wie du tauschen möchtest.'
          : 'Lege fest, wie du tauschen möchtest.'}
      </p>

      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', margin: `0 -${t.pad / 4}px`, padding: `0 ${t.pad / 4}px` }}>
        {items.map((item, idx) => {
          const mode = modeOf(item.id);
          const det = exchangeDetails?.[item.id] || {};
          const originalVariant = parseVariant(item.variant);
          const currentSize = det.size ?? originalVariant.size;
          const currentColor = det.color ?? originalVariant.color;
          return (
            <div key={item.id} style={{
              marginBottom: t.gap,
              border: `1px solid ${C.line}`,
              borderRadius: t.radius - 2,
              padding: t.padCard,
            }}>
              {/* Item header */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: t.gap * 0.6,
                marginBottom: t.gap * 0.8,
              }}>
                <ProductAvatar initial={item.initial} image={item.image} t={{ ...t, avatarSize: t.avatarSize * 0.7 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: t.caption + 0.5, fontWeight: 600, color: C.text,
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    lineHeight: 1.3,
                  }}>
                    {item.name}
                  </div>
                  <div style={{ fontSize: t.caption - 1, color: C.textFaint, marginTop: 1 }}>
                    {item.variant || item.price}
                  </div>
                </div>
              </div>

              {/* Mode-Tabs — nur wenn beide Sub-Optionen aktiv */}
              {bothEnabled && (
                <div style={{
                  display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4,
                  padding: 3,
                  background: C.bg,
                  borderRadius: t.radius - 4,
                  marginBottom: t.gap * 0.7,
                }}>
                  <button
                    type="button"
                    onClick={() => onDecisionChange?.(item.id, 'exchange_variant')}
                    style={tabBtnStyle(mode === 'variant', primaryColor, t)}
                  >
                    Andere Variante
                  </button>
                  <button
                    type="button"
                    onClick={() => onDecisionChange?.(item.id, 'exchange_shop')}
                    style={tabBtnStyle(mode === 'shop', primaryColor, t)}
                  >
                    Anderes Produkt
                  </button>
                </div>
              )}

              {/* Content je nach Mode */}
              {mode === 'variant' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {/* Größe */}
                  <VariantSelect
                    label="Größe"
                    value={currentSize}
                    options={DEMO_SIZES}
                    onChange={(v) => onExchangeDetailChange?.(item.id, { size: v })}
                    primaryColor={primaryColor}
                    t={t}
                  />
                  {/* Farbe */}
                  <VariantSelect
                    label="Farbe"
                    value={currentColor}
                    options={DEMO_COLORS}
                    onChange={(v) => onExchangeDetailChange?.(item.id, { color: v })}
                    primaryColor={primaryColor}
                    t={t}
                  />
                  {!!options?.exchange_variant_filter_in_stock && (
                    <div style={{
                      fontSize: t.caption - 1, color: C.textMuted,
                      display: 'flex', alignItems: 'center', gap: 5,
                    }}>
                      <Info size={10} color={C.textFaint} />
                      Nur lagernde Varianten werden angezeigt
                    </div>
                  )}
                </div>
              ) : (
                /* Shop-Gutschein-Info-Karte */
                <div style={{
                  padding: t.padCard * 0.85,
                  background: 'linear-gradient(135deg, #ECFDF5 0%, #F0FDF4 100%)',
                  border: '1px solid #A7F3D0',
                  borderRadius: t.radius - 4,
                }}>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    marginBottom: 4,
                  }}>
                    <Ticket size={t.iconSm} color="#059669" strokeWidth={2} />
                    <span style={{
                      fontSize: t.caption - 0.5, fontWeight: 600, color: '#047857',
                      letterSpacing: '0.05em', textTransform: 'uppercase',
                    }}>
                      Sofort-Gutschein
                    </span>
                  </div>
                  <div style={{
                    fontSize: t.h2, fontWeight: 700, color: C.text,
                    fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.01em',
                  }}>
                    {item.price}
                  </div>
                  <p style={{
                    fontSize: t.caption - 0.5, color: C.textMuted, lineHeight: 1.5,
                    margin: `${t.gap * 0.3}px 0 0`,
                  }}>
                    Du gehst direkt in den Shop und kaufst dein Ersatzprodukt —
                    Preisdifferenz wird im Checkout verrechnet. Die neue Bestellung
                    wird versendet, sobald deine Rücksendung bei uns eintrifft.
                  </p>
                </div>
              )}

              {idx < items.length - 1 && (
                <div style={{ height: 1, background: C.lineFaint, margin: `${t.gap}px 0 0` }} />
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: t.gap, marginTop: t.gap, flexShrink: 0 }}>
        <SecondaryButton label={i.back} onClick={onBack} t={t} icon={ChevronLeft} />
        <PrimaryButton
          label={i.next}
          color={primaryColor}
          t={t}
          onClick={onNext}
          disabled={!allVariantItemsComplete}
        />
      </div>

      <PortalFooter impressum={impressum} datenschutz={datenschutz} widerruf={widerruf} t={t} language={language} />
    </div>
  );
}

// Small tab style helper
function tabBtnStyle(active, primaryColor, t) {
  return {
    padding: `${t.gap * 0.45}px 0`,
    border: 'none',
    borderRadius: t.radius - 6,
    background: active ? '#FFFFFF' : 'transparent',
    boxShadow: active ? '0 1px 2px rgba(15,23,42,0.06)' : 'none',
    fontSize: t.caption,
    fontWeight: 600,
    color: active ? primaryColor : C.textMuted,
    cursor: 'pointer',
    transition: 'background 120ms ease, color 120ms ease',
  };
}

// Horizontal Segmented-Select für Varianten (z. B. Größen als Kacheln)
function VariantSelect({ label, value, options, onChange, primaryColor, t }) {
  return (
    <div>
      <div style={{
        fontSize: t.caption - 1, fontWeight: 500, color: C.textMuted,
        marginBottom: 5,
      }}>
        {label}
      </div>
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: 5,
      }}>
        {options.map((opt) => {
          const active = value === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              style={{
                minWidth: 36,
                padding: `${t.gap * 0.4}px ${t.gap * 0.6}px`,
                borderRadius: t.radius - 6,
                border: `1px solid ${active ? primaryColor : '#E2E8F0'}`,
                background: active ? `${primaryColor}0F` : '#FFFFFF',
                color: active ? primaryColor : C.text,
                fontSize: t.caption,
                fontWeight: active ? 600 : 500,
                cursor: 'pointer',
                transition: 'background 120ms ease, border-color 120ms ease, color 120ms ease',
              }}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================
   STEP — Zusammenfassung (Netto-Kalkulation pro Zeile)
   ============================================================ */

// Parse- und Format-Helpers für Preisangaben (z. B. "29,99 €")
const _parsePrice = (str) =>
  parseFloat(String(str).replace(/[€\s]/g, '').replace('.', '').replace(',', '.')) || 0;
const _fmtEur = (n) =>
  n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';

// Berechnet pro Artikel, was passiert (Aktion, Betrag, Kategorie).
// Kategorien: 'refund' (Geld/Guthaben zurück), 'voucher' (Shop-Gutschein), 'exchange' (reiner Tausch)
function buildSummaryLines({ selectedItems, decisions, exchangeDetails, options, partialPcts, i }) {
  const defaultPartialPct = Math.max(
    1,
    Math.min(99, Number(options?.partial_refund_percent) || 25)
  );
  return ORDER_ITEMS
    .filter((it) => selectedItems.includes(it.id))
    .map((it) => {
      const price = _parsePrice(it.price);
      const dec = decisions?.[it.id] || 'return';
      const details = exchangeDetails?.[it.id] || {};
      if (dec === 'return') {
        return { item: it, action: 'Zurücksenden', detail: 'Wird erstattet', amount: price, category: 'refund' };
      }
      if (dec === 'partial_refund') {
        // %-Satz pro Item aus Last-Chance-Annahme, sonst Fallback
        const itemPct = partialPcts?.[it.id] ?? defaultPartialPct;
        const refund = (price * itemPct) / 100;
        return {
          item: it,
          action: 'Behalten mit Rabatt',
          detail: `${itemPct} % Preisnachlass — Artikel behalten`,
          amount: refund,
          category: 'refund',
        };
      }
      if (dec === 'exchange_variant') {
        const parts = [];
        if (details.size) parts.push(`Größe ${details.size}`);
        if (details.color) parts.push(details.color);
        return {
          item: it,
          action: 'Umtausch',
          detail: parts.length ? `Tausch auf ${parts.join(' · ')}` : 'Andere Variante',
          amount: 0,
          category: 'exchange',
        };
      }
      if (dec === 'exchange_shop') {
        return {
          item: it,
          action: 'Umtausch per Gutschein',
          detail: 'Shop-Gutschein zum Einlösen im Shop',
          amount: price,
          category: 'voucher',
        };
      }
      return { item: it, action: '—', detail: '', amount: 0, category: 'refund' };
    });
}

function Step4({
  selectedItems, selectedReasons, primaryColor, onNext, onBack,
  brandName, impressum, datenschutz, widerruf, t, language, onLanguageChange, i, logoPreview,
  decisions, exchangeDetails, creditMethod, options, creditOptions, partialPcts,
  progressStep = 6, progressTotal = 6,
}) {
  const lines = buildSummaryLines({ selectedItems, decisions, exchangeDetails, options, partialPcts, i });
  const refundSum = lines.filter((l) => l.category === 'refund').reduce((s, l) => s + l.amount, 0);
  const voucherSum = lines.filter((l) => l.category === 'voucher').reduce((s, l) => s + l.amount, 0);
  const hasRefund = refundSum > 0;
  const hasVoucher = voucherSum > 0;

  const refundMethodLabel = (() => {
    if (!hasRefund) return null;
    if (creditMethod === 'shop') return 'Shop-Guthaben';
    if (creditMethod === 'voucher') return 'Gutscheincode';
    return 'Geld zurück auf Zahlungsmittel';
  })();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      <PortalHeader brandName={brandName} onBack={onBack} t={t} language={language} onLanguageChange={onLanguageChange} logoPreview={logoPreview} />
      <ProgressBar step={progressStep} total={progressTotal} color={primaryColor} t={t} i={i} />

      <h2 style={{
        fontSize: t.h2, fontWeight: 700, color: C.text,
        margin: `0 0 ${t.gap * 0.5}px`,
      }}>
        {i.summaryTitle}
      </h2>
      <p style={{
        fontSize: t.caption, color: C.textMuted,
        margin: `0 0 ${t.gap}px`,
      }}>
        Bitte prüfe deine Entscheidungen vor dem Abschicken.
      </p>

      {/* Scrollable body */}
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', margin: `0 -${t.pad / 4}px`, padding: `0 ${t.pad / 4}px` }}>
        {/* Summary card — pro Artikel eine Zeile mit Kategorie-Pill + Betrag */}
        <div style={{
          border: `1px solid ${C.line}`,
          borderRadius: t.radius - 2,
          overflow: 'hidden',
          marginBottom: t.gap,
        }}>
          {lines.map((l, idx) => {
            const badge = (() => {
              if (l.category === 'refund') {
                return { label: l.action, bg: `${primaryColor}14`, fg: primaryColor };
              }
              if (l.category === 'voucher') {
                return { label: 'Gutschein', bg: '#ECFDF5', fg: '#047857' };
              }
              return { label: 'Umtausch', bg: '#F1F5F9', fg: '#475569' };
            })();
            const amountLabel =
              l.category === 'refund'
                ? `−${_fmtEur(l.amount)}`
                : l.category === 'voucher'
                  ? _fmtEur(l.amount)
                  : '± 0,00 €';
            const amountColor =
              l.category === 'refund'
                ? primaryColor
                : l.category === 'voucher'
                  ? '#059669'
                  : C.textFaint;
            return (
              <div
                key={l.item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: t.gap * 0.7,
                  padding: t.padCard,
                  borderBottom: idx < lines.length - 1 ? `1px solid ${C.lineFaint}` : 'none',
                }}
              >
                <ProductAvatar initial={l.item.initial} image={l.item.image} t={{ ...t, avatarSize: t.avatarSize * 0.75 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: t.body - 0.5, fontWeight: 600, color: C.text,
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    lineHeight: 1.3,
                  }}>
                    {l.item.name}
                  </div>
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                    marginTop: 4, minWidth: 0, maxWidth: '100%',
                  }}>
                    <span style={{
                      flexShrink: 0,
                      fontSize: t.caption - 1,
                      fontWeight: 600,
                      color: badge.fg,
                      background: badge.bg,
                      padding: '1px 6px',
                      borderRadius: 3,
                      letterSpacing: '-0.005em',
                      whiteSpace: 'nowrap',
                    }}>
                      {badge.label}
                    </span>
                    <span style={{
                      fontSize: t.caption - 0.5, color: C.textMuted,
                      minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}>
                      {l.detail}
                    </span>
                  </div>
                </div>
                <div style={{
                  fontSize: t.body - 0.5, fontWeight: 700, color: amountColor,
                  flexShrink: 0, fontVariantNumeric: 'tabular-nums',
                }}>
                  {amountLabel}
                </div>
              </div>
            );
          })}
        </div>

        {/* Totals — pro Kategorie eine Zeile */}
        {(hasRefund || hasVoucher) && (
          <div style={{
            border: `1px solid ${C.line}`,
            borderRadius: t.radius - 2,
            padding: t.padCard,
            marginBottom: t.gap,
            display: 'flex', flexDirection: 'column', gap: 8,
          }}>
            {hasRefund && (
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
              }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: t.caption, fontWeight: 600, color: C.text }}>
                    Erstattung
                  </div>
                  {refundMethodLabel && (
                    <div style={{ fontSize: t.caption - 1, color: C.textMuted, marginTop: 1 }}>
                      via {refundMethodLabel}
                    </div>
                  )}
                </div>
                <div style={{
                  fontSize: t.h2 - 1, fontWeight: 700, color: C.text,
                  fontVariantNumeric: 'tabular-nums',
                }}>
                  {_fmtEur(refundSum)}
                </div>
              </div>
            )}
            {hasRefund && hasVoucher && (
              <div style={{ height: 1, background: C.lineFaint }} />
            )}
            {hasVoucher && (
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
              }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: t.caption, fontWeight: 600, color: C.text }}>
                    Shop-Gutschein
                  </div>
                  <div style={{ fontSize: t.caption - 1, color: C.textMuted, marginTop: 1 }}>
                    einzulösen im Shop
                  </div>
                </div>
                <div style={{
                  fontSize: t.h2 - 1, fontWeight: 700, color: '#059669',
                  fontVariantNumeric: 'tabular-nums',
                }}>
                  {_fmtEur(voucherSum)}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Info notice */}
        <div style={{
          display: 'flex', gap: t.gap * 0.75,
          padding: t.padCard,
          background: C.infoBg,
          borderRadius: t.radius - 2,
          border: `1px solid ${C.infoBorder}`,
          marginBottom: t.gap,
        }}>
          <Info size={t.iconSm} color={C.infoText} style={{ flexShrink: 0, marginTop: 1 }} />
          <p style={{
            fontSize: t.caption, color: C.infoText,
            margin: 0, lineHeight: 1.5,
          }}>
            Nach dem Abschicken erhältst du eine E-Mail mit allen Details und
            {hasVoucher ? ' deinem Gutscheincode, sobald er aktiv ist.' : ' dem weiteren Ablauf.'}
          </p>
        </div>
      </div>

      {/* Nav */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: t.gap, marginTop: t.gap, flexShrink: 0 }}>
        <SecondaryButton label={i.back} onClick={onBack} t={t} icon={ChevronLeft} />
        <PrimaryButton label={i.submit} onClick={onNext} color={primaryColor} t={t} />
      </div>

      <PortalFooter impressum={impressum} datenschutz={datenschutz} widerruf={widerruf} t={t} language={language} />
    </div>
  );
}

/* ============================================================
   STEP — Erfolg (inkl. Gutschein-Box bei Produkt-Umtausch)
   ============================================================ */

function Step5({
  brandName, primaryColor, onReset, impressum, datenschutz, widerruf,
  t, language, onLanguageChange, i, logoPreview,
  rmaNumber, voucherCode,
  selectedItems = [], decisions = {},
  shopUrl,
}) {
  const iconSize = t.avatarSize * 1.1;

  // Alle exchange_shop Artikel = Gutschein-Breakdown
  const voucherItems = ORDER_ITEMS.filter(
    (it) => selectedItems.includes(it.id) && decisions[it.id] === 'exchange_shop'
  );
  const voucherTotal = voucherItems.reduce((s, it) => s + _parsePrice(it.price), 0);
  // In der Preview (ohne Submit-Klick) zeigen wir trotzdem einen Demo-Code,
  // damit der Shop-Betreiber die Box sieht.
  const effectiveCode = voucherCode || (voucherTotal > 0 ? 'RMA-DEMO42' : null);
  const showVoucher = voucherTotal > 0 && !!effectiveCode;

  // Shop-URL mit pre-applied Discount (Shopify-Standard: ?discount=CODE)
  const redeemUrl = shopUrl && effectiveCode
    ? `${shopUrl}?discount=${encodeURIComponent(effectiveCode)}`
    : `#/shop?discount=${encodeURIComponent(effectiveCode || '')}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      <PortalHeader brandName={brandName} onBack={onReset} showBack={false} t={t} language={language} onLanguageChange={onLanguageChange} logoPreview={logoPreview} />

      <div style={{
        flex: 1, minHeight: 0, overflowY: 'auto',
        display: 'flex', flexDirection: 'column',
        alignItems: 'stretch',
        paddingTop: t.gap * 0.5,
      }}>
        {/* Compact Header — zentriert, kleiner Check + Titel + RMA-Badge */}
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          textAlign: 'center', marginBottom: t.gap,
        }}>
          <div style={{
            width: 40, height: 40,
            borderRadius: 999,
            background: C.successBg,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: t.gap * 0.5,
          }}>
            <CheckCircle size={22} color={C.successText} strokeWidth={2} />
          </div>
          <h2 style={{
            fontSize: t.h2, fontWeight: 700, color: C.text,
            margin: 0, letterSpacing: '-0.01em',
          }}>
            {i.successTitle}
          </h2>
          {(rmaNumber || effectiveCode) && (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              marginTop: 5,
              padding: '2px 8px',
              background: C.bg,
              border: `1px solid ${C.lineFaint}`,
              borderRadius: 999,
              fontSize: t.caption - 1,
              fontWeight: 600,
              color: C.textMuted,
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              letterSpacing: '0.04em',
            }}>
              {rmaNumber || effectiveCode}
            </div>
          )}
          <p style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            fontSize: t.caption, color: C.textMuted,
            margin: `${t.gap * 0.35}px 0 0`,
            lineHeight: 1.4,
          }}>
            <Mail size={11} strokeWidth={2} />
            Bestätigung wurde per E-Mail verschickt
          </p>
        </div>

        {/* Voucher-Box — nur bei Produkt-Umtausch */}
        {showVoucher && (
          <div style={{
            width: '100%',
            margin: `${t.gap * 1.2}px 0 0`,
            background: 'linear-gradient(135deg, #ECFDF5 0%, #F0FDF4 100%)',
            borderRadius: t.radius - 2,
            border: '1px solid #A7F3D0',
            padding: t.padCard,
            textAlign: 'left',
          }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 5,
              fontSize: t.caption - 1, fontWeight: 600,
              color: '#047857',
              letterSpacing: '0.08em', textTransform: 'uppercase',
              marginBottom: 4,
            }}>
              <span style={{
                width: 6, height: 6, borderRadius: '50%', background: '#10B981',
                display: 'inline-block', flexShrink: 0,
                boxShadow: '0 0 0 3px rgba(16,185,129,0.18)',
              }} />
              Sofort aktiv · Dein Gutschein
            </div>
            <div style={{
              fontSize: t.h1, fontWeight: 700, color: C.text,
              fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.01em',
              marginBottom: t.gap * 0.5,
            }}>
              {_fmtEur(voucherTotal)}
            </div>

            {/* Breakdown — nur bei 2+ Umtausch-Artikeln */}
            {voucherItems.length > 1 && (
              <div style={{
                background: 'rgba(255,255,255,0.6)',
                border: '1px solid #A7F3D0',
                borderRadius: t.radius - 4,
                padding: `${t.gap * 0.5}px ${t.gap * 0.7}px`,
                marginBottom: t.gap * 0.6,
              }}>
                <div style={{
                  fontSize: t.caption - 1, fontWeight: 600, color: '#065F46',
                  marginBottom: 5,
                }}>
                  Setzt sich zusammen aus
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {voucherItems.map((it) => (
                    <div key={it.id} style={{
                      display: 'flex', alignItems: 'center', gap: 7,
                    }}>
                      <ProductAvatar initial={it.initial} image={it.image} t={{ ...t, avatarSize: 22 }} />
                      <span style={{
                        flex: 1, minWidth: 0,
                        fontSize: t.caption, color: C.text,
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                      }}>
                        {it.name}
                      </span>
                      <span style={{
                        fontSize: t.caption, fontWeight: 600, color: '#047857',
                        fontVariantNumeric: 'tabular-nums',
                      }}>
                        {it.price}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Code */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: `${t.gap * 0.5}px ${t.gap * 0.7}px`,
              background: '#FFFFFF',
              border: '1px dashed #86EFAC',
              borderRadius: t.radius - 4,
              marginBottom: t.gap * 0.6,
            }}>
              <span style={{
                flex: 1, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                fontSize: t.caption + 0.5, fontWeight: 600, color: C.text,
                letterSpacing: '0.04em',
              }}>
                {effectiveCode}
              </span>
              <span style={{ fontSize: t.caption - 1, color: C.textMuted }}>
                Code
              </span>
            </div>

            {/* CTA — Im Shop einlösen */}
            <a
              href={redeemUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                width: '100%',
                padding: `${t.gap * 0.65}px 0`,
                borderRadius: t.radius - 4,
                background: '#059669',
                color: '#FFFFFF',
                fontSize: t.caption + 0.5,
                fontWeight: 600,
                textDecoration: 'none',
                letterSpacing: '-0.005em',
                marginBottom: t.gap * 0.6,
              }}
            >
              Jetzt im Shop einlösen
              <ChevronLeft
                size={t.iconSm}
                strokeWidth={2}
                style={{ transform: 'rotate(180deg)' }}
              />
            </a>

            {/* Hold-Info */}
            <div style={{
              display: 'flex', gap: 6, alignItems: 'flex-start',
              fontSize: t.caption - 0.5, color: C.textMuted, lineHeight: 1.45,
            }}>
              <Info size={t.iconSm * 0.8} color="#059669" style={{ flexShrink: 0, marginTop: 1 }} />
              <span>
                Deine neue Bestellung wird <strong style={{ color: '#047857', fontWeight: 600 }}>versendet, sobald deine Rücksendung bei uns eingegangen ist</strong>.
              </span>
            </div>
          </div>
        )}

        {/* Primary Action — Retourenlabel herunterladen */}
        <div style={{ marginTop: t.gap * 0.8 }}>
          <PrimaryButton
            label={i.downloadLabel}
            color={primaryColor}
            t={t}
            icon={Download}
          />
        </div>

        {/* Timeline — Was passiert als Nächstes */}
        <div style={{
          marginTop: t.gap * 1.2,
          textAlign: 'left',
        }}>
          <div style={{
            fontSize: t.caption - 1,
            fontWeight: 600,
            color: C.textFaint,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            marginBottom: t.gap * 0.7,
          }}>
            {i.nextSteps || 'So geht es weiter'}
          </div>
          {(() => {
            const steps = [
              { icon: Package,     title: 'Paket verpacken',         hint: 'Artikel in die Originalverpackung oder ein stabiles Paket' },
              { icon: Truck,       title: 'Bei Post oder DHL abgeben', hint: 'Label aufkleben und am Schalter abgeben' },
              { icon: Eye,         title: 'Wir prüfen deine Rücksendung', hint: 'Sobald das Paket bei uns eintrifft (2–3 Werktage)' },
              showVoucher
                ? { icon: RefreshCw, title: 'Ersatz-Bestellung wird versendet', hint: 'Deine neue Bestellung geht raus, sobald die Retoure geprüft ist' }
                : { icon: Wallet,    title: 'Erstattung wird ausgezahlt',       hint: 'Geld zurück auf dein Zahlungsmittel (1–3 Bankarbeitstage)' },
            ];
            return steps.map((s, idx) => {
              const isLast = idx === steps.length - 1;
              return (
                <div key={idx} style={{
                  display: 'flex', alignItems: 'flex-start', gap: t.gap * 0.7,
                  position: 'relative',
                }}>
                  {/* Icon-Column mit Verbindungslinie */}
                  <div style={{
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', flexShrink: 0,
                    paddingBottom: isLast ? 0 : t.gap * 0.4,
                  }}>
                    <div style={{
                      width: 28, height: 28,
                      borderRadius: '50%',
                      background: '#FFFFFF',
                      border: `1.5px solid ${C.line}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <s.icon size={12} color={C.textMuted} strokeWidth={2} />
                    </div>
                    {!isLast && (
                      <div style={{
                        flex: 1,
                        width: 1.5,
                        background: C.lineFaint,
                        marginTop: 2,
                        minHeight: 16,
                      }} />
                    )}
                  </div>
                  {/* Text */}
                  <div style={{
                    flex: 1, minWidth: 0,
                    paddingBottom: isLast ? 0 : t.gap * 0.9,
                    paddingTop: 2,
                  }}>
                    <div style={{
                      fontSize: t.caption + 0.5,
                      fontWeight: 600,
                      color: C.text,
                      lineHeight: 1.3,
                    }}>
                      {s.title}
                    </div>
                    <div style={{
                      fontSize: t.caption - 0.5,
                      color: C.textMuted,
                      marginTop: 2,
                      lineHeight: 1.45,
                    }}>
                      {s.hint}
                    </div>
                  </div>
                </div>
              );
            });
          })()}
        </div>

        {/* Neue Retoure anmelden — dezenter Link */}
        <button
          type="button"
          onClick={onReset}
          style={{
            display: 'block',
            width: '100%',
            marginTop: t.gap * 1.2,
            padding: `${t.gap * 0.6}px 0`,
            background: 'transparent',
            border: 'none',
            fontSize: t.caption,
            fontWeight: 500,
            color: C.textMuted,
            cursor: 'pointer',
            textAlign: 'center',
            transition: 'color 0.12s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = C.text)}
          onMouseLeave={(e) => (e.currentTarget.style.color = C.textMuted)}
        >
          {i.newReturn}
        </button>
      </div>

      <PortalFooter impressum={impressum} datenschutz={datenschutz} widerruf={widerruf} t={t} language={language} />
    </div>
  );
}

/* ============================================================
   MAIN COMPONENT
   ============================================================ */

/* ============================================================
   STEP FLOW — dynamisch zusammengesetzt basierend auf Decisions
   ============================================================
   Key-Reihenfolge:  login → items → reasons → decision →
                     exchange-details? → refund-method? → summary → success
   „?" bedeutet conditional (nur wenn relevant).
*/

const ALL_STEP_LABELS = {
  login: 'Login',
  items: 'Artikel',
  reasons: 'Grund',
  decision: 'Entscheidung',
  'exchange-details': 'Umtausch',
  'refund-method': 'Erstattung',
  summary: 'Zusammenfassung',
  success: 'Erfolg',
};

export function computeActiveSteps({ selectedItems, decisions, partialEnabled }) {
  const defaultDec = partialEnabled ? 'partial_refund' : 'return';
  const anyItems = selectedItems.length > 0;
  const decs = selectedItems.map((id) => decisions?.[id] || defaultDec);
  const hasExchange = decs.some(
    (d) => d === 'exchange' || d === 'exchange_variant' || d === 'exchange_shop'
  );
  const hasReturn = decs.some((d) => d === 'return');
  const hasPartial = decs.some((d) => d === 'partial_refund');

  const steps = ['login', 'items', 'reasons', 'decision'];
  if (anyItems && hasExchange) steps.push('exchange-details');
  if (anyItems && (hasReturn || hasPartial)) steps.push('refund-method');
  steps.push('summary');
  return steps;
}

// Labels für einzelne Step-Keys — wird von der Settings-Preview mitbenutzt
export const STEP_LABELS = {
  login: 'Login',
  items: 'Artikel',
  reasons: 'Grund',
  decision: 'Entscheidung',
  'exchange-details': 'Umtausch',
  'refund-method': 'Erstattung',
  summary: 'Zusammenfassung',
  success: 'Erfolg',
};

export default function PortalPreviewContent({
  logoPreview,
  subdomain,
  brandName,
  primaryColor,
  backgroundStyle,
  customBackground,
  impressum,
  datenschutz,
  widerruf,
  isMobile,
  // Optional props for controlled preview mode
  options,
  creditOptions,
  controlledStep,      // numerical step index (1..n) — mapped to activeSteps
  highlightKey,        // data-hl value to pulse + scroll to
  onHighlightConsumed, // callback after pulse finishes
  demoMode,            // when true, pre-fill selected items & reasons
}) {
  const effectiveBrandName = brandName || 'Dein Shop';
  const t = getTokens(isMobile);

  const [currentStepKey, setCurrentStepKey] = useState(demoMode ? 'decision' : 'login');
  const [selectedItems, setSelectedItems] = useState(demoMode ? [1, 2] : []);
  const [selectedReasons, setSelectedReasons] = useState(
    demoMode ? { 1: 'wrong_size', 2: 'dont_like' } : {}
  );
  const [otherTexts, setOtherTexts] = useState({});
  const [language, setLanguage] = useState('DE');
  const [decisions, setDecisions] = useState(() => {
    if (!demoMode) return {};
    // Demo-Vorbefüllung: Item 1 tauscht, Item 2 bleibt auf default.
    // So sieht der Shop-Betreiber auf der Preview alle conditional Steps.
    const dec = {};
    const anyExchangeOn =
      !!options?.exchange_enabled || !!options?.exchange_different_product_enabled;
    if (anyExchangeOn) {
      dec[1] = options?.exchange_enabled ? 'exchange_variant' : 'exchange_shop';
    }
    return dec;
  });
  const [creditMethod, setCreditMethod] = useState('refund');
  // Umtausch-State pro Artikel: { [itemId]: { size, color, shopProduct } }
  const [exchangeDetails, setExchangeDetails] = useState({});
  // Angenommener Teil-Erstattungs-Prozentsatz pro Artikel.
  // Wird vom Last-Chance-Modal (oder direkter Tile-Klick) gesetzt und
  // zieht sich durch Step5 + Summary, damit alle Beträge konsistent sind.
  const [partialPcts, setPartialPcts] = useState({});
  const setPartialPct = (itemId, pct) =>
    setPartialPcts((prev) => ({ ...prev, [itemId]: pct }));
  // RMA-Nummer + optionaler Shop-Gutscheincode (werden beim Abschicken gesetzt)
  const [rmaNumber, setRmaNumber] = useState(null);
  const [voucherCode, setVoucherCode] = useState(null);

  const partialEnabled = !!options?.partial_refund_enabled;
  const activeSteps = computeActiveSteps({
    selectedItems,
    decisions,
    partialEnabled,
  });

  // Controlled step sync (1-indexed → activeSteps-Index)
  useEffect(() => {
    if (controlledStep == null) return;
    // Auch "success" erreichbar, falls Preview das Ende zeigen möchte
    if (controlledStep > activeSteps.length) {
      setCurrentStepKey('success');
      return;
    }
    const idx = Math.max(0, Math.min(activeSteps.length - 1, controlledStep - 1));
    setCurrentStepKey(activeSteps[idx]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controlledStep]);

  // Demo-Mode: Options-Änderungen synchronisieren die Demo-Decisions,
  // damit Preview-Steps korrekt conditional erscheinen
  useEffect(() => {
    if (!demoMode) return;
    const anyExchangeOn =
      !!options?.exchange_enabled || !!options?.exchange_different_product_enabled;
    setDecisions((prev) => {
      const next = { ...prev };
      if (anyExchangeOn) {
        // item 1 tauscht — variant bevorzugt, sonst shop
        next[1] = options?.exchange_enabled ? 'exchange_variant' : 'exchange_shop';
      } else {
        delete next[1];
      }
      return next;
    });
  }, [
    demoMode,
    options?.exchange_enabled,
    options?.exchange_different_product_enabled,
  ]);

  const currentStepIndex = activeSteps.indexOf(currentStepKey);
  // Navigation helper — immer über activeSteps (überspringt conditionals)
  const goToStep = (key) => setCurrentStepKey(key);
  const goNext = () => {
    if (currentStepKey === 'summary') {
      // Submit → RMA-Nummer immer, Shop-Gutschein nur bei Produkt-Umtausch
      const rma = 'RMA-' + Math.random().toString(36).slice(2, 8).toUpperCase();
      setRmaNumber(rma);
      const hasShopExchange = selectedItems.some(
        (id) => decisions[id] === 'exchange_shop'
      );
      if (hasShopExchange) {
        // Für das Mock nutzen wir denselben Code für RMA und Voucher,
        // real gibt's dafür zwei separate Identifier vom Backend.
        setVoucherCode(rma);
      }
      setCurrentStepKey('success');
      return;
    }
    const idx = activeSteps.indexOf(currentStepKey);
    if (idx >= 0 && idx < activeSteps.length - 1) {
      setCurrentStepKey(activeSteps[idx + 1]);
    }
  };
  const goBack = () => {
    const idx = activeSteps.indexOf(currentStepKey);
    if (idx > 0) setCurrentStepKey(activeSteps[idx - 1]);
  };

  const handleItemToggle = (itemId) => {
    setSelectedItems((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleReasonSelect = (itemId, reasonId) => {
    setSelectedReasons((prev) => ({ ...prev, [itemId]: reasonId }));
  };

  const handleOtherText = (itemId, text) => {
    setOtherTexts((prev) => ({ ...prev, [itemId]: text }));
  };

  const handleReset = () => {
    setCurrentStepKey('login');
    setSelectedItems([]);
    setSelectedReasons({});
    setOtherTexts({});
    setDecisions({});
    setCreditMethod('refund');
    setExchangeDetails({});
    setRmaNumber(null);
    setVoucherCode(null);
  };

  const handleDecisionChange = (itemId, decision) => {
    setDecisions((prev) => ({ ...prev, [itemId]: decision }));
  };

  const handleExchangeDetailChange = (itemId, patch) => {
    setExchangeDetails((prev) => ({
      ...prev,
      [itemId]: { ...(prev[itemId] || {}), ...patch },
    }));
  };

  const renderBackground = () => {
    const base = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };
    if (backgroundStyle === 'sanft') {
      return <div style={{ ...base, background: 'linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 100%)' }} />;
    }
    if (backgroundStyle === 'getoent') {
      return <div style={{ ...base, background: `linear-gradient(135deg, ${primaryColor}22 0%, ${primaryColor}0C 55%, #FFFFFF 100%)` }} />;
    }
    if (backgroundStyle === 'dunkel') {
      return <div style={{ ...base, background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)' }} />;
    }
    if (backgroundStyle === 'custom' && customBackground) {
      return <img src={customBackground} alt="" style={{ ...base, width: '100%', height: '100%', objectFit: 'cover' }} />;
    }
    return <div style={{ ...base, background: '#FFFFFF' }} />;
  };

  const i = useTranslation(language);

  // Progress-Bar: Success zählt nicht mit; Rest ist dynamisch
  const progressSteps = activeSteps.filter((k) => k !== 'success');
  const progressIdx = progressSteps.indexOf(currentStepKey);

  const commonProps = {
    brandName: effectiveBrandName,
    primaryColor,
    impressum,
    datenschutz,
    widerruf,
    t,
    i,
    language,
    onLanguageChange: setLanguage,
    logoPreview,
    isMobile,
    demoMode,
    // Dynamischer Fortschritt
    progressStep: progressIdx >= 0 ? progressIdx + 1 : 1,
    progressTotal: progressSteps.length,
    // Teil-Erstattungs-Prozente pro Item (angenommenes Last-Chance-Level)
    partialPcts,
    onPartialPctChange: setPartialPct,
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
      {renderBackground()}

      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: isMobile ? 10 : 16,
      }}>
        <div
          style={{
            width: '100%',
            maxWidth: isMobile ? 280 : 320,
            maxHeight: '100%',
            display: 'flex',
            flexDirection: 'column',
            background: '#FFFFFF',
            borderRadius: t.radius + 4,
            boxShadow: '0 20px 60px rgba(15, 23, 42, 0.12), 0 4px 16px rgba(15, 23, 42, 0.06)',
            padding: t.pad,
            boxSizing: 'border-box',
            fontFamily: 'inherit',
            overflow: 'hidden',
          }}
        >
          {currentStepKey === 'login' && (
            <Step1
              {...commonProps}
              logoPreview={logoPreview}
              onNext={goNext}
            />
          )}
          {currentStepKey === 'items' && (
            <Step2
              {...commonProps}
              selectedItems={selectedItems}
              onToggle={handleItemToggle}
              onNext={goNext}
              onBack={goBack}
            />
          )}
          {currentStepKey === 'reasons' && (
            <Step3
              {...commonProps}
              selectedItems={selectedItems}
              selectedReasons={selectedReasons}
              otherTexts={otherTexts}
              onReasonSelect={handleReasonSelect}
              onOtherText={handleOtherText}
              onNext={goNext}
              onBack={goBack}
              customerFields={options?.customer_fields}
            />
          )}
          {currentStepKey === 'decision' && (
            <Step4Decision
              {...commonProps}
              selectedItems={selectedItems}
              selectedReasons={selectedReasons}
              options={options}
              decisions={decisions}
              onDecisionChange={handleDecisionChange}
              onNext={goNext}
              onBack={goBack}
            />
          )}
          {currentStepKey === 'exchange-details' && (
            <StepExchangeDetails
              {...commonProps}
              selectedItems={selectedItems}
              decisions={decisions}
              onDecisionChange={handleDecisionChange}
              exchangeDetails={exchangeDetails}
              onExchangeDetailChange={handleExchangeDetailChange}
              options={options}
              onNext={goNext}
              onBack={goBack}
            />
          )}
          {currentStepKey === 'refund-method' && (
            <Step5Erstattung
              {...commonProps}
              selectedItems={selectedItems}
              creditOptions={creditOptions}
              decisions={decisions}
              creditMethod={creditMethod}
              onCreditMethodChange={setCreditMethod}
              options={options}
              onNext={goNext}
              onBack={goBack}
            />
          )}
          {currentStepKey === 'summary' && (
            <Step4
              {...commonProps}
              selectedItems={selectedItems}
              selectedReasons={selectedReasons}
              decisions={decisions}
              exchangeDetails={exchangeDetails}
              creditMethod={creditMethod}
              options={options}
              creditOptions={creditOptions}
              onNext={goNext}
              onBack={goBack}
            />
          )}
          {currentStepKey === 'success' && (
            <Step5
              {...commonProps}
              onReset={handleReset}
              rmaNumber={rmaNumber}
              voucherCode={voucherCode}
              shopUrl={subdomain ? `https://${subdomain.split('/')[0]}` : null}
              selectedItems={selectedItems}
              decisions={decisions}
            />
          )}
        </div>
      </div>
    </div>
  );
}
