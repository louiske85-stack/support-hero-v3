import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/api/apiClient';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';
import {
  Tag, ClipboardList, Camera, Plus,
  GripVertical, Trash2, Lock, MessageSquareText, Info,
  Copy, Sparkles, Wand2, ChevronDown, Globe, Type,
  MessageSquare, Pencil, X, Package, Languages,
} from 'lucide-react';
import SettingsPageShell, {
  SettingsSection,
  SettingsIsland,
  Toggle,
  FieldLabel,
  TextInput,
  TextArea,
  Divider,
  T,
} from '@/components/returns-settings/SettingsPageShell';
import PortalLivePreview from '@/components/returns-settings/PortalLivePreview';
import FlagIcon, { LANGUAGES as SHARED_LANGUAGES } from '@/components/returns-settings/FlagIcon';
import { STEP_LABELS } from '@/components/returns-portal/PortalPreviewContent';

const PORTAL_SETTINGS_KEY = 'returns_portal_settings';
const CUSTOMER_FIELDS_KEY = 'returns_portal_customer_fields';
const loadPortalBranding = () => {
  try {
    const raw = localStorage.getItem(PORTAL_SETTINGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
};
const loadCustomerFields = () => {
  try {
    const raw = localStorage.getItem(CUSTOMER_FIELDS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
};
const saveCustomerFieldsLocal = (value) => {
  try {
    localStorage.setItem(CUSTOMER_FIELDS_KEY, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

/* ------------------------------------------------------------ */
/*   DEFAULTS                                                   */
/*                                                              */
/*   Gründe sind jetzt Objekte: { id, label, requiresNote,      */
/*   locked? }. „Anderer Grund" ist fest am Ende, nicht         */
/*   löschbar und erzwingt immer eine Notiz.                    */
/* ------------------------------------------------------------ */

const OTHER_REASON_ID = 'other';

// Sprachen übernimmt die Kundenangaben-Seite 1:1 vom Portal — alle Sprachen,
// die das Live-Portal kann. Lowercase-Codes im Translations-Objekt.
const LANGUAGES = SHARED_LANGUAGES.map((l) => ({
  code: l.code.toLowerCase(),
  ccode: l.code,   // Flaggen-Code (UPPER)
  label: l.label,
}));

// Eingebautes Wörterbuch für die Standard-Retourengründe — damit die
// Auto-Übersetzung auch funktioniert, wenn der LLM-Dienst offline ist.
const REASON_DICT = {
  'passt nicht / falsche größe': {
    en: { label: "Doesn't fit / Wrong size", description: '' },
    fr: { label: 'Ne va pas / Mauvaise taille', description: '' },
    es: { label: 'No queda bien / Talla incorrecta', description: '' },
    it: { label: 'Non va bene / Taglia sbagliata', description: '' },
    nl: { label: 'Past niet / Verkeerde maat', description: '' },
  },
  'gefällt nicht': {
    en: { label: "Don't like it", description: '' },
    fr: { label: 'Ne me plaît pas', description: '' },
    es: { label: 'No me gusta', description: '' },
    it: { label: 'Non mi piace', description: '' },
    nl: { label: 'Bevalt me niet', description: '' },
  },
  'qualität entspricht nicht': {
    en: { label: 'Quality not as expected', description: '' },
    fr: { label: 'Qualité non conforme', description: '' },
    es: { label: 'Calidad no esperada', description: '' },
    it: { label: 'Qualità non adeguata', description: '' },
    nl: { label: 'Kwaliteit valt tegen', description: '' },
  },
  'falscher artikel geliefert': {
    en: { label: 'Wrong item delivered', description: '' },
    fr: { label: 'Mauvais article livré', description: '' },
    es: { label: 'Artículo incorrecto', description: '' },
    it: { label: 'Articolo errato', description: '' },
    nl: { label: 'Verkeerd artikel geleverd', description: '' },
  },
  'defekt / beschädigt': {
    en: { label: 'Damaged / defective', description: '' },
    fr: { label: 'Défectueux / endommagé', description: '' },
    es: { label: 'Defectuoso / dañado', description: '' },
    it: { label: 'Difettoso / danneggiato', description: '' },
    nl: { label: 'Defect / beschadigd', description: '' },
  },
  'anderer grund': {
    en: { label: 'Other reason', description: '' },
    fr: { label: 'Autre raison', description: '' },
    es: { label: 'Otro motivo', description: '' },
    it: { label: 'Altro motivo', description: '' },
    nl: { label: 'Andere reden', description: '' },
  },
};

function dictionaryTranslate(deLabel, _deDesc, targets) {
  const key = String(deLabel || '').trim().toLowerCase();
  const hit = REASON_DICT[key];
  if (!hit) return null;
  const out = {};
  targets.forEach((code) => {
    if (hit[code]) out[code] = hit[code];
  });
  return Object.keys(out).length ? out : null;
}

// Schema v4 pro Grund:
//   active                        — Grund ist im Portal sichtbar
//   translations[lang].{label,desc} — mehrsprachige Bezeichnung + Subtext
//   note / photo / condition       — jeweils Shown + Required
//   allowedDecisions               — welche Optionen der Kunde danach wählen darf
const DEFAULT_ALLOWED_DECISIONS = { return: true, exchange: true, keepWithDiscount: true };

function mkReason(id, label, opts = {}) {
  return {
    id,
    active: true,
    translations: { de: { label, description: '' } },
    noteShown: true,
    noteRequired: false,
    photoShown: false,
    photoRequired: false,
    conditionShown: false,
    conditionRequired: false,
    allowedDecisions: { ...DEFAULT_ALLOWED_DECISIONS },
    ...opts,
  };
}

const DEFAULT_REASONS = [
  mkReason('wrong_size', 'Passt nicht / Falsche Größe'),
  mkReason('dont_like',  'Gefällt nicht'),
  mkReason('quality',    'Qualität entspricht nicht',
    { noteRequired: true, photoShown: true, photoRequired: true }),
  mkReason('wrong_item', 'Falscher Artikel geliefert',
    { noteRequired: true, photoShown: true, photoRequired: true,
      allowedDecisions: { return: true, exchange: true, keepWithDiscount: false } }),
  mkReason('defective',  'Defekt / beschädigt',
    { noteRequired: true, photoShown: true, photoRequired: true,
      conditionShown: true,
      allowedDecisions: { return: true, exchange: false, keepWithDiscount: false } }),
];

const LOCKED_OTHER_REASON = {
  ...mkReason(OTHER_REASON_ID, 'Anderer Grund', {
    noteShown: true,
    noteRequired: true,   // bei „Anderer Grund" bleibt Notiz immer Pflicht
  }),
  locked: true,
};

const DEFAULT_CONDITIONS = ['Ungeöffnet', 'Geöffnet', 'Benutzt'];

/**
 * Migration — unterstützt alle Schema-Versionen v1-v4.
 *   v1 — Strings
 *   v2 — { requiresNote, demandsPhotos }
 *   v3 — { noteShown, noteRequired, photoShown, photoRequired }
 *   v4 — v3 + translations + description + active + conditionShown/Required + allowedDecisions
 *
 * „Anderer Grund" (locked) ist immer am Ende.
 */
function normalizeReasons(raw) {
  const list = Array.isArray(raw) ? raw : [];
  const cleaned = list
    .map((entry) => {
      if (typeof entry === 'string') {
        return mkReason(slug(entry), entry);
      }
      if (entry && typeof entry === 'object' && (entry.label || entry.translations)) {
        // label-Extraktion: translations.de > label > translations.en
        const label =
          entry.translations?.de?.label
          || entry.label
          || entry.translations?.en?.label
          || 'Unbenannt';
        const translations = {
          de: {
            label: entry.translations?.de?.label ?? entry.label ?? label,
            description: entry.translations?.de?.description ?? entry.description ?? '',
          },
        };
        // ALLE unterstützten Sprachen erhalten, falls vorhanden
        // (historisch wurden nur en/fr erhalten — das hat es/it/nl verloren)
        if (entry.translations && typeof entry.translations === 'object') {
          Object.keys(entry.translations).forEach((l) => {
            if (l === 'de') return;
            const t = entry.translations[l];
            if (t && (t.label || t.description)) {
              translations[l] = {
                label: t.label || '',
                description: t.description || '',
              };
            }
          });
        }

        // v2 → v3 Migration
        const v2NoteShown = true;
        const v2NoteReq = !!entry.requiresNote;
        const v2PhotoShown = !!entry.demandsPhotos;
        const v2PhotoReq = !!entry.demandsPhotos;

        return {
          id: entry.id || slug(label),
          active: entry.active !== undefined ? !!entry.active : true,
          translations,
          noteShown: entry.noteShown !== undefined ? !!entry.noteShown : v2NoteShown,
          noteRequired: entry.noteRequired !== undefined ? !!entry.noteRequired : v2NoteReq,
          photoShown: entry.photoShown !== undefined ? !!entry.photoShown : v2PhotoShown,
          photoRequired: entry.photoRequired !== undefined ? !!entry.photoRequired : v2PhotoReq,
          conditionShown: !!entry.conditionShown,
          conditionRequired: !!entry.conditionRequired,
          allowedDecisions: {
            return: entry.allowedDecisions?.return !== false,
            exchange: entry.allowedDecisions?.exchange !== false,
            keepWithDiscount: entry.allowedDecisions?.keepWithDiscount !== false,
          },
          locked: !!entry.locked,
        };
      }
      return null;
    })
    .filter(Boolean)
    .filter((r) => r.id !== OTHER_REASON_ID); // „Anderer Grund" kommt immer fix ans Ende
  return [...cleaned, LOCKED_OTHER_REASON];
}

// Label aus Objekt extrahieren — bevorzugt Deutsch als Fallback
function reasonLabel(reason, lang = 'de') {
  if (!reason) return '';
  return (
    reason.translations?.[lang]?.label
    || reason.translations?.de?.label
    || reason.translations?.en?.label
    || reason.label
    || ''
  );
}
function reasonDescription(reason, lang = 'de') {
  if (!reason) return '';
  return (
    reason.translations?.[lang]?.description
    || reason.translations?.de?.description
    || ''
  );
}

function slug(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || `reason_${Math.random().toString(36).slice(2, 7)}`;
}

function hasReasons(list) {
  return Array.isArray(list) && list.some((r) => r?.id && r?.id !== OTHER_REASON_ID);
}

/* ------------------------------------------------------------ */
/*   INLINE TOOLTIP — kleines „i" neben dem Label                */
/* ------------------------------------------------------------ */
function InlineTooltip({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <span
      style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', marginLeft: 5 }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      tabIndex={0}
    >
      <Info size={11} color={T.textFaint} strokeWidth={2} style={{ cursor: 'help' }} />
      {open && (
        <span
          role="tooltip"
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 6px)', left: -6,
            width: 260,
            padding: '8px 10px',
            background: '#1E293B',
            color: '#FFFFFF',
            fontSize: 11.5, lineHeight: 1.5, fontWeight: 400,
            borderRadius: 7,
            boxShadow: '0 8px 20px -6px rgba(15,23,42,0.35)',
            zIndex: 50,
            pointerEvents: 'none',
          }}
        >
          {children}
          <span
            style={{
              position: 'absolute',
              top: '100%', left: 10,
              width: 0, height: 0,
              borderLeft: '5px solid transparent',
              borderRight: '5px solid transparent',
              borderTop: '5px solid #1E293B',
            }}
          />
        </span>
      )}
    </span>
  );
}

/* ------------------------------------------------------------ */
/*   TOGGLE-LINE                                                */
/* ------------------------------------------------------------ */
function ToggleLine({ label, description, checked, onChange, tooltip }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          display: 'flex', alignItems: 'center',
          fontSize: 13, fontWeight: 500,
          color: checked ? T.text : T.textMuted,
          lineHeight: 1.4,
        }}>
          <span>{label}</span>
          {tooltip && <InlineTooltip>{tooltip}</InlineTooltip>}
        </div>
        {description && (
          <div style={{ fontSize: 12.5, color: T.textMuted, marginTop: 2, lineHeight: 1.5 }}>
            {description}
          </div>
        )}
      </div>
      <Toggle checked={checked} onChange={onChange} />
    </div>
  );
}

/* ------------------------------------------------------------ */
/*   REASON LIST — editierbar, Detail-Modal pro Grund            */
/* ------------------------------------------------------------ */
function ReasonList({ items = [], onChange }) {
  const [modal, setModal] = useState({ open: false, mode: 'create', reason: null });

  const openCreate = () => {
    setModal({
      open: true,
      mode: 'create',
      reason: mkReason('', ''),
    });
  };

  const openEdit = (reason) => {
    setModal({ open: true, mode: 'edit', reason });
  };

  const close = () => setModal({ open: false, mode: 'create', reason: null });

  const saveFromModal = (draft) => {
    // Primäres Label = Deutsch (Pflicht) — darf nicht leer sein, außer bei locked.
    const dLabel = draft.translations?.de?.label?.trim() || '';
    if (!dLabel && !draft.locked) return;

    if (modal.mode === 'create') {
      let baseId = slug(dLabel);
      let finalId = baseId;
      let n = 2;
      while (items.some((r) => r.id === finalId)) finalId = `${baseId}_${n++}`;
      const locked = items.find((r) => r.locked);
      const withoutLocked = items.filter((r) => !r.locked);
      onChange([
        ...withoutLocked,
        { ...draft, id: finalId },
        ...(locked ? [locked] : []),
      ]);
    } else {
      onChange(items.map((r) => (r.id === draft.id ? { ...r, ...draft } : r)));
    }
    close();
  };

  const remove = (id) => {
    onChange(items.filter((r) => r.id !== id));
  };

  const duplicate = (id) => {
    const idx = items.findIndex((r) => r.id === id);
    if (idx < 0 || items[idx].locked) return;
    const source = items[idx];
    const baseLabel = (reasonLabel(source) || '').replace(/\s*\(Kopie(?:\s*\d+)?\)$/i, '');
    let newLabel = `${baseLabel} (Kopie)`;
    let n = 2;
    while (items.some((r) => reasonLabel(r) === newLabel)) newLabel = `${baseLabel} (Kopie ${n++})`;
    const newId = slug(newLabel);
    // Tiefe Kopie aller Felder, aber neues Label in allen Sprachen anwenden
    const copyTranslations = {};
    Object.keys(source.translations || {}).forEach((l) => {
      copyTranslations[l] = {
        label: source.translations[l]?.label
          ? `${source.translations[l].label.replace(/\s*\(Kopie(?:\s*\d+)?\)$/i, '')} (Kopie)`
          : newLabel,
        description: source.translations[l]?.description || '',
      };
    });
    const copy = {
      ...source,
      id: newId,
      locked: false,
      translations: copyTranslations,
    };
    const next = [...items];
    next.splice(idx + 1, 0, copy);
    onChange(next);
  };

  // Empty-State: nur der gesperrte „Anderer Grund" ist vorhanden → Vorlage anbieten
  const customCount = items.filter((r) => !r.locked).length;
  const isEmpty = customCount === 0;

  const generateTemplate = () => {
    const locked = items.find((r) => r.locked);
    onChange([
      ...normalizeReasons(DEFAULT_REASONS).filter((r) => !r.locked),
      ...(locked ? [locked] : []),
    ]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {isEmpty && (
        <div style={{
          padding: '20px 16px',
          background: T.soft,
          border: `1px dashed ${T.line}`,
          borderRadius: 10,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 8,
          flexWrap: 'wrap',
          width: '100%',
        }}>
          <button
            type="button"
            onClick={generateTemplate}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              height: 32, padding: '0 12px',
              background: '#FFFFFF',
              color: T.textMuted,
              border: `1px solid ${T.line}`,
              borderRadius: 6,
              fontSize: 12, fontWeight: 500,
              cursor: 'pointer',
              fontFamily: 'inherit',
              transition: 'background 120ms ease, color 120ms ease, border-color 120ms ease',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#F8FAFC'; e.currentTarget.style.color = T.text; e.currentTarget.style.borderColor = '#CBD5E1'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = '#FFFFFF'; e.currentTarget.style.color = T.textMuted; e.currentTarget.style.borderColor = T.line; }}
          >
            <Wand2 size={13} strokeWidth={2} />
            Vorlage generieren
          </button>
          <button
            type="button"
            onClick={openCreate}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              height: 32, padding: '0 12px',
              background: '#FFFFFF',
              color: T.textMuted,
              border: `1px solid ${T.line}`,
              borderRadius: 6,
              fontSize: 12, fontWeight: 500,
              cursor: 'pointer',
              fontFamily: 'inherit',
              transition: 'background 120ms ease, color 120ms ease, border-color 120ms ease',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#F8FAFC'; e.currentTarget.style.color = T.text; e.currentTarget.style.borderColor = '#CBD5E1'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = '#FFFFFF'; e.currentTarget.style.color = T.textMuted; e.currentTarget.style.borderColor = T.line; }}
          >
            <Plus size={13} strokeWidth={2} />
            Manuellen Retourengrund hinzufügen
          </button>
        </div>
      )}

      {items.map((reason) => (
        <ReasonRow
          key={reason.id}
          reason={reason}
          onEdit={() => openEdit(reason)}
          onDelete={() => remove(reason.id)}
          onDuplicate={() => duplicate(reason.id)}
        />
      ))}

      {!isEmpty && (
        <AddButton onClick={openCreate} label="Grund hinzufügen" />
      )}

      {modal.open && (
        <ReasonModal
          mode={modal.mode}
          initial={modal.reason}
          onSave={saveFromModal}
          onClose={close}
        />
      )}
    </div>
  );
}

function ReasonRow({ reason, onEdit, onDelete, onDuplicate }) {
  const [hover, setHover] = useState(false);
  const locked = !!reason.locked;
  const active = reason.active !== false;
  const label = reasonLabel(reason);
  const description = reasonDescription(reason);

  return (
    <div
      onClick={onEdit}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        position: 'relative',
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '8px 10px',
        background: locked
          ? 'rgba(99,102,241,0.05)'
          : hover ? '#FFFFFF' : T.soft,
        border: `1px solid ${locked ? '#E0E7FF' : hover ? T.line : T.lineFaint}`,
        borderRadius: 7,
        cursor: 'pointer',
        opacity: active ? 1 : 0.55,
        transition: 'background 120ms ease, border-color 120ms ease, opacity 120ms ease',
      }}
    >
      {locked ? (
        <span
          title="Dieser Grund ist fest eingebaut — warum?"
          style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <Lock size={12} color={T.accent} strokeWidth={2} />
          <InlineTooltip>
            <strong>„Anderer Grund" steht immer zur Verfügung.</strong> So erhältst du
            auch dann verwertbaren Kontext, wenn keiner deiner definierten Gründe passt —
            der Kunde muss eine Notiz eingeben. Bezeichnung und Notiz-Pflicht sind fest;
            alle anderen Optionen (Bilder, Zustand, Entscheidungen) kannst du frei setzen.
          </InlineTooltip>
        </span>
      ) : (
        <GripVertical size={13} color="#CBD5E1" strokeWidth={1.8} style={{ cursor: 'grab', flexShrink: 0 }} />
      )}

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 13,
          color: locked ? T.accent : T.textBody,
          fontWeight: locked ? 500 : 400,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          lineHeight: 1.3,
        }}>
          {label || <span style={{ color: T.textFaint, fontStyle: 'italic' }}>(ohne Bezeichnung)</span>}
        </div>
        {description && (
          <div style={{
            fontSize: 11.5, color: T.textMuted,
            marginTop: 1, lineHeight: 1.35,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {description}
          </div>
        )}
      </div>

      {/* Inaktiv-Badge, falls deaktiviert */}
      {!active && (
        <span style={{
          fontSize: 10, fontWeight: 600,
          color: T.textFaint,
          background: T.lineFaint,
          padding: '2px 7px', borderRadius: 3,
          textTransform: 'uppercase', letterSpacing: '0.04em',
          flexShrink: 0,
        }}>
          Inaktiv
        </span>
      )}

      {/* Status-Badges (Notiz / Bilder / Zustand) — fester rechter Bereich,
          verschwinden im Hover-Zustand, damit die Action-Icons Platz bekommen. */}
      <div style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end',
        gap: 4, flexShrink: 0,
        minWidth: 72,
        opacity: hover ? 0 : 1,
        transform: hover ? 'translateX(4px)' : 'translateX(0)',
        pointerEvents: hover ? 'none' : 'auto',
        transition: 'opacity 120ms ease, transform 120ms ease',
      }}>
        <RowBadges reason={reason} />
      </div>

      {/* Row-Actions — nur beim Hover sichtbar, absolut positioniert auf
          dem gleichen Platz wie die Badges. */}
      <div style={{
        position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
        display: 'inline-flex', alignItems: 'center', gap: 2,
        flexShrink: 0,
        opacity: hover ? 1 : 0,
        pointerEvents: hover ? 'auto' : 'none',
        transition: 'opacity 120ms ease',
      }}>
        <IconAction icon={Pencil} title="Bearbeiten" onClick={onEdit} hoverColor={T.accent} />
        {!locked && (
          <>
            <IconAction icon={Copy}   title="Duplizieren" onClick={onDuplicate} hoverColor={T.accent} />
            <IconAction icon={Trash2} title="Entfernen"   onClick={onDelete}    hoverColor="#DC2626" />
          </>
        )}
      </div>
    </div>
  );
}

