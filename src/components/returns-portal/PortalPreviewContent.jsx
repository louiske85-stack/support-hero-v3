import React, { useState } from 'react';
import {
  Check, Package, Info, CheckCircle, Download,
  ChevronLeft, ChevronDown, Globe,
  Ruler, Heart, Star, ArrowLeftRight, Wrench, MessageCircle,
} from 'lucide-react';

/* ============================================================
   MOCK DATA
   ============================================================ */

const ORDER_DATA = {
  orderNumber: '1017',
  date: '28.1.2026',
  total: '199,97 €',
};

const ORDER_ITEMS = [
  { id: 1, name: 'Basic T-Shirt Schwarz', variant: 'Größe M, Schwarz', price: '29,99 €', initial: 'B', eligible: true },
  { id: 2, name: 'Slim Fit Jeans Blue', variant: 'Größe 32/34, Blau', price: '79,99 €', initial: 'S', eligible: true },
  { id: 3, name: 'Sneaker Classic White', variant: 'Größe 42, Weiß', price: '89,99 €', initial: 'S', eligible: false, expiredAt: '11.02.2026' },
];

/* ============================================================
   TRANSLATIONS
   ============================================================ */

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
        inputH: 32, btnH: 34, iconSm: 14, iconMd: 16,
        avatarSize: 36, progressH: 3,
      }
    : {
        h1: 18, h2: 14, body: 12.5, label: 11, caption: 10,
        pad: 18, padCard: 14, gap: 10, radius: 12,
        inputH: 38, btnH: 40, iconSm: 15, iconMd: 18,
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

function ProductAvatar({ initial, t }) {
  return (
    <div style={{
      width: t.avatarSize, height: t.avatarSize,
      borderRadius: t.radius - 2,
      background: C.lineFaint,
      border: `1px solid ${C.line}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: t.body, fontWeight: 600, color: C.textFaint,
      flexShrink: 0,
    }}>
      {initial}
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
];

function LanguageSelector({ value, onChange, t }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);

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
          display: 'inline-flex', alignItems: 'center', gap: 3,
          height: 24, padding: '0 6px',
          border: `1px solid ${C.line}`,
          borderRadius: 6, background: C.surface,
          fontSize: t.caption, fontWeight: 500, color: C.textMuted,
          cursor: 'pointer',
          transition: 'border-color 0.12s',
        }}
      >
        <Globe size={10} strokeWidth={2} />
        {value}
        <ChevronDown size={9} strokeWidth={2} style={{
          transform: open ? 'rotate(180deg)' : 'none',
          transition: 'transform 0.15s',
        }} />
      </button>
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', right: 0, zIndex: 50,
          minWidth: 120, background: C.surface,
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
                  width: '100%', padding: '6px 8px',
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
                <span>{lang.label}</span>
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
  if (!impressum && !datenschutz && !widerruf) return null;
  const labels = FOOTER_LABELS[language] || FOOTER_LABELS.DE;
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
      display: 'flex', justifyContent: 'center', gap: 12,
      marginTop: t.gap * 1.5,
      fontSize: t.caption, color: C.textFaint,
    }}>
      {impressum && <Link href={impressum}>{labels.impressum}</Link>}
      {datenschutz && <Link href={datenschutz}>{labels.datenschutz}</Link>}
      {widerruf && <Link href={widerruf}>{labels.widerruf}</Link>}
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

function Step1({ brandName, primaryColor, onNext, impressum, datenschutz, widerruf, t, logoPreview, language, onLanguageChange, i }) {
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

      <div style={{ marginTop: t.gap * 1.5 }}>
        <PrimaryButton label={i.next} onClick={onNext} color={primaryColor} t={t} />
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

      <ProductAvatar initial={item.initial} t={t} />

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

function Step2({ selectedItems, onToggle, primaryColor, onNext, onBack, brandName, impressum, datenschutz, widerruf, t, language, onLanguageChange, i, logoPreview }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      <PortalHeader brandName={brandName} onBack={onBack} t={t} language={language} onLanguageChange={onLanguageChange} logoPreview={logoPreview} />
      <ProgressBar step={2} total={4} color={primaryColor} t={t} i={i} />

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
function NoteInput({ noteText, onNoteText, t, placeholder }) {
  const compact = t.pad <= 14;
  return (
    <div style={{ marginTop: t.gap * 0.75 }}>
      <label style={{
        display: 'block', marginBottom: 3,
        fontSize: t.caption, fontWeight: 500,
        color: C.textMuted,
      }}>
        Notiz *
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

function Step3({ selectedItems, selectedReasons, otherTexts, onReasonSelect, onOtherText, primaryColor, onNext, onBack, brandName, impressum, datenschutz, widerruf, t, language, onLanguageChange, i, logoPreview }) {
  const items = ORDER_ITEMS.filter((item) => selectedItems.includes(item.id));
  const allComplete = items.every((item) =>
    selectedReasons[item.id] && otherTexts[item.id]?.trim()
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      <PortalHeader brandName={brandName} onBack={onBack} t={t} language={language} onLanguageChange={onLanguageChange} logoPreview={logoPreview} />
      <ProgressBar step={3} total={4} color={primaryColor} t={t} i={i} />

      <h2 style={{
        fontSize: t.h2, fontWeight: 700, color: C.text,
        margin: `0 0 ${t.gap * 0.5}px`,
      }}>
        {i.reasonTitle}
      </h2>
      <p style={{
        fontSize: t.caption, color: C.textMuted,
        margin: `0 0 ${t.gap}px`,
      }}>
        {i.reasonSubtitle}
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
                <ProductAvatar initial={item.initial} t={{ ...t, avatarSize: t.avatarSize * 0.75 }} />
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
                {RETURN_REASONS.map((reason) => (
                  <ReasonTile
                    key={reason.id}
                    reason={reason}
                    reasonLabel={i.reasons[reason.id]}
                    selected={selectedReason}
                    onSelect={(reasonId) => onReasonSelect(item.id, reasonId)}
                    t={t}
                    primaryColor={primaryColor}
                  />
                ))}
              </div>

              {/* Note field — shown for every selected reason, always required */}
              {selectedReason && (
                <NoteInput
                  noteText={otherTexts[item.id]}
                  onNoteText={(text) => onOtherText(item.id, text)}
                  t={t}
                  placeholder={i.otherPlaceholder}
                />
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
   STEP 4 — Zusammenfassung
   ============================================================ */

function Step4({ selectedItems, selectedReasons, primaryColor, onNext, onBack, brandName, impressum, datenschutz, widerruf, t, language, onLanguageChange, i, logoPreview }) {
  const items = ORDER_ITEMS.filter((item) => selectedItems.includes(item.id));
  const totalCents = items.reduce((sum, item) => {
    const n = parseFloat(item.price.replace('.', '').replace(',', '.').replace('€', '').trim());
    return sum + (isNaN(n) ? 0 : n * 100);
  }, 0);
  const totalFormatted = (totalCents / 100).toLocaleString('de-DE', { minimumFractionDigits: 2 }) + ' €';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      <PortalHeader brandName={brandName} onBack={onBack} t={t} language={language} onLanguageChange={onLanguageChange} logoPreview={logoPreview} />
      <ProgressBar step={4} total={4} color={primaryColor} t={t} i={i} />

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
        {i.summarySubtitle}
      </p>

      {/* Summary card */}
      <div style={{
        border: `1px solid ${C.line}`,
        borderRadius: t.radius - 2,
        overflow: 'hidden',
        marginBottom: t.gap,
      }}>
        {items.map((item, idx) => {
          const reason = RETURN_REASONS.find((r) => r.id === selectedReasons[item.id]);
          return (
            <div key={item.id} style={{
              display: 'flex', alignItems: 'center', gap: t.gap,
              padding: t.padCard,
              borderBottom: idx < items.length - 1 ? `1px solid ${C.lineFaint}` : 'none',
            }}>
              <ProductAvatar initial={item.initial} t={{ ...t, avatarSize: t.avatarSize * 0.8 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontSize: t.body, fontWeight: 600, color: C.text,
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                }}>
                  {item.name}
                </div>
                <div style={{ fontSize: t.caption, color: C.textFaint, marginTop: 2 }}>
                  {(reason && i.reasons[reason.id]) || '—'}
                </div>
              </div>
              <div style={{
                fontSize: t.body, fontWeight: 600, color: C.text,
                flexShrink: 0, fontVariantNumeric: 'tabular-nums',
              }}>
                {item.price}
              </div>
            </div>
          );
        })}

        {/* Total */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: `${t.padCard}px ${t.padCard}px`,
          background: C.bg,
          borderTop: `1px solid ${C.line}`,
        }}>
          <span style={{ fontSize: t.body, fontWeight: 500, color: C.textMuted }}>
            {i.refundAmount}
          </span>
          <span style={{
            fontSize: t.h2, fontWeight: 700, color: C.text,
            fontVariantNumeric: 'tabular-nums',
          }}>
            {totalFormatted}
          </span>
        </div>
      </div>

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
          {i.infoLabel}
        </p>
      </div>

      {/* Nav */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: t.gap, marginTop: t.gap * 1.5, flexShrink: 0 }}>
        <SecondaryButton label={i.back} onClick={onBack} t={t} icon={ChevronLeft} />
        <PrimaryButton label={i.submit} onClick={onNext} color={primaryColor} t={t} />
      </div>

      <PortalFooter impressum={impressum} datenschutz={datenschutz} widerruf={widerruf} t={t} language={language} />
    </div>
  );
}

/* ============================================================
   STEP 5 — Erfolg
   ============================================================ */

function Step5({ brandName, primaryColor, onReset, impressum, datenschutz, widerruf, t, language, onLanguageChange, i, logoPreview }) {
  const iconSize = t.avatarSize * 1.2;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      <PortalHeader brandName={brandName} onBack={onReset} showBack={false} t={t} language={language} onLanguageChange={onLanguageChange} logoPreview={logoPreview} />

      <div style={{
        flex: 1, minHeight: 0, overflowY: 'auto',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        textAlign: 'center',
      }}>
        {/* Success icon */}
        <div style={{
          width: iconSize, height: iconSize,
          borderRadius: 999,
          background: C.successBg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: t.gap * 1.5,
        }}>
          <CheckCircle size={iconSize * 0.55} color={C.successText} strokeWidth={1.8} />
        </div>

        <h2 style={{
          fontSize: t.h1, fontWeight: 700, color: C.text,
          margin: 0,
        }}>
          {i.successTitle}
        </h2>
        <p style={{
          fontSize: t.body, color: C.textMuted,
          margin: `${t.gap * 0.5}px 0 0`,
          maxWidth: 240,
        }}>
          {i.successSubtitle}
        </p>

        {/* Next steps */}
        <div style={{
          width: '100%',
          margin: `${t.gap * 2}px 0`,
          background: C.bg,
          borderRadius: t.radius - 2,
          border: `1px solid ${C.lineFaint}`,
          padding: t.padCard,
          textAlign: 'left',
        }}>
          <div style={{
            fontSize: t.label, fontWeight: 600, color: C.text,
            marginBottom: t.gap,
          }}>
            {i.nextSteps}
          </div>
          {[i.step1, i.step2, i.step3, i.step4].map((step, idx) => (
            <div key={idx} style={{
              display: 'flex', alignItems: 'flex-start', gap: t.gap,
              padding: `${t.gap * 0.5}px 0`,
            }}>
              <span style={{
                fontSize: t.caption, fontWeight: 700,
                color: primaryColor, width: 16, flexShrink: 0,
                fontVariantNumeric: 'tabular-nums',
              }}>
                {idx + 1}.
              </span>
              <span style={{ fontSize: t.body, color: C.text }}>
                {step}
              </span>
            </div>
          ))}
        </div>

        {/* Download button */}
        <PrimaryButton
          label={i.downloadLabel}
          color={primaryColor}
          t={t}
          icon={Download}
        />

        <button
          type="button"
          onClick={onReset}
          style={{
            display: 'block',
            width: '100%',
            marginTop: t.gap,
            padding: `${t.gap}px 0`,
            background: 'transparent',
            border: 'none',
            fontSize: t.body,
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
}) {
  const effectiveBrandName = brandName || 'Dein Shop';
  const t = getTokens(isMobile);

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedReasons, setSelectedReasons] = useState({});
  const [otherTexts, setOtherTexts] = useState({});
  const [language, setLanguage] = useState('DE');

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
    setCurrentStep(1);
    setSelectedItems([]);
    setSelectedReasons({});
    setOtherTexts({});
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
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
      {renderBackground()}

      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: isMobile ? 10 : 16,
      }}>
        <div style={{
          width: '100%',
          maxWidth: isMobile ? 240 : 320,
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
        }}>
          {currentStep === 1 && (
            <Step1
              {...commonProps}
              logoPreview={logoPreview}
              onNext={() => setCurrentStep(2)}
            />
          )}
          {currentStep === 2 && (
            <Step2
              {...commonProps}
              selectedItems={selectedItems}
              onToggle={handleItemToggle}
              onNext={() => setCurrentStep(3)}
              onBack={() => setCurrentStep(1)}
            />
          )}
          {currentStep === 3 && (
            <Step3
              {...commonProps}
              selectedItems={selectedItems}
              selectedReasons={selectedReasons}
              otherTexts={otherTexts}
              onReasonSelect={handleReasonSelect}
              onOtherText={handleOtherText}
              onNext={() => setCurrentStep(4)}
              onBack={() => setCurrentStep(2)}
            />
          )}
          {currentStep === 4 && (
            <Step4
              {...commonProps}
              selectedItems={selectedItems}
              selectedReasons={selectedReasons}
              onNext={() => setCurrentStep(5)}
              onBack={() => setCurrentStep(3)}
            />
          )}
          {currentStep === 5 && (
            <Step5
              {...commonProps}
              onReset={handleReset}
            />
          )}
        </div>
      </div>
    </div>
  );
}