function RowBadges({ reason }) {
  const badges = [];
  if (reason.noteShown) {
    badges.push({
      Icon: MessageSquareText,
      title: reason.noteRequired ? 'Notiz: Pflicht' : 'Notiz: optional',
      color: reason.noteRequired ? T.accent : '#64748B',
      bg: reason.noteRequired ? '#EEF2FF' : '#F1F5F9',
      border: reason.noteRequired ? 'rgba(99,102,241,0.2)' : 'transparent',
    });
  }
  if (reason.photoShown) {
    badges.push({
      Icon: Camera,
      title: reason.photoRequired ? 'Bilder: Pflicht' : 'Bilder: optional',
      color: reason.photoRequired ? '#4338CA' : '#64748B',
      bg: reason.photoRequired ? '#EEF2FF' : '#F1F5F9',
      border: reason.photoRequired ? 'rgba(99,102,241,0.2)' : 'transparent',
    });
  }
  if (reason.conditionShown) {
    badges.push({
      Icon: Package,
      title: reason.conditionRequired ? 'Zustand: Pflicht' : 'Zustand: optional',
      color: reason.conditionRequired ? '#4338CA' : '#64748B',
      bg: reason.conditionRequired ? '#EEF2FF' : '#F1F5F9',
      border: reason.conditionRequired ? 'rgba(99,102,241,0.2)' : 'transparent',
    });
  }

  if (badges.length === 0) return null;

  return (
    <>
      {badges.map((b, i) => {
        const IconCmp = b.Icon;
        return (
          <span
            key={i}
            title={b.title}
            style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              width: 22, height: 22,
              borderRadius: 5,
              background: b.bg,
              border: `1px solid ${b.border}`,
              color: b.color,
            }}
          >
            <IconCmp size={11} strokeWidth={2} />
          </span>
        );
      })}
    </>
  );
}

/* ------------------------------------------------------------ */
/*   REASON MODAL — alle Einstellungen pro Grund im Popup        */
/* ------------------------------------------------------------ */
function ReasonModal({ mode, initial, onSave, onClose }) {
  const locked = !!initial?.locked;
  const [active, setActive] = useState(initial?.active !== false);
  const [lang, setLang] = useState('de');
  const [translations, setTranslations] = useState(() => ({
    de: { label: '', description: '' },
    ...(initial?.translations || {}),
  }));
  const [noteShown, setNoteShown] = useState(initial?.noteShown !== false);
  const [noteRequired, setNoteRequired] = useState(!!initial?.noteRequired);
  const [photoShown, setPhotoShown] = useState(!!initial?.photoShown);
  const [photoRequired, setPhotoRequired] = useState(!!initial?.photoRequired);
  const [conditionShown, setConditionShown] = useState(!!initial?.conditionShown);
  const [conditionRequired, setConditionRequired] = useState(!!initial?.conditionRequired);
  const [allowedDecisions, setAllowedDecisions] = useState(() => ({
    return: initial?.allowedDecisions?.return !== false,
    exchange: initial?.allowedDecisions?.exchange !== false,
    keepWithDiscount: initial?.allowedDecisions?.keepWithDiscount !== false,
  }));
  const [isTranslating, setIsTranslating] = useState(false);
  const autoTranslateTimer = useRef(null);

  // Pflicht nur möglich wenn Feld überhaupt angezeigt wird
  useEffect(() => { if (!noteShown && noteRequired) setNoteRequired(false); }, [noteShown]); // eslint-disable-line
  useEffect(() => { if (!photoShown && photoRequired) setPhotoRequired(false); }, [photoShown]); // eslint-disable-line
  useEffect(() => { if (!conditionShown && conditionRequired) setConditionRequired(false); }, [conditionShown]); // eslint-disable-line

  const currentLabel = translations[lang]?.label ?? '';
  const currentDesc = translations[lang]?.description ?? '';

  const updateTranslation = (field, value) => {
    setTranslations((prev) => ({
      ...prev,
      [lang]: { ...(prev[lang] || { label: '', description: '' }), [field]: value },
    }));
  };

  // Automatische Übersetzung aus dem Deutschen in alle leeren Zielsprachen.
  // Trigger: manueller Klick ODER Auto-Call mit Debounce nach dem Tippen auf Deutsch.
  const LANG_NAMES = {
    en: 'English', fr: 'Französisch', es: 'Spanisch',
    it: 'Italienisch', nl: 'Niederländisch',
  };

  const runAutoTranslate = async ({ onlyEmpty = true } = {}) => {
    const deLabel = translations.de?.label?.trim() || '';
    if (!deLabel) return;
    const deDesc = translations.de?.description?.trim() || '';

    const targets = LANGUAGES
      .filter((l) => l.code !== 'de')
      .filter((l) => {
        if (!onlyEmpty) return true;
        const t = translations[l.code];
        return !t?.label?.trim();
      })
      .map((l) => l.code);
    if (targets.length === 0) return;

    setIsTranslating(true);
    try {
      const targetList = targets.map((c) => `${c} (${LANG_NAMES[c]})`).join(', ');
      const prompt = `Du bist Lokalisierungs-Übersetzer für ein E-Commerce-Retourenportal.

Aufgabe:
Übersetze den folgenden Retourengrund aus dem Deutschen in: ${targetList}.

Regeln:
- Natürliche, alltagssprachliche Formulierung — so wie sie ein echter Online-Shop auf der Retouren-Seite zeigt.
- Kurz und kundenfreundlich, nicht wörtlich. Idiomatische Wendungen bevorzugen.
- Kein Marketing-Ton, keine Sternchen, keine Anführungszeichen.
- Gleicher Stil wie die deutsche Vorlage (Groß-/Kleinschreibung, Ton).
- "label" ist der Titel des Grundes — sehr kurz (max. 4-6 Wörter).
- "description" nur übersetzen, wenn sie im Deutschen gefüllt ist, sonst leeren String zurückgeben.
- Nur JSON zurückgeben, keine Erklärungen.

Deutsche Vorlage:
label: "${deLabel}"
${deDesc ? `description: "${deDesc}"` : 'description: (leer)'}`;

      const properties = targets.reduce((acc, code) => {
        acc[code] = {
          type: 'object',
          properties: {
            label: { type: 'string' },
            description: { type: 'string' },
          },
          required: ['label'],
        };
        return acc;
      }, {});

      let parsed = null;
      try {
        const res = await api.integrations.Core.InvokeLLM({
          prompt,
          response_json_schema: { type: 'object', properties },
        });
        parsed = typeof res === 'string' ? JSON.parse(res) : res;
      } catch (apiErr) {
        console.warn('[auto-translate] LLM unavailable, using dictionary fallback', apiErr?.message || apiErr);
      }

      // Dictionary-Fallback: Standard-Retourengründe kennen wir schon vorübersetzt.
      if (!parsed) parsed = dictionaryTranslate(deLabel, deDesc, targets);

      if (!parsed || !Object.keys(parsed).length) {
        toast.error('Übersetzung aktuell nicht verfügbar — KI-Dienst offline');
        return;
      }

      let applied = 0;
      setTranslations((prev) => {
        const next = { ...prev };
        targets.forEach((code) => {
          const out = parsed?.[code];
          if (out?.label) {
            next[code] = {
              label: String(out.label || '').trim(),
              description: String(out.description || '').trim(),
            };
            applied += 1;
          }
        });
        return next;
      });
      if (applied > 0) toast.success(`Übersetzt in ${applied} Sprachen`);
      else toast.error('Keine Übersetzungen verfügbar');
    } catch (err) {
      console.error('[auto-translate] failed', err);
      toast.error('Automatische Übersetzung fehlgeschlagen');
    } finally {
      setIsTranslating(false);
    }
  };

  // Debounced Auto-Call: 900ms nachdem das Tippen im Deutschen endet und
  // noch keine Übersetzungen existieren.
  const scheduleAutoTranslate = () => {
    if (autoTranslateTimer.current) clearTimeout(autoTranslateTimer.current);
    autoTranslateTimer.current = setTimeout(() => {
      const deLabel = translations.de?.label?.trim() || '';
      if (!deLabel) return;
      const anyTargetEmpty = LANGUAGES
        .filter((l) => l.code !== 'de')
        .some((l) => !translations[l.code]?.label?.trim());
      if (anyTargetEmpty) runAutoTranslate({ onlyEmpty: true });
    }, 900);
  };

  useEffect(() => () => {
    if (autoTranslateTimer.current) clearTimeout(autoTranslateTimer.current);
  }, []);

  // „Anderer Grund" hat fest die Notiz-Pflicht — nicht im UI änderbar.
  const canEditLabel = !locked;
  const canEditNote = !locked;

  const deLabel = translations?.de?.label?.trim() || '';
  const canSave = locked ? true : deLabel.length > 0;

  const save = () => {
    if (!canSave) return;
    // Aufräumen: leere Übersetzungen entfernen
    const cleanTranslations = {};
    Object.keys(translations).forEach((l) => {
      const v = translations[l];
      if (v && (v.label?.trim() || v.description?.trim())) {
        cleanTranslations[l] = {
          label: v.label?.trim() || '',
          description: v.description?.trim() || '',
        };
      }
    });
    // Deutsch ist immer dabei
    if (!cleanTranslations.de) {
      cleanTranslations.de = { label: deLabel, description: '' };
    }

    onSave({
      ...initial,
      active,
      translations: cleanTranslations,
      noteShown, noteRequired: noteShown && noteRequired,
      photoShown, photoRequired: photoShown && photoRequired,
      conditionShown, conditionRequired: conditionShown && conditionRequired,
      allowedDecisions,
    });
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Enter') return;
      // Enter in einem <textarea> soll einen Zeilenumbruch erzeugen, nicht speichern.
      // Shift+Enter erlaubt auch in Inputs eine bewusste Pause, ohne zu submitten.
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'TEXTAREA') return;
      if (e.shiftKey) return;
      // Bei IME-Composition (z. B. asiatische Eingabemethoden) nichts submitten.
      if (e.isComposing || e.keyCode === 229) return;
      e.preventDefault();
      save();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [translations, active, noteShown, noteRequired, photoShown, photoRequired, conditionShown, conditionRequired, allowedDecisions]);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(15,23,42,0.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 560,
          maxWidth: 'calc(100vw - 32px)',
          background: '#FFFFFF',
          borderRadius: 12,
          boxShadow: '0 25px 50px -12px rgba(15,23,42,0.35)',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 20px',
          borderBottom: `1px solid ${T.lineFaint}`,
        }}>
          <div style={{ fontSize: 14.5, fontWeight: 600, color: T.text, letterSpacing: '-0.01em' }}>
            {mode === 'create' ? 'Neuen Retourengrund anlegen' : 'Retourengrund bearbeiten'}
          </div>
          <button
            type="button"
            onClick={onClose}
            title="Schließen"
            style={{
              width: 28, height: 28,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              background: 'transparent',
              border: 'none', borderRadius: 6,
              cursor: 'pointer',
              color: T.textMuted,
              transition: 'background 120ms ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = T.soft)}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <X size={15} strokeWidth={2} />
          </button>
        </div>

        {/* Body */}
        <div style={{
          padding: '18px 20px',
          display: 'flex', flexDirection: 'column', gap: 20,
          maxHeight: 'calc(100vh - 180px)',
          overflowY: 'auto',
        }}>
          {/* Aktiv-Row — ganz oben, sofort sichtbar */}
          {!locked && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px',
              background: active ? 'rgba(16,185,129,0.06)' : T.soft,
              border: `1px solid ${active ? 'rgba(16,185,129,0.22)' : T.lineFaint}`,
              borderRadius: 10,
              transition: 'background 120ms ease, border-color 120ms ease',
            }}>
              <span style={{
                width: 7, height: 7, borderRadius: '50%',
                background: active ? '#10B981' : '#CBD5E1',
                flexShrink: 0,
              }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: T.text, lineHeight: 1.3 }}>
                  {active ? 'Grund ist aktiv' : 'Grund ist inaktiv'}
                </div>
                <div style={{ fontSize: 11.5, color: T.textMuted, marginTop: 1 }}>
                  {active
                    ? 'Der Kunde sieht diesen Grund im Portal.'
                    : 'Wird nicht angezeigt, bleibt aber gespeichert.'}
                </div>
              </div>
              <Toggle checked={active} onChange={setActive} />
            </div>
          )}

          {/* Sprach-Insel links, Auto-Übersetzen-Button ganz rechts — außerhalb der Pill.
              Wichtig: flex-nowrap, damit die beiden nie umbrechen. */}
          {canEditLabel && (
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              gap: 12, flexWrap: 'nowrap',
            }}>
              <FlagLanguageTabs
                value={lang}
                onChange={setLang}
                translations={translations}
              />
              <AutoTranslateButton
                isTranslating={isTranslating}
                disabled={!(translations.de?.label?.trim())}
                onClick={() => runAutoTranslate({ onlyEmpty: false })}
              />
            </div>
          )}

          {/* Grund + Beschreibung — ein zusammenhängender Input-Block */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <FieldLabel
                hint={!canEditLabel
                  ? 'Systemgrund — nicht änderbar'
                  : lang !== 'de' && !currentLabel?.trim()
                    ? 'Noch keine Übersetzung — wird automatisch aus Deutsch ergänzt'
                    : undefined}
              >
                Bezeichnung
              </FieldLabel>
              <TextInput
                value={canEditLabel ? currentLabel : reasonLabel(initial)}
                onChange={canEditLabel ? ((v) => {
                  updateTranslation('label', v);
                  if (lang === 'de') scheduleAutoTranslate();
                }) : undefined}
                placeholder={lang === 'de' ? 'z. B. Passt nicht / Falsche Größe' : 'Übersetzung …'}
                autoFocus={canEditLabel}
                disabled={!canEditLabel}
              />
            </div>
            <div>
              <FieldLabel hint="optional">Beschreibung</FieldLabel>
              <TextInput
                value={currentDesc}
                onChange={(v) => {
                  updateTranslation('description', v);
                  if (lang === 'de') scheduleAutoTranslate();
                }}
                placeholder={lang === 'de'
                  ? 'Zusätzliche Info, die im Portal unter dem Grund steht'
                  : 'Übersetzung …'}
              />
            </div>
          </div>

          {/* Zusätzliche Angaben */}
          <div>
            <SectionLabel title="Zusätzliche Angaben" hint="Was der Kunde zu diesem Grund eingibt" />
            <div style={{
              background: '#FFFFFF',
              border: `1px solid ${T.line}`,
              borderRadius: 10,
              overflow: 'hidden',
            }}>
              <FeatureRow
                icon={MessageSquareText}
                title="Notiz"
                hint={canEditNote ? 'Freitext vom Kunden' : 'Bei „Anderer Grund" fest auf Pflicht'}
                shown={noteShown}
                required={noteRequired}
                onChange={({ shown, required }) => {
                  if (!canEditNote) return;
                  setNoteShown(shown);
                  setNoteRequired(required);
                }}
                accentColor={T.accent}
                accentBg="#EEF2FF"
                disabled={!canEditNote}
              />
              <div style={{ height: 1, background: T.lineFaint }} />
              <FeatureRow
                icon={Camera}
                title="Bilder"
                hint="Kunde lädt Fotos hoch"
                shown={photoShown}
                required={photoRequired}
                onChange={({ shown, required }) => {
                  setPhotoShown(shown);
                  setPhotoRequired(required);
                }}
                accentColor="#4338CA"
                accentBg="#EEF2FF"
              />
              <div style={{ height: 1, background: T.lineFaint }} />
              <FeatureRow
                icon={Package}
                title="Artikelzustand"
                hint="Kunde wählt aus (z. B. ungeöffnet, benutzt)"
                shown={conditionShown}
                required={conditionRequired}
                onChange={({ shown, required }) => {
                  setConditionShown(shown);
                  setConditionRequired(required);
                }}
                accentColor="#4338CA"
                accentBg="#EEF2FF"
              />
            </div>
          </div>

          {/* Erlaubte Entscheidungen */}
          <div>
            <SectionLabel
              title="Erlaubte Entscheidungen"
              hint="Welche Optionen darf der Kunde nach diesem Grund wählen?"
            />
            <div style={{
              background: '#FFFFFF',
              border: `1px solid ${T.line}`,
              borderRadius: 10,
              overflow: 'hidden',
            }}>
              <DecisionRow
                label="Zurücksendung"
                hint="Artikel zurückschicken, Geld zurück"
                checked={allowedDecisions.return}
                onChange={(v) => setAllowedDecisions((s) => ({ ...s, return: v }))}
              />
              <div style={{ height: 1, background: T.lineFaint }} />
              <DecisionRow
                label="Umtausch"
                hint="Andere Variante oder anderes Produkt"
                checked={allowedDecisions.exchange}
                onChange={(v) => setAllowedDecisions((s) => ({ ...s, exchange: v }))}
              />
              <div style={{ height: 1, background: T.lineFaint }} />
              <DecisionRow
                label="Behalten mit Rabatt"
                hint="Kunde behält den Artikel und bekommt eine Teilerstattung"
                checked={allowedDecisions.keepWithDiscount}
                onChange={(v) => setAllowedDecisions((s) => ({ ...s, keepWithDiscount: v }))}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8,
          padding: '12px 18px',
          borderTop: `1px solid ${T.lineFaint}`,
          background: T.soft,
        }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '7px 14px',
              fontSize: 12.5, fontWeight: 500,
              color: T.textMuted,
              background: '#FFFFFF',
              border: `1px solid ${T.line}`,
              borderRadius: 6,
              cursor: 'pointer',
            }}
          >
            Abbrechen
          </button>
          <button
            type="button"
            onClick={save}
            disabled={!canSave}
            style={{
              padding: '7px 14px',
              fontSize: 12.5, fontWeight: 500,
              color: '#FFFFFF',
              background: canSave ? T.accent : '#CBD5E1',
              border: 'none', borderRadius: 6,
              cursor: canSave ? 'pointer' : 'not-allowed',
              boxShadow: canSave ? '0 1px 2px rgba(99,102,241,0.3)' : 'none',
            }}
          >
            {mode === 'create' ? 'Hinzufügen' : 'Speichern'}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * FeatureRow mit 3-Segment-Control (Aus / Optional / Pflicht).
 * Eine einzige Entscheidung statt zwei verschachtelter Toggles.
 */
/**
 * FlagLanguageTabs — Segmented-Control mit echten SVG-Flaggen für alle
 * 6 Sprachen. Ein violetter Punkt am Tab zeigt an, dass eine Übersetzung
 * für diese Sprache hinterlegt ist.
 *
 * Alignment: Flag sitzt in einem fixen Flex-Container mit gleicher Höhe wie
 * die Textzeile, damit Flaggen und Label sauber auf einer Linie stehen.
 */
function FlagLanguageTabs({ value, onChange, translations = {} }) {
  return (
    <div style={{
      display: 'inline-flex',
      padding: 2,
      background: T.soft,
      border: `1px solid ${T.line}`,
      borderRadius: 8,
      gap: 1,
      flexWrap: 'nowrap',
      flexShrink: 0,
    }}>
      {LANGUAGES.map((lang) => {
        const active = value === lang.code;
        const hasTranslation = !!(translations?.[lang.code]?.label?.trim()
          || translations?.[lang.code]?.description?.trim());
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => onChange(lang.code)}
            title={lang.label}
            style={{
              position: 'relative',
              display: 'inline-flex', alignItems: 'center', gap: 7,
              height: 26, padding: '0 10px',
              fontSize: 11.5, fontWeight: active ? 600 : 500,
              lineHeight: 1,
              color: active ? T.text : T.textMuted,
              background: active ? '#FFFFFF' : 'transparent',
              border: 'none', borderRadius: 6,
              cursor: 'pointer',
              boxShadow: active ? '0 1px 2px rgba(15,23,42,0.06)' : 'none',
              transition: 'background 120ms ease, color 120ms ease',
            }}
          >
            <span style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              width: 14, height: 14, flexShrink: 0,
            }}>
              <FlagIcon code={lang.ccode} size={14} />
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', lineHeight: 1 }}>
              {lang.code.toUpperCase()}
            </span>
            {hasTranslation && !active && (
              <span style={{
                position: 'absolute',
                top: 5, right: 6,
                width: 5, height: 5, borderRadius: '50%',
                background: T.accent,
              }} />
            )}
          </button>
        );
      })}
    </div>
  );
}

/**
 * AutoTranslateButton — matcht exakt die Sprach-Pill (gleicher grey-soft
 * Hintergrund, gleiche Border, gleiche Höhe). Dadurch sehen Pill + Button
 * aus wie zwei Elemente derselben Toolbar-Zeile — keine visuelle Konkurrenz.
 */
function AutoTranslateButton({ isTranslating, disabled, onClick }) {
  const [hov, setHov] = useState(false);
  const interactive = !disabled && !isTranslating;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || isTranslating}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      title={disabled
        ? 'Trage zuerst die deutsche Bezeichnung ein'
        : 'Alle Sprachen automatisch aus dem Deutschen übersetzen'}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 7,
        height: 30, padding: '0 12px',
        fontSize: 12, fontWeight: 500, lineHeight: 1,
        whiteSpace: 'nowrap',
        flexShrink: 0,
        color: !interactive
          ? T.textFaint
          : hov ? T.text : T.textMuted,
        background: !interactive
          ? T.soft
          : hov ? '#FFFFFF' : T.soft,
        border: `1px solid ${T.line}`,
        borderRadius: 8,
        cursor: disabled ? 'not-allowed' : isTranslating ? 'progress' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        transition: 'background 120ms ease, color 120ms ease',
        fontFamily: 'inherit',
      }}
    >
      <style>{`
        @keyframes sh-translate-spin { to { transform: rotate(360deg); } }
        .sh-translate-spinner { animation: sh-translate-spin 700ms linear infinite; transform-origin: center; }
      `}</style>
      {isTranslating ? (
        <svg
          className="sh-translate-spinner"
          width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5"
            strokeLinecap="round" fill="none"
            strokeDasharray="14 42" />
        </svg>
      ) : (
        <Languages size={13} strokeWidth={1.8} />
      )}
      {isTranslating ? 'Übersetze …' : 'Übersetzen'}
    </button>
  );
}

/**
 * CollapseBody — klappt den gesamten Unter-Body einer SettingsSection
 * einheitlich weg, wenn das Haupt-Toggle aus ist. Weicher Fade + Collapse,
 * ohne Layout-Sprung beim Schließen.
 */
function CollapseBody({ open, children }) {
  return (
    <div
      aria-hidden={!open}
      style={{
        display: 'grid',
        gridTemplateRows: open ? '1fr' : '0fr',
        opacity: open ? 1 : 0,
        transition: 'grid-template-rows 200ms ease, opacity 160ms ease',
      }}
    >
      <div style={{
        overflow: 'hidden',
        minHeight: 0,
        display: 'flex', flexDirection: 'column', gap: 14,
        pointerEvents: open ? 'auto' : 'none',
      }}>
        {children}
      </div>
    </div>
  );
}

/**
 * TextCustomizer — kollabierbare Subsection zum Anpassen der Texte,
 * die der Kunde im Retouren-Portal sieht. Pro Sektion (Gründe / Zustand /
 * Bilder) einmal, darunter die Sprach-Tabs und die Felder.
 *
 * value-Struktur: { [langCode]: { [fieldKey]: string } }
 * Fallback-Logik im Input: lang-spezifischer Wert → DE-Wert → hardcoded Default
 */
function TextCustomizer({ value = {}, onChange, defaults = {}, fields = [] }) {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState('de');
  const [isTranslating, setIsTranslating] = useState(false);

  const current = value?.[lang] || {};
  const de = value?.de || {};

  const updateField = (fieldKey, v) => {
    onChange({
      ...value,
      [lang]: { ...(value?.[lang] || {}), [fieldKey]: v },
    });
  };

  const runAutoTranslate = async () => {
    // Nur übersetzen, wenn mindestens ein DE-Feld gefüllt ist.
    const deHasContent = fields.some((f) => {
      const v = de[f.key];
      return v && String(v).trim();
    });
    if (!deHasContent) {
      toast.error('Bitte trage zuerst die deutschen Texte ein');
      return;
    }
    const targets = LANGUAGES.filter((l) => l.code !== 'de').map((l) => l.code);
    setIsTranslating(true);
    try {
      const LANG_NAMES = {
        en: 'English', fr: 'Französisch', es: 'Spanisch',
        it: 'Italienisch', nl: 'Niederländisch',
      };
      const targetList = targets.map((c) => `${c} (${LANG_NAMES[c]})`).join(', ');
      const deBlock = fields
        .map((f) => `${f.key}: "${de[f.key] || defaults[f.key] || ''}"`)
        .join('\n');

      const prompt = `Du bist Lokalisierungs-Übersetzer für ein E-Commerce-Retourenportal.
Übersetze die folgenden Portal-Texte aus dem Deutschen in: ${targetList}.

Regeln:
- Natürlich, alltagssprachlich, kundenfreundlich — Stil eines echten Online-Shops.
- Kurz und prägnant; Titel max. 5 Wörter.
- Keine wörtliche Übersetzung; idiomatische Wendungen bevorzugen.
- Gleicher Ton wie die deutsche Vorlage.
- Keine Anführungszeichen im Output-Text, keine Erklärungen.
- Nur JSON zurückgeben.

Deutsche Vorlage:
${deBlock}`;

      const fieldProps = fields.reduce((acc, f) => {
        acc[f.key] = { type: 'string' };
        return acc;
      }, {});
      const properties = targets.reduce((acc, code) => {
        acc[code] = { type: 'object', properties: fieldProps };
        return acc;
      }, {});

      let parsed = null;
      try {
        const res = await api.integrations.Core.InvokeLLM({
          prompt,
          response_json_schema: { type: 'object', properties },
        });
        parsed = typeof res === 'string' ? JSON.parse(res) : res;
      } catch (err) {
        console.warn('[texts] LLM unavailable', err?.message || err);
        toast.error('Übersetzung aktuell nicht verfügbar — KI-Dienst offline');
        return;
      }

      if (!parsed) return;

      const next = { ...value };
      let applied = 0;
      targets.forEach((code) => {
        const out = parsed?.[code];
        if (!out) return;
        const entry = { ...(next[code] || {}) };
        fields.forEach((f) => {
          if (out[f.key]) {
            entry[f.key] = String(out[f.key]).trim();
          }
        });
        next[code] = entry;
        applied += 1;
      });
      if (applied > 0) {
        onChange(next);
        toast.success(`Übersetzt in ${applied} Sprachen`);
      }
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div style={{
      marginTop: 4,
      padding: 0,
      border: `1px solid ${T.lineFaint}`,
      borderRadius: 10,
      background: '#FFFFFF',
      overflow: 'hidden',
    }}>
      {/* Kopfzeile mit Chevron */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          width: '100%', gap: 8,
          padding: '10px 14px',
          background: 'transparent', border: 'none',
          cursor: 'pointer',
          textAlign: 'left',
          fontFamily: 'inherit',
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <ChevronDown
            size={14}
            color={T.textMuted}
            strokeWidth={2}
            style={{
              transform: open ? 'rotate(0deg)' : 'rotate(-90deg)',
              transition: 'transform 160ms ease',
            }}
          />
          <span style={{ fontSize: 13, fontWeight: 500, color: T.text }}>
            Texte anpassen
          </span>
          <span style={{ fontSize: 11.5, color: T.textFaint }}>
            optional
          </span>
        </div>
      </button>

      <CollapseBody open={open}>
        <div style={{
          padding: '4px 14px 14px',
          display: 'flex', flexDirection: 'column', gap: 14,
        }}>
          {/* Sprache + Auto-Übersetzen */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            gap: 12, flexWrap: 'nowrap',
          }}>
            <FlagLanguageTabs value={lang} onChange={setLang} translations={value} />
            <AutoTranslateButton
              isTranslating={isTranslating}
              disabled={!fields.some((f) => (de[f.key] || '').trim())}
              onClick={runAutoTranslate}
            />
          </div>

          {/* Felder-Grid (2-spaltig, Multiline volle Breite) */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
          }}>
            {fields.map((f) => {
              const val = current[f.key] ?? '';
              const fallback = lang === 'de'
                ? (defaults[f.key] || '')
                : (de[f.key] || defaults[f.key] || '');
              const Cmp = f.multiline ? TextArea : TextInput;
              return (
                <div
                  key={f.key}
                  style={{
                    gridColumn: f.wide || f.multiline ? 'span 2' : 'span 1',
                  }}
                >
                  <FieldLabel
                    hint={lang !== 'de' && !val.trim() && fallback
                      ? 'wird automatisch ergänzt'
                      : undefined}
                  >
                    {f.label}
                  </FieldLabel>
                  <Cmp
                    value={val}
                    onChange={(v) => updateField(f.key, v)}
                    placeholder={fallback || f.placeholder || ''}
                    rows={f.multiline ? 2 : undefined}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </CollapseBody>
    </div>
  );
}

// Standard-Portal-Texte — bleiben die Defaults, die der Kunde im Portal sieht,
// wenn keine Anpassung gespeichert wurde.
const GRUENDE_TEXT_DEFAULTS = {
  title: 'Warum möchtest du retournieren?',
  subtitle: 'Wähle den passenden Grund je Artikel.',
  helpText: '',
  buttonText: 'Weiter',
  errorText: 'Bitte wähle einen Grund je Artikel',
};
const ZUSTAND_TEXT_DEFAULTS = {
  title: 'Wie ist der Artikel-Zustand?',
  subtitle: 'Wähle für jeden Artikel den passenden Zustand.',
  helpText: '',
  buttonText: 'Weiter',
  errorText: 'Bitte wähle einen Zustand',
};
const BILDER_TEXT_DEFAULTS = {
  title: 'Beweisbilder',
  subtitle: 'Bitte fotografiere den Artikel, um den Zustand zu dokumentieren.',
  helpText: 'Mach Fotos von allen Seiten des Artikels, um den Zustand zu dokumentieren. Dies hilft uns bei der Bearbeitung.',
  buttonText: 'Bilder hochladen',
  errorText: 'Bitte lade mindestens ein Beweisbild hoch',
};
const TEXT_FIELDS = [
  { key: 'title', label: 'Titel' },
  { key: 'subtitle', label: 'Untertitel' },
  { key: 'helpText', label: 'Hilfetext', multiline: true },
  { key: 'buttonText', label: 'Button-Text' },
  { key: 'errorText', label: 'Fehlermeldung', wide: true },
];

/**
 * SectionLabel — kleiner Abschnitts-Titel innerhalb des Modals, mit optionalem
 * sekundärem Hint rechts daneben. Kein Uppercase, ruhiger Look.
 */
function SectionLabel({ title, hint }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
      gap: 8,
      marginBottom: 8,
    }}>
      <div style={{ fontSize: 12.5, fontWeight: 600, color: T.text, letterSpacing: '-0.005em' }}>
        {title}
      </div>
      {hint && (
        <div style={{ fontSize: 11, color: T.textMuted, textAlign: 'right' }}>
          {hint}
        </div>
      )}
    </div>
  );
}

/**
 * CheckOption — projektweit konsistente Checkbox, identisch zum
 * Pattern in ReturnsSettingsOptions. Label-Click = Toggle.
 */
function CheckOption({ label, description, checked, onChange, disabled = false }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      type="button"
      onClick={() => !disabled && onChange?.(!checked)}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      disabled={disabled}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        width: '100%',
        padding: '10px 12px',
        background: hov && !disabled ? T.soft : 'transparent',
        border: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        textAlign: 'left',
        opacity: disabled ? 0.55 : 1,
        transition: 'background 120ms ease',
      }}
    >
      <span
        style={{
          width: 16, height: 16,
          borderRadius: 4,
          border: checked ? 'none' : `1px solid ${hov && !disabled ? '#94A3B8' : '#CBD5E1'}`,
          background: checked ? T.accent : '#FFFFFF',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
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
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 13, fontWeight: checked ? 500 : 400,
          color: checked ? T.text : T.textBody,
          lineHeight: 1.3,
        }}>
          {label}
        </div>
        {description && (
          <div style={{ fontSize: 11.5, color: T.textMuted, marginTop: 1, lineHeight: 1.4 }}>
            {description}
          </div>
        )}
      </div>
    </button>
  );
}

function DecisionRow({ label, hint, checked, onChange }) {
  return (
    <CheckOption
      label={label}
      description={hint}
      checked={checked}
      onChange={onChange}
    />
  );
}

function FeatureRow({
  icon: Icon, title, hint,
  shown, required,
  onChange, // ({ shown, required }) => void
  accentColor = T.accent,
  accentBg = '#EEF2FF',
  disabled = false,
}) {
  const state = !shown ? 'off' : required ? 'required' : 'optional';

  const setState = (next) => {
    if (next === 'off')       onChange({ shown: false, required: false });
    if (next === 'optional')  onChange({ shown: true,  required: false });
    if (next === 'required')  onChange({ shown: true,  required: true  });
  };

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '12px 14px',
      opacity: disabled ? 0.6 : 1,
    }}>
      <div style={{
        width: 32, height: 32, borderRadius: 8,
        background: shown ? accentBg : T.soft,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
        transition: 'background 120ms ease',
      }}>
        <Icon
          size={15}
          color={shown ? accentColor : T.textFaint}
          strokeWidth={2}
        />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 13, fontWeight: 600,
          color: shown ? T.text : T.textMuted,
          lineHeight: 1.3,
        }}>
          {title}
        </div>
        {hint && (
          <div style={{
            fontSize: 11.5, color: T.textMuted,
            marginTop: 2, lineHeight: 1.45,
          }}>
            {hint}
          </div>
        )}
      </div>
      <TriStateControl
        value={state}
        onChange={setState}
        accentColor={accentColor}
        disabled={disabled}
      />
    </div>
  );
}

function TriStateControl({ value, onChange, accentColor, disabled = false }) {
  const options = [
    { key: 'off',      label: 'Aus' },
    { key: 'optional', label: 'Optional' },
    { key: 'required', label: 'Pflicht' },
  ];
  return (
    <div
      role="radiogroup"
      style={{
        display: 'inline-flex',
        padding: 2,
        background: T.soft,
        border: `1px solid ${T.line}`,
        borderRadius: 7,
        gap: 1,
        flexShrink: 0,
      }}
    >
      {options.map((opt) => {
        const active = value === opt.key;
        const isRequired = opt.key === 'required';
        return (
          <button
            key={opt.key}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => !disabled && onChange(opt.key)}
            style={{
              padding: '4px 11px',
              fontSize: 11.5, fontWeight: active ? 600 : 500, lineHeight: 1.2,
              letterSpacing: '-0.005em',
              color: active
                ? (isRequired ? '#FFFFFF' : T.text)
                : T.textMuted,
              background: active
                ? (isRequired ? accentColor : '#FFFFFF')
                : 'transparent',
              border: 'none', borderRadius: 5,
              cursor: disabled ? 'not-allowed' : 'pointer',
              boxShadow: active && !isRequired ? '0 1px 2px rgba(15,23,42,0.06)' : 'none',
              transition: 'background 120ms ease, color 120ms ease',
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function PhotoTriggerButton({ active, onClick, disabled }) {
  const [hov, setHov] = useState(false);
  const title = disabled
    ? 'Für Systemgründe nicht konfigurierbar'
    : active
      ? 'Bilder werden bei diesem Grund automatisch verlangt — klicken zum Deaktivieren'
      : 'Bilder bei diesem Grund automatisch anfordern (z. B. bei „Defekt")';
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); onClick?.(); }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      disabled={disabled}
      title={title}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 4,
        height: 22, padding: '0 7px',
        fontSize: 10, fontWeight: 600,
        letterSpacing: '0.02em',
        color: disabled ? T.textFaint : active ? '#4338CA' : hov ? T.text : T.textMuted,
        background: active
          ? '#EEF2FF'
          : hov && !disabled ? T.soft : 'transparent',
        border: `1px solid ${active ? 'rgba(99,102,241,0.3)' : hov && !disabled ? T.line : T.lineFaint}`,
        borderRadius: 5,
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'background 120ms ease, border-color 120ms ease, color 120ms ease',
        flexShrink: 0,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <Camera size={11} strokeWidth={2} />
      Bilder
    </button>
  );
}

function IconAction({ icon: Icon, title, onClick, hoverColor }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      type="button"
      title={title}
      onClick={(e) => { e.stopPropagation(); onClick?.(); }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: 24, height: 24,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        background: hov ? T.soft : 'transparent',
        border: 'none', borderRadius: 5,
        cursor: 'pointer',
        color: hov ? hoverColor : T.textMuted,
        transition: 'color 120ms ease, background 120ms ease',
        padding: 0,
      }}
    >
      <Icon size={13} strokeWidth={2} />
    </button>
  );
}

/* ------------------------------------------------------------ */
/*   CONDITION LIST — Artikelzustand (Strings bleiben)           */
/* ------------------------------------------------------------ */
function ConditionList({ items = [], onChange }) {
  const [newValue, setNewValue] = useState('');
  const [showInput, setShowInput] = useState(false);

  const add = () => {
    const v = newValue.trim();
    if (!v) return;
    onChange([...items, v]);
    setNewValue('');
    setShowInput(false);
  };

  const remove = (i) => onChange(items.filter((_, idx) => idx !== i));
  const rename = (i, v) => onChange(items.map((x, idx) => (idx === i ? v : x)));
  const duplicate = (i) => {
    const base = items[i].replace(/\s*\(Kopie(?:\s*\d+)?\)$/i, '');
    let label = `${base} (Kopie)`;
    let n = 2;
    while (items.includes(label)) label = `${base} (Kopie ${n++})`;
    const next = [...items];
    next.splice(i + 1, 0, label);
    onChange(next);
  };

  if (items.length === 0 && !showInput) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        padding: 24, gap: 10,
        background: T.soft,
        border: `1px dashed ${T.line}`,
        borderRadius: 10,
      }}>
        <Package size={18} color={T.textFaint} strokeWidth={1.8} />
        <div style={{ fontSize: 12.5, color: T.textMuted }}>
          Noch keine Zustände definiert
        </div>
        <AddButton onClick={() => setShowInput(true)} label="Ersten Zustand erstellen" />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {items.map((value, i) => (
        <SimpleRow
          key={i}
          value={value}
          onDelete={() => remove(i)}
          onDuplicate={() => duplicate(i)}
          onRename={(v) => rename(i, v)}
        />
      ))}
      {showInput ? (
        <div style={{ display: 'flex', gap: 6, marginTop: 2 }}>
          <input
            type="text"
            autoFocus
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            placeholder="z.B. Ungeöffnet"
            onKeyDown={(e) => {
              if (e.key === 'Enter') add();
              if (e.key === 'Escape') { setShowInput(false); setNewValue(''); }
            }}
            style={{
              flex: 1, minWidth: 0,
              height: 32, padding: '0 11px',
              fontSize: 13, color: T.text,
              background: '#FFFFFF',
              border: `1px solid ${T.line}`,
              borderRadius: 7,
              outline: 'none',
            }}
          />
          <button
            type="button"
            onClick={add}
            style={{
              padding: '0 12px', height: 32,
              fontSize: 12, fontWeight: 500,
              color: '#FFFFFF',
              background: T.accent,
              border: 'none', borderRadius: 7,
              cursor: 'pointer',
            }}
          >
            Hinzufügen
          </button>
          <button
            type="button"
            onClick={() => { setShowInput(false); setNewValue(''); }}
            style={{
              padding: '0 12px', height: 32,
              fontSize: 12, fontWeight: 500,
              color: T.textMuted,
              background: '#FFFFFF',
              border: `1px solid ${T.line}`, borderRadius: 7,
              cursor: 'pointer',
            }}
          >
            Abbrechen
          </button>
        </div>
      ) : (
        <AddButton onClick={() => setShowInput(true)} label="Zustand hinzufügen" />
      )}
    </div>
  );
}

function SimpleRow({ value, onDelete, onDuplicate, onRename }) {
  const [hover, setHover] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);

  const commit = () => {
    const v = draft.trim();
    if (v && v !== value) onRename(v);
    else setDraft(value);
    setEditing(false);
  };

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        position: 'relative',
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '8px 10px',
        background: hover ? '#FFFFFF' : T.soft,
        border: `1px solid ${hover ? T.line : T.lineFaint}`,
        borderRadius: 7,
        transition: 'background 120ms ease, border-color 120ms ease',
      }}
    >
      <GripVertical size={13} color="#CBD5E1" strokeWidth={1.8} style={{ cursor: 'grab', flexShrink: 0 }} />
      {editing ? (
        <input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
            if (e.key === 'Escape') { setDraft(value); setEditing(false); }
          }}
          style={{
            flex: 1, minWidth: 0,
            fontSize: 13, color: T.text,
            padding: '2px 6px',
            border: `1px solid ${T.accent}`,
            borderRadius: 5, outline: 'none',
            background: '#FFFFFF',
          }}
        />
      ) : (
        <span
          onDoubleClick={() => setEditing(true)}
          title="Doppelklick zum Umbenennen"
          style={{
            fontSize: 13, color: T.textBody,
            flex: 1, minWidth: 0,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            cursor: 'text',
          }}
        >
          {value}
        </span>
      )}
      {/* Row-Actions — nur beim Hover sichtbar */}
      <div style={{
        position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
        display: 'inline-flex', alignItems: 'center', gap: 2,
        flexShrink: 0,
        opacity: hover && !editing ? 1 : 0,
        pointerEvents: hover && !editing ? 'auto' : 'none',
        transition: 'opacity 120ms ease',
      }}>
        <IconAction icon={Copy}   title="Duplizieren" onClick={onDuplicate} hoverColor={T.accent} />
        <IconAction icon={Trash2} title="Entfernen"   onClick={onDelete}    hoverColor="#DC2626" />
      </div>
    </div>
  );
}

function AddButton({ onClick, label }) {
  const [hover, setHover] = useState(false);
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '6px 12px',
        fontSize: 12, fontWeight: 500,
        color: hover ? '#4338CA' : T.accent,
        background: hover ? '#EEF2FF' : '#FFFFFF',
        border: `1px dashed ${hover ? '#A5B4FC' : '#C7D2FE'}`,
        borderRadius: 7,
        cursor: 'pointer',
        alignSelf: 'flex-start',
        transition: 'background 120ms ease, color 120ms ease, border-color 120ms ease',
      }}
    >
      <Plus size={12} strokeWidth={2.2} />
      {label}
    </button>
  );
}

function ListHeading({ title, hint, legend }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{
        fontSize: 13, fontWeight: 600,
        color: T.text,
        letterSpacing: '-0.005em',
        lineHeight: 1.3,
      }}>
        {title}
      </div>
      {(hint || legend) && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 12, marginTop: 2,
        }}>
          <div style={{
            fontSize: 11.5, color: T.textMuted, lineHeight: 1.45,
            flex: 1, minWidth: 0,
          }}>
            {hint}
          </div>
          {legend && (
            <div style={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              {legend}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function LegendIcon({ icon: Icon, color, bg, label, hint }) {
  const [hov, setHov] = useState(false);
  return (
    <span
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{ position: 'relative', display: 'inline-flex' }}
    >
      <span
        style={{
          width: 22, height: 22,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          background: bg, color, borderRadius: 5,
          cursor: 'help',
        }}
      >
        <Icon size={12} strokeWidth={2} />
      </span>
      {hov && (
        <span
          role="tooltip"
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 6px)', right: 0,
            width: 220,
            padding: '8px 10px',
            background: '#1E293B',
            color: '#FFFFFF',
            fontSize: 11.5, lineHeight: 1.5, fontWeight: 400,
            borderRadius: 7,
            boxShadow: '0 8px 20px -6px rgba(15,23,42,0.35)',
            zIndex: 50,
            pointerEvents: 'none',
          }}
        >
          <strong style={{ display: 'block', marginBottom: 2 }}>{label}</strong>
          {hint}
        </span>
      )}
    </span>
  );
}

function ActiveBadge({ count, label = 'aktiv' }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      fontSize: 11, fontWeight: 500,
      color: T.textMuted,
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: T.accent }} />
      {count} {label}
    </span>
  );
}

/* ------------------------------------------------------------ */
/*   (Legacy Helper — nur noch hier, falls wir später Section-    */
/*    spezifische Portal-Texte wieder einbauen. Aktuell unused.)  */
/* ------------------------------------------------------------ */

// eslint-disable-next-line no-unused-vars
function _DeadSectionTextsEditor({ texts = {}, onChange, fields }) {
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState('de');

  const current = texts?.[language] || {};
  const update = (key, value) => {
    onChange({
      ...texts,
      [language]: { ...current, [key]: value },
    });
  };

  return (
    <div style={{
      background: T.soft,
      border: `1px solid ${T.lineFaint}`,
      borderRadius: 8,
      overflow: 'hidden',
    }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          display: 'flex', alignItems: 'center', gap: 8,
          width: '100%',
          padding: '8px 12px',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          color: T.textMuted,
          fontSize: 12, fontWeight: 500,
        }}
      >
        <Type size={12} strokeWidth={1.8} />
        <span style={{ flex: 1, textAlign: 'left' }}>Texte für das Retourenportal</span>
        <ChevronDown
          size={13}
          strokeWidth={1.8}
          style={{
            transition: 'transform 200ms ease',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
        />
      </button>

      {open && (
        <div style={{
          padding: '10px 12px 14px',
          borderTop: `1px solid ${T.lineFaint}`,
          background: '#FFFFFF',
          display: 'flex', flexDirection: 'column', gap: 10,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Globe size={11} color={T.textMuted} strokeWidth={1.8} />
            <span style={{ fontSize: 10.5, fontWeight: 500, color: T.textMuted, letterSpacing: '-0.005em' }}>
              Sprache
            </span>
            <LanguageTabs
              value={language}
              onChange={setLanguage}
              languages={LANGUAGES}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {fields.map((f) => (
              <div key={f.key} style={f.full ? { gridColumn: '1 / -1' } : undefined}>
                <FieldLabel>{f.label}</FieldLabel>
                {f.multiline ? (
                  <TextArea
                    value={current[f.key] ?? ''}
                    onChange={(v) => update(f.key, v)}
                    placeholder={f.placeholder}
                    rows={2}
                  />
                ) : (
                  <TextInput
                    value={current[f.key] ?? ''}
                    onChange={(v) => update(f.key, v)}
                    placeholder={f.placeholder}
                  />
                )}
              </div>
            ))}
          </div>

          <div style={{ fontSize: 10.5, color: T.textFaint, lineHeight: 1.5 }}>
            Leer gelassene Felder nutzen den Standardtext des Portals.
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------ */
/*   STANDARD-VORLAGEN für Retourengründe                        */
/* ------------------------------------------------------------ */

// Helper für kürzere Template-Einträge
const R = (id, label, opts = {}) => mkReason(id, label, opts);

const REASON_TEMPLATES = {
  fashion: {
    label: 'Mode & Textil',
    hint: 'Kleidung, Schuhe, Accessoires',
    items: [
      R('wrong_size', 'Passt nicht / Falsche Größe'),
      R('dont_like',  'Gefällt nicht'),
      R('quality',    'Qualität entspricht nicht', { noteRequired: true, photoShown: true, photoRequired: true }),
      R('color',      'Farbe anders als erwartet', { photoShown: true }),
      R('defective',  'Defekt / beschädigt',       { noteRequired: true, photoShown: true, photoRequired: true }),
    ],
  },
  electronics: {
    label: 'Elektronik',
    hint: 'Geräte, Gadgets, Zubehör',
    items: [
      R('defective',   'Gerät defekt',                         { noteRequired: true, photoShown: true, photoRequired: true }),
      R('not_working', 'Funktioniert nicht wie beschrieben',   { noteRequired: true }),
      R('wrong_item',  'Falsches Modell geliefert',            { noteRequired: true, photoShown: true, photoRequired: true }),
      R('incomplete',  'Zubehör fehlt',                        { noteRequired: true, photoShown: true }),
      R('dont_like',   'Doch nicht überzeugt'),
    ],
  },
  cosmetics: {
    label: 'Kosmetik & Pflege',
    hint: 'Cremes, Make-up, Düfte',
    items: [
      R('reaction',    'Hautreaktion',                { noteRequired: true, photoShown: true, photoRequired: true }),
      R('wrong_shade', 'Farbton passt nicht',         { photoShown: true }),
      R('quality',     'Qualität entspricht nicht',   { noteRequired: true, photoShown: true }),
      R('dont_like',   'Geruch / Duft gefällt nicht'),
      R('damaged',     'Verpackung beschädigt',       { noteRequired: true, photoShown: true, photoRequired: true }),
    ],
  },
  general: {
    label: 'Allgemein',
    hint: 'Universell einsetzbar',
    items: DEFAULT_REASONS,
  },
};

function TemplatePicker({ onApply }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          padding: '5px 10px',
          fontSize: 11.5, fontWeight: 500,
          color: T.accent,
          background: '#FFFFFF',
          border: '1px solid #C7D2FE',
          borderRadius: 6,
          cursor: 'pointer',
        }}
      >
        <Wand2 size={11} strokeWidth={2} />
        Vorlage laden
        <ChevronDown size={11} strokeWidth={1.8} />
      </button>
      {open && (
        <>
          <div
            onClick={() => setOpen(false)}
            style={{ position: 'fixed', inset: 0, zIndex: 10 }}
          />
          <div style={{
            position: 'absolute', top: '100%', right: 0, marginTop: 4,
            width: 260,
            background: '#FFFFFF',
            border: `1px solid ${T.line}`,
            borderRadius: 10,
            boxShadow: '0 10px 30px -10px rgba(15,23,42,0.2)',
            padding: 6,
            zIndex: 20,
          }}>
            <div style={{
              padding: '6px 10px 8px',
              fontSize: 10, fontWeight: 700, color: T.textFaint,
              textTransform: 'uppercase', letterSpacing: '0.06em',
            }}>
              Branchen-Vorlagen
            </div>
            {Object.entries(REASON_TEMPLATES).map(([key, tpl]) => (
              <button
                key={key}
                type="button"
                onClick={() => { onApply(tpl.items); setOpen(false); }}
                style={{
                  display: 'block', width: '100%', textAlign: 'left',
                  padding: '7px 10px',
                  background: 'transparent',
                  border: 'none', borderRadius: 6,
                  cursor: 'pointer',
                  transition: 'background 100ms ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = T.soft)}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <div style={{ fontSize: 12.5, fontWeight: 500, color: T.text }}>
                  {tpl.label}
                </div>
                <div style={{ fontSize: 11, color: T.textMuted, marginTop: 1 }}>
                  {tpl.items.length} Gründe · {tpl.hint}
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function InfoHint({ children }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 7,
      padding: '8px 11px',
      background: '#EEF2FF',
      border: '1px solid #C7D2FE',
      borderRadius: 7,
      fontSize: 11.5,
      color: '#4338CA',
      lineHeight: 1.55,
    }}>
      <Info size={12} strokeWidth={2} style={{ flexShrink: 0, marginTop: 1 }} />
      <span>{children}</span>
    </div>
  );
}

/* ============================================================ */
/*   MAIN PAGE                                                  */
/* ============================================================ */
export default function ReturnsSettingsCustomerFields() {
  const qc = useQueryClient();
  const ws = useWorkspace();

  const data = useQuery({
    queryKey: ['rps', ws.data?.id],
    enabled: !!ws.data?.id,
    queryFn: async () => (await api.entities.ReturnsPortalSettings.filter({ workspace_id: ws.data.id }))[0],
  });

  const [settings, setSettings] = useState({
    gruendeAktiviert: true,
    gruendePflicht: true,
    gruendeZufall: false,
    gruende: normalizeReasons([]), // neue Workspaces starten leer — Button „Vorlage generieren"
    gruendeTexts: {},
    zustandAktiviert: true,
    zustandPflicht: true,
    zustandZufall: false,
    zustaende: DEFAULT_CONDITIONS,
    zustandKommentarAktiv: false,
    zustandKommentarPflicht: false,
    zustandTexts: {},
    bilderAktiviert: true,
    bilderPflicht: false,
    minBilder: 1,
    maxBilder: 5,
    maxMB: 10,
    bilderKommentarAktiv: false,
    bilderKommentarPflicht: false,
    bilderTexts: {},
  });

  // Initial load: Backend bevorzugt, localStorage als Fallback wenn API down ist.
  useEffect(() => {
    if (data.data?.customer_fields) {
      const cf = data.data.customer_fields;
      setSettings((s) => ({
        ...s,
        ...cf,
        gruende: hasReasons(cf.gruende) ? normalizeReasons(cf.gruende) : normalizeReasons([]),
        zustaende: Array.isArray(cf.zustaende) && cf.zustaende.length ? cf.zustaende : DEFAULT_CONDITIONS,
      }));
      return;
    }
    // Backend liefert keine Daten → versuche localStorage
    const local = loadCustomerFields();
    if (local) {
      setSettings((s) => ({
        ...s,
        ...local,
        gruende: hasReasons(local.gruende) ? normalizeReasons(local.gruende) : normalizeReasons([]),
        zustaende: Array.isArray(local.zustaende) && local.zustaende.length ? local.zustaende : DEFAULT_CONDITIONS,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.data?.id]);

  // Branding für Preview aus Portal-Dashboard-Settings ziehen (live sync)
  const [branding, setBranding] = useState(() => loadPortalBranding() || {});
  useEffect(() => {
    const h = () => setBranding(loadPortalBranding() || {});
    window.addEventListener('returns-portal:settings-updated', h);
    window.addEventListener('storage', h);
    return () => {
      window.removeEventListener('returns-portal:settings-updated', h);
      window.removeEventListener('storage', h);
    };
  }, []);

  // Preview-Step: Kundenangaben erscheinen im Step „Grund" (reasons)
  const stepNames = [
    STEP_LABELS.login,
    STEP_LABELS.items,
    STEP_LABELS.reasons,
  ];
  const [previewStep, setPreviewStep] = useState(3);
  const [lastUpdatedAt, setLastUpdatedAt] = useState(null);

  // setSettings + Pulse-Indicator + Live-Sync ans Retourenportal
  const setSettingsAndPulse = (updater) => {
    setSettings((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      // Live-Broadcast: Preview und Portal sehen Änderungen ohne Speichern.
      try {
        window.dispatchEvent(new CustomEvent('returns-portal:customer-fields-changed', {
          detail: { customer_fields: next },
        }));
      } catch {}
      return next;
    });
    setLastUpdatedAt(Date.now());
  };

  const save = useMutation({
    mutationFn: async () => {
      // Lokale Persistenz zuerst — damit Live-Preview, andere Tabs und
      // Reload sofort den neuen Stand sehen, auch wenn die API gerade nicht
      // erreichbar ist.
      saveCustomerFieldsLocal(settings);

      // Broadcast für alle Live-Previews (gleicher Tab + andere Tabs via storage-Event).
      try {
        window.dispatchEvent(new CustomEvent('returns-portal:settings-updated', {
          detail: { customer_fields: settings },
        }));
        window.dispatchEvent(new CustomEvent('returns-portal:customer-fields-changed', {
          detail: settings,
        }));
      } catch {}

      // Backend-Persistenz opportunistisch — wenn verfügbar, synchronisieren;
      // fehlschläge werden NICHT zum User durchgereicht, weil lokal bereits
      // gespeichert wurde.
      let workspaceId = ws.data?.id;
      if (!workspaceId) {
        try {
          const fresh = await ws.refetch();
          workspaceId = fresh?.data?.id;
        } catch {}
      }
      if (!workspaceId) return { local: true };

      try {
        const payload = { customer_fields: settings };
        if (data.data) {
          await api.entities.ReturnsPortalSettings.update(data.data.id, payload);
        } else {
          await api.entities.ReturnsPortalSettings.create({
            ...payload, workspace_id: workspaceId,
          });
        }
        return { local: true, remote: true };
      } catch (err) {
        console.warn('[CustomerFields] remote save skipped:', err?.message || err);
        return { local: true, remote: false };
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['rps', ws.data?.id] });
      qc.invalidateQueries({ queryKey: ['rps-for-portal'] });
      baselineRef.current = JSON.stringify(settings);
      toast.success('Einstellungen gespeichert');
    },
    onError: (err) => {
      console.error('[CustomerFields] Save failed:', err);
      toast.error(err?.message || 'Speichern fehlgeschlagen');
    },
  });

  // Dirty-Tracking
  const baselineRef = useRef(null);
  if (baselineRef.current === null) {
    baselineRef.current = JSON.stringify(settings);
  }
  useEffect(() => {
    if (data.data?.customer_fields) {
      baselineRef.current = JSON.stringify({
        ...settings,
        ...data.data.customer_fields,
        gruende: hasReasons(data.data.customer_fields.gruende)
          ? normalizeReasons(data.data.customer_fields.gruende)
          : normalizeReasons([]),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.data?.id]);
  const hasChanges = JSON.stringify(settings) !== baselineRef.current;

  // Preview-Options: Portal-Settings + customer_fields damit die Vorschau
  // die aktuelle Config live anzeigt.
  const options = data.data?.options || {};
  const creditOptions = data.data?.credit_options || {};
  const previewOptions = { ...options, customer_fields: settings };

  // Counts in SectionHeader-Actions
  const gruendeAktiv = settings.gruendeAktiviert
    ? (settings.gruende?.filter((r) => !r.locked).length || 0)
    : 0;
  const zustaendeAktiv = settings.zustandAktiviert ? (settings.zustaende?.length || 0) : 0;

  return (
    <SettingsPageShell
      eyebrow="Einstellungen · Kundenportal"
      title="Kundenangaben"
      description="Was muss der Kunde bei einer Retoure angeben — Gründe, Artikelzustand, Fotos?"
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

          {/* Retourengründe */}
          <SettingsSection
            compact
            title="Retourengründe"
            description="Welche Gründe kann der Kunde auswählen? Für jeden Grund kannst du festlegen, ob eine Notiz erforderlich ist."
          >
            <SettingsIsland padding={18}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <ToggleLine
                  label="Retourengründe abfragen"
                  checked={!!settings.gruendeAktiviert}
                  onChange={(val) => setSettingsAndPulse((s) => ({ ...s, gruendeAktiviert: val }))}
                />

                <CollapseBody open={!!settings.gruendeAktiviert}>
                  <div style={{
                    marginLeft: 12,
                    paddingLeft: 14,
                    borderLeft: `1px solid ${T.lineFaint}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}>
                    <ToggleLine
                      label="Pflichtfeld"
                      checked={!!settings.gruendePflicht}
                      onChange={(val) => setSettingsAndPulse((s) => ({ ...s, gruendePflicht: val }))}
                    />
                    <ToggleLine
                      label="Reihenfolge zufällig"
                      checked={!!settings.gruendeZufall}
                      onChange={(val) => setSettingsAndPulse((s) => ({ ...s, gruendeZufall: val }))}
                      tooltip={
                        <>
                          Viele Kunden klicken reflexartig den ersten Grund an. Eine
                          zufällige Reihenfolge sorgt dafür, dass der Kunde kurz
                          <strong> wirklich hinschaut</strong> — du bekommst ehrlichere
                          Antworten und saubere Statistiken.
                        </>
                      }
                    />
                  </div>

                  <Divider spacing={2} />

                  <div>
                    <ListHeading
                      title="Auswahlliste"
                      hint="Klick auf einen Grund öffnet die Detail-Einstellungen."
                      legend={
                        <>
                          <LegendIcon
                            icon={MessageSquareText}
                            color={T.accent} bg="#EEF2FF"
                            label="Notiz"
                            hint="Der Kunde sieht bei diesem Grund ein Notiz-Feld. Kräftige Farbe = Pflicht, blass = optional."
                          />
                          <LegendIcon
                            icon={Camera}
                            color="#4338CA" bg="#EEF2FF"
                            label="Bilder"
                            hint="Der Kunde kann Fotos hochladen. Kräftige Farbe = Pflicht, blass = optional."
                          />
                        </>
                      }
                    />
                    <ReasonList
                      items={settings.gruende || []}
                      onChange={(next) => setSettingsAndPulse((s) => ({ ...s, gruende: normalizeReasons(next) }))}
                    />
                  </div>

                  <TextCustomizer
                    value={settings.gruendeTexts || {}}
                    onChange={(next) => setSettingsAndPulse((s) => ({ ...s, gruendeTexts: next }))}
                    defaults={GRUENDE_TEXT_DEFAULTS}
                    fields={TEXT_FIELDS}
                  />
                </CollapseBody>

              </div>
            </SettingsIsland>
          </SettingsSection>

          {/* Artikelzustand */}
          <SettingsSection
            compact
            title="Artikelzustand"
            description="Welche Zustände kann der Kunde auswählen — ungeöffnet, benutzt, defekt?"
          >
            <SettingsIsland padding={18}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <ToggleLine
                  label="Artikelzustand abfragen"
                  checked={!!settings.zustandAktiviert}
                  onChange={(val) => setSettingsAndPulse((s) => ({ ...s, zustandAktiviert: val }))}
                />

                <CollapseBody open={!!settings.zustandAktiviert}>
                  <div style={{
                    marginLeft: 12,
                    paddingLeft: 14,
                    borderLeft: `1px solid ${T.lineFaint}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}>
                    <ToggleLine
                      label="Pflichtfeld"
                      checked={!!settings.zustandPflicht}
                      onChange={(val) => setSettingsAndPulse((s) => ({ ...s, zustandPflicht: val }))}
                    />
                    <ToggleLine
                      label="Reihenfolge zufällig"
                      checked={!!settings.zustandZufall}
                      onChange={(val) => setSettingsAndPulse((s) => ({ ...s, zustandZufall: val }))}
                      tooltip={
                        <>
                          Schützt vor dem Klickreflex „immer ungeöffnet". Kunden müssen
                          kurz lesen, bevor sie auswählen — du bekommst
                          <strong> verlässlichere Angaben</strong> zum tatsächlichen
                          Zustand des Artikels.
                        </>
                      }
                    />
                  </div>

                  <Divider spacing={2} />

                  <div>
                    <ListHeading
                      title="Auswahlliste"
                      hint="Reihenfolge per Drag & Drop ändern."
                    />
                    <ConditionList
                      items={settings.zustaende || []}
                      onChange={(next) => setSettingsAndPulse((s) => ({ ...s, zustaende: next }))}
                    />
                  </div>

                  <Divider spacing={2} />

                  <ToggleLine
                    label="Zusätzliches Kommentarfeld"
                    checked={!!settings.zustandKommentarAktiv}
                    onChange={(val) => setSettingsAndPulse((s) => ({ ...s, zustandKommentarAktiv: val }))}
                  />

                  {settings.zustandKommentarAktiv && (
                    <div style={{
                      marginLeft: 12, paddingLeft: 14,
                      borderLeft: `1px solid ${T.lineFaint}`,
                    }}>
                      <ToggleLine
                        label="Pflichtfeld"
                        checked={!!settings.zustandKommentarPflicht}
                        onChange={(val) => setSettingsAndPulse((s) => ({ ...s, zustandKommentarPflicht: val }))}
                      />
                    </div>
                  )}

                  <TextCustomizer
                    value={settings.zustandTexts || {}}
                    onChange={(next) => setSettingsAndPulse((s) => ({ ...s, zustandTexts: next }))}
                    defaults={ZUSTAND_TEXT_DEFAULTS}
                    fields={TEXT_FIELDS}
                  />
                </CollapseBody>
              </div>
            </SettingsIsland>
          </SettingsSection>

          {/* Beweisbilder */}
          <SettingsSection
            compact
            title="Beweisbilder"
            description="Kunde kann Fotos vom Artikelzustand hochladen — wichtig bei Reklamationen und Defekten."
          >
            <SettingsIsland padding={18}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <ToggleLine
                  label="Fotos anfordern"
                  checked={!!settings.bilderAktiviert}
                  onChange={(val) => setSettingsAndPulse((s) => ({ ...s, bilderAktiviert: val }))}
                />

                <CollapseBody open={!!settings.bilderAktiviert}>
                  <div style={{
                    marginLeft: 12,
                    paddingLeft: 14,
                    borderLeft: `1px solid ${T.lineFaint}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                  }}>
                    <ToggleLine
                      label="Pflichtfeld"
                      checked={!!settings.bilderPflicht}
                      onChange={(val) => setSettingsAndPulse((s) => ({ ...s, bilderPflicht: val }))}
                    />

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                      <div>
                        <FieldLabel hint="mind.">Min. Bilder</FieldLabel>
                        <TextInput
                          type="number"
                          value={settings.minBilder ?? 1}
                          onChange={(v) => setSettingsAndPulse((s) => ({ ...s, minBilder: Math.max(0, parseInt(v) || 0) }))}
                        />
                      </div>
                      <div>
                        <FieldLabel hint="max.">Max. Bilder</FieldLabel>
                        <TextInput
                          type="number"
                          value={settings.maxBilder ?? 5}
                          onChange={(v) => setSettingsAndPulse((s) => ({ ...s, maxBilder: Math.max(1, parseInt(v) || 1) }))}
                        />
                      </div>
                      <div>
                        <FieldLabel hint="pro Datei">Max. MB</FieldLabel>
                        <TextInput
                          type="number"
                          value={settings.maxMB ?? 10}
                          onChange={(v) => setSettingsAndPulse((s) => ({ ...s, maxMB: Math.max(1, parseInt(v) || 1) }))}
                        />
                      </div>
                    </div>

                    <div style={{ fontSize: 11, color: T.textFaint, lineHeight: 1.5 }}>
                      Bilder werden bis zum Retouren-Eingang aufbewahrt und können im Ticket eingesehen werden.
                    </div>
                  </div>

                  <Divider spacing={2} />

                  <ToggleLine
                    label="Zusätzliches Kommentarfeld"
                    checked={!!settings.bilderKommentarAktiv}
                    onChange={(val) => setSettingsAndPulse((s) => ({ ...s, bilderKommentarAktiv: val }))}
                  />

                  {settings.bilderKommentarAktiv && (
                    <div style={{
                      marginLeft: 12, paddingLeft: 14,
                      borderLeft: `1px solid ${T.lineFaint}`,
                    }}>
                      <ToggleLine
                        label="Pflichtfeld"
                        checked={!!settings.bilderKommentarPflicht}
                        onChange={(val) => setSettingsAndPulse((s) => ({ ...s, bilderKommentarPflicht: val }))}
                      />
                    </div>
                  )}

                  <TextCustomizer
                    value={settings.bilderTexts || {}}
                    onChange={(next) => setSettingsAndPulse((s) => ({ ...s, bilderTexts: next }))}
                    defaults={BILDER_TEXT_DEFAULTS}
                    fields={TEXT_FIELDS}
                  />
                </CollapseBody>
              </div>
            </SettingsIsland>
          </SettingsSection>

        </div>

        {/* RIGHT — Live Preview */}
        <PortalLivePreview
          options={previewOptions}
          creditOptions={creditOptions}
          branding={branding}
          stepNames={stepNames}
          previewStep={previewStep}
          onPreviewStepChange={setPreviewStep}
          lastUpdatedAt={lastUpdatedAt}
        />
      </div>
    </SettingsPageShell>
  );
}
