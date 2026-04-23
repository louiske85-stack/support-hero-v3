import React, { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/api/apiClient";
import { useWorkspace } from "@/hooks/useWorkspace";
import {
  ShieldCheck,
  X,
  Hash,
  AtSign,
  Tag as TagIcon,
  Package,
  ShoppingBag,
  Search,
  Plus,
  Info,
  Trash2,
  Check,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import SettingsPageShell, {
  SettingsSection,
  SettingsIsland,
  ToggleRow,
  FieldLabel,
  T,
} from "@/components/returns-settings/SettingsPageShell";

/* ============================================================
   Lokale Persistenz — damit die Seite auch ohne Backend speichert.
   ============================================================ */
const RESTRICTIONS_LOCAL_KEY = 'returns_portal_restrictions';
const loadRestrictionsLocal = () => {
  try {
    const raw = localStorage.getItem(RESTRICTIONS_LOCAL_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
};
const saveRestrictionsLocal = (v) => {
  try { localStorage.setItem(RESTRICTIONS_LOCAL_KEY, JSON.stringify(v)); return true; }
  catch { return false; }
};

/* ============================================================
   Shopify-Logo — exakt Muster „LogoChip" aus den Kundenoptionen:
   plain img, ~16 px, kein Pill, direkt in die Headline gesetzt.
   ============================================================ */
function ShopLogo({ size = 16 }) {
  return (
    <img
      src="/logos/shopify.png"
      alt="Shopify"
      title="Shopify"
      style={{
        height: size, width: 'auto',
        maxWidth: size * 3,
        objectFit: 'contain',
        display: 'inline-block',
        flexShrink: 0,
        verticalAlign: 'middle',
      }}
    />
  );
}

/* ============================================================
   MOCK_PRODUCTS — Platzhalter für den echten Shopify-Produktsync.
   ============================================================ */
const _pImg = (seed) => `https://picsum.photos/seed/${seed}/80/80`;
const MOCK_PRODUCTS = [
  { id: 'prod_1', title: 'Basic T-Shirt',          sku: 'TS-BASIC',      price: '29,99 €', type: 'Shirts',      image: _pImg('tshirt-basic'),  tags: ['basic', 'shirts'] },
  { id: 'prod_2', title: 'Slim Fit Jeans Blue',    sku: 'JN-SLIM-32',    price: '79,99 €', type: 'Hosen',       image: _pImg('jeans-blue'),    tags: ['basic', 'hosen'] },
  { id: 'prod_3', title: 'Sneaker Classic White',  sku: 'SN-CLS-WHT',    price: '89,99 €', type: 'Schuhe',      image: _pImg('sneaker-white'), tags: ['schuhe'] },
  { id: 'prod_4', title: 'Hoodie Oversize Black',  sku: 'HD-OS-BLK',     price: '59,99 €', type: 'Hoodies',     image: _pImg('hoodie-black'),  tags: ['hoodies', 'oversized'] },
  { id: 'prod_5', title: 'Cap Logo Stick',         sku: 'CAP-LOGO',      price: '19,99 €', type: 'Accessoires', image: _pImg('cap-logo'),      tags: ['accessoires'] },
  { id: 'prod_6', title: 'Sale T-Shirt (Final)',   sku: 'TS-SALE-FINAL', price: '9,99 €',  type: 'Shirts',      image: _pImg('tshirt-sale'),   tags: ['final-sale', 'shirts'], sale: true },
  { id: 'prod_7', title: 'Gifted Item Free',       sku: 'GIFT-FREE',     price: '0,00 €',  type: 'Sonstiges',   image: _pImg('gift-free'),     tags: ['gift'], free: true },
  { id: 'prod_8', title: 'Personalisiertes Shirt', sku: 'TS-CUSTOM',     price: '39,99 €', type: 'Shirts',      image: _pImg('tshirt-custom'), tags: ['personalized', 'custom', 'final-sale'] },
];

const productsForTag = (tag) => {
  const t = String(tag || '').trim().toLowerCase();
  if (!t) return [];
  return MOCK_PRODUCTS.filter((p) => (p.tags || []).includes(t));
};

/* ============================================================
   SubHeader — kleiner Sub-Gruppen-Titel innerhalb einer Card.
   Titel-Zeile ist inline-flex, damit das Shopify-Logo direkt hinter
   dem Titel stehen kann (nicht am rechten Rand).
   ============================================================ */
function SubHeader({ title, description, showShopify = false }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 8,
        fontSize: 13, fontWeight: 600, color: T.text,
        letterSpacing: '-0.005em',
      }}>
        {title}
        {showShopify && <ShopLogo size={15} />}
      </div>
      {description && (
        <div style={{
          fontSize: 11.5, color: T.textMuted,
          marginTop: 3, lineHeight: 1.5,
        }}>
          {description}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   RuleChipFlow — alle Regeln als fließende Chips, wrap zur
   nächsten Zeile. Ganz unten inline: Typ-Segment + Input + Plus.
   ============================================================ */
function RuleChipFlow({
  rules = [],
  onAdd,
  onRemove,
  types = [],
  emptyHint = 'Noch keine Einträge — unten hinzufügen.',
  accent = 'neutral', // 'neutral' | 'green'
}) {
  const [addType, setAddType] = useState(types[0]?.key || '');
  const [addValue, setAddValue] = useState('');
  const current = types.find((t) => t.key === addType) || types[0];

  const commit = () => {
    const v = addValue.trim();
    if (!v) return;
    onAdd(addType, v);
    setAddValue('');
  };

  // Monochromer Chip-Stil — kein grüner Accent mehr, einheitlich mit Rest.
  const chipBg = T.soft;
  const chipBorder = T.line;
  const chipText = T.textBody;
  const typeBg = '#FFFFFF';
  const typeBorder = T.line;

  return (
    <div>
      {/* Chip-Fluss */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', alignItems: 'center',
        gap: 6,
        padding: rules.length === 0 ? '14px 14px' : '10px 10px',
        minHeight: 48,
        background: '#FFFFFF',
        border: `1px solid ${T.lineFaint}`,
        borderRadius: 8,
      }}>
        {rules.length === 0 ? (
          <span style={{ fontSize: 12, color: T.textFaint }}>
            {emptyHint}
          </span>
        ) : rules.map((r, idx) => {
          const typeDef = types.find((t) => t.key === r.type);
          const Icon = typeDef?.icon || Hash;
          return (
            <span
              key={`${r.type}:${r.value}:${idx}`}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                padding: '3px 4px 3px 7px',
                background: chipBg,
                border: `1px solid ${chipBorder}`,
                borderRadius: 6,
                fontSize: 12,
                color: chipText,
              }}
            >
              <Icon size={11} strokeWidth={2} color={T.textMuted} />
              <span style={{
                fontFamily: typeDef?.monospace
                  ? 'ui-monospace, SFMono-Regular, Menlo, monospace'
                  : 'inherit',
              }}>
                {r.value}
              </span>
              <button
                type="button"
                onClick={() => onRemove(idx)}
                title="Entfernen"
                style={{
                  width: 16, height: 16,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  background: 'transparent', border: 'none', padding: 0,
                  color: T.textFaint, cursor: 'pointer',
                  marginLeft: 2,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#DC2626')}
                onMouseLeave={(e) => (e.currentTarget.style.color = T.textFaint)}
              >
                <X size={11} strokeWidth={2.4} />
              </button>
            </span>
          );
        })}
      </div>

      {/* Add-Leiste */}
      <div style={{
        marginTop: 8,
        display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap',
      }}>
        {/* Typ-Segment (nur wenn mehr als 1 Typ) */}
        {types.length > 1 && (
          <div style={{
            display: 'inline-flex',
            padding: 2,
            background: typeBg,
            border: `1px solid ${typeBorder}`,
            borderRadius: 7,
            gap: 1,
            flexShrink: 0,
          }}>
            {types.map((typ) => {
              const active = addType === typ.key;
              const Icon = typ.icon;
              return (
                <button
                  key={typ.key}
                  type="button"
                  onClick={() => setAddType(typ.key)}
                  title={typ.label}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    height: 24, padding: '0 9px',
                    background: active ? T.soft : 'transparent',
                    color: active ? T.text : T.textMuted,
                    border: 'none', borderRadius: 5,
                    fontSize: 11, fontWeight: active ? 600 : 500,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {Icon && <Icon size={11} strokeWidth={2} />}
                  {typ.label}
                </button>
              );
            })}
          </div>
        )}

        <input
          type="text"
          value={addValue}
          onChange={(e) => setAddValue(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } }}
          placeholder={current?.placeholder || 'Wert eingeben …'}
          style={{
            flex: 1, minWidth: 140,
            height: 28, padding: '0 10px',
            background: '#FFFFFF',
            border: `1px solid ${T.line}`,
            borderRadius: 6,
            fontSize: 12.5,
            fontFamily: current?.monospace
              ? 'ui-monospace, SFMono-Regular, Menlo, monospace'
              : 'inherit',
            color: T.text,
            outline: 'none',
          }}
        />

        <button
          type="button"
          onClick={commit}
          disabled={!addValue.trim()}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            height: 28, padding: '0 10px',
            background: addValue.trim() ? T.accent : T.soft,
            color: addValue.trim() ? '#FFFFFF' : T.textFaint,
            border: addValue.trim() ? 'none' : `1px solid ${T.line}`,
            borderRadius: 6,
            fontSize: 12, fontWeight: 500,
            cursor: addValue.trim() ? 'pointer' : 'not-allowed',
            fontFamily: 'inherit',
            boxShadow: addValue.trim() ? '0 1px 2px rgba(99,102,241,0.25)' : 'none',
          }}
        >
          <Plus size={11} strokeWidth={2.4} />
          Hinzufügen
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   ProductChipFlow — gemischte Liste aus Produkt-Chips (mit Thumbnail)
   und Tag-Chips (mit Thumbnail-Stack der erfassten Produkte), plus
   „Produkte wählen"-Button und Tag-Input-Leiste.
   Alles in einer einzigen wrap-fähigen Zeile.
   ============================================================ */
function ProductChipFlow({
  productIds = [],
  onProductsChange,
  tags = [],
  onTagsChange,
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [tagInput, setTagInput] = useState('');

  // Berechne: welche Produkte werden durch welchen Tag abgedeckt?
  // Map: productId → erster abdeckender Tag (für Anzeige „via #tag")
  const coveringTagByProductId = {};
  tags.forEach((t) => {
    productsForTag(t).forEach((p) => {
      if (!coveringTagByProductId[p.id]) coveringTagByProductId[p.id] = t;
    });
  });
  const idsCoveredByTags = new Set(Object.keys(coveringTagByProductId));

  // Effektiv gesperrte Produkte = manuell gewählt ∪ über Tag abgedeckt
  const effectiveBlockedIds = new Set([
    ...productIds,
    ...idsCoveredByTags,
  ]);
  const products = MOCK_PRODUCTS.filter((p) => effectiveBlockedIds.has(p.id));

  const removeProduct = (id) => onProductsChange(productIds.filter((x) => x !== id));
  const removeTag = (t) => onTagsChange(tags.filter((x) => x !== t));
  const commitTag = () => {
    const v = tagInput.trim();
    if (!v || tags.includes(v)) { setTagInput(''); return; }
    onTagsChange([...tags, v]);
    setTagInput('');
  };

  const isEmpty = products.length === 0 && tags.length === 0;

  return (
    <div>
      {/* Chip-Fluss: Produkte + Tags in einer Leiste */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', alignItems: 'center',
        gap: 6,
        padding: isEmpty ? '14px 14px' : '8px 8px',
        minHeight: 52,
        background: '#FFFFFF',
        border: `1px solid ${T.lineFaint}`,
        borderRadius: 8,
      }}>
        {isEmpty && (
          <span style={{ fontSize: 12, color: T.textFaint }}>
            Keine Artikel gesperrt — rechts Produkte oder Tags hinzufügen.
          </span>
        )}

        {products.map((p) => {
          const viaTag = coveringTagByProductId[p.id]; // falls via Tag abgedeckt
          const isManual = productIds.includes(p.id);
          // Produkt kann nur entfernt werden, wenn es NICHT nur via Tag drin ist
          const canRemove = isManual;
          return (
            <span
              key={p.id}
              title={viaTag
                ? `Automatisch gesperrt via Tag #${viaTag}${isManual ? ' (und manuell gewählt)' : ''}`
                : p.title}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '3px 4px 3px 4px',
                background: viaTag ? '#F5F3FF' : T.soft,
                border: `1px solid ${viaTag ? 'rgba(99,102,241,0.18)' : T.line}`,
                borderRadius: 7,
                fontSize: 12,
                color: T.textBody,
              }}
            >
              <img
                src={p.image}
                alt=""
                style={{
                  width: 20, height: 20,
                  borderRadius: 4,
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
              <span style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {p.title}
              </span>
              {viaTag && (
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 3,
                  padding: '1px 5px',
                  background: '#FFFFFF',
                  border: '1px solid rgba(99,102,241,0.25)',
                  borderRadius: 4,
                  fontSize: 10, fontWeight: 600,
                  color: '#4F46E5',
                  letterSpacing: '-0.005em',
                }}>
                  <TagIcon size={9} strokeWidth={2.2} />
                  {viaTag}
                </span>
              )}
              {canRemove ? (
                <button
                  type="button"
                  onClick={() => removeProduct(p.id)}
                  title="Entfernen"
                  style={{
                    width: 16, height: 16,
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    background: 'transparent', border: 'none', padding: 0,
                    color: T.textFaint, cursor: 'pointer', marginLeft: 2,
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#DC2626')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = T.textFaint)}
                >
                  <X size={11} strokeWidth={2.4} />
                </button>
              ) : (
                <span
                  title={`Entferne den Tag „${viaTag}", um dieses Produkt aus der Liste zu nehmen.`}
                  style={{
                    width: 16, height: 16,
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    color: T.textFaint, opacity: 0.4, marginLeft: 2,
                    cursor: 'help',
                  }}
                >
                  <Lock size={10} strokeWidth={2.2} />
                </span>
              )}
            </span>
          );
        })}

        {tags.map((t) => {
          const matched = productsForTag(t);
          return (
            <span
              key={t}
              title={matched.length
                ? `Erfasst ${matched.length} Produkt${matched.length === 1 ? '' : 'e'}: ${matched.map(m => m.title).join(', ')}`
                : 'Kein aktuelles Produkt mit diesem Tag'}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '3px 4px 3px 7px',
                background: '#EEF2FF',
                border: '1px solid rgba(99,102,241,0.22)',
                borderRadius: 6,
                fontSize: 12,
                color: '#4338CA',
              }}
            >
              <TagIcon size={11} strokeWidth={2} color="#6366F1" />
              <span style={{ fontWeight: 500 }}>{t}</span>
              {/* Thumbnail-Stack der erfassten Produkte */}
              {matched.length > 0 && (
                <span style={{
                  display: 'inline-flex', alignItems: 'center',
                  marginLeft: 2,
                }}>
                  {matched.slice(0, 3).map((p, i) => (
                    <img
                      key={p.id}
                      src={p.image}
                      alt=""
                      title={p.title}
                      style={{
                        width: 16, height: 16,
                        borderRadius: 3,
                        objectFit: 'cover',
                        border: '1.5px solid #FFFFFF',
                        display: 'block',
                        marginLeft: i === 0 ? 0 : -6,
                        zIndex: 3 - i,
                        position: 'relative',
                      }}
                    />
                  ))}
                  <span style={{
                    marginLeft: 4,
                    fontSize: 10.5, fontWeight: 600,
                    color: '#6366F1',
                    fontVariantNumeric: 'tabular-nums',
                  }}>
                    {matched.length}
                  </span>
                </span>
              )}
              {matched.length === 0 && (
                <span style={{
                  marginLeft: 2,
                  fontSize: 10.5, color: T.textFaint,
                  fontStyle: 'italic',
                }}>
                  keine Treffer
                </span>
              )}
              <button
                type="button"
                onClick={() => removeTag(t)}
                title="Entfernen"
                style={{
                  width: 16, height: 16,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  background: 'transparent', border: 'none', padding: 0,
                  color: '#6366F1', opacity: 0.6, cursor: 'pointer', marginLeft: 2,
                }}
                onMouseEnter={(e) => { e.currentTarget.style.opacity = 1; e.currentTarget.style.color = '#DC2626'; }}
                onMouseLeave={(e) => { e.currentTarget.style.opacity = 0.6; e.currentTarget.style.color = '#6366F1'; }}
              >
                <X size={11} strokeWidth={2.4} />
              </button>
            </span>
          );
        })}
      </div>

      {/* Add-Leiste: Produkte-wählen-Button + Tag-Input */}
      <div style={{
        marginTop: 8,
        display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap',
      }}>
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            height: 28, padding: '0 10px',
            background: '#FFFFFF',
            border: `1px solid ${T.line}`,
            borderRadius: 6,
            fontSize: 12, fontWeight: 500,
            color: T.textBody,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = T.soft)}
          onMouseLeave={(e) => (e.currentTarget.style.background = '#FFFFFF')}
        >
          <ShoppingBag size={12} color={T.textMuted} strokeWidth={2} />
          Produkte wählen
        </button>

        <input
          type="text"
          value={tagInput}
          onChange={(e) => setTagInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commitTag(); } }}
          placeholder="Produkt-Tag eingeben (z. B. final-sale)"
          style={{
            flex: 1, minWidth: 160,
            height: 28, padding: '0 10px',
            background: '#FFFFFF',
            border: `1px solid ${T.line}`,
            borderRadius: 6,
            fontSize: 12.5,
            color: T.text,
            outline: 'none',
            fontFamily: 'inherit',
          }}
        />

        <button
          type="button"
          onClick={commitTag}
          disabled={!tagInput.trim()}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            height: 28, padding: '0 10px',
            background: tagInput.trim() ? T.accent : T.soft,
            color: tagInput.trim() ? '#FFFFFF' : T.textFaint,
            border: tagInput.trim() ? 'none' : `1px solid ${T.line}`,
            borderRadius: 6,
            fontSize: 12, fontWeight: 500,
            cursor: tagInput.trim() ? 'pointer' : 'not-allowed',
            fontFamily: 'inherit',
            boxShadow: tagInput.trim() ? '0 1px 2px rgba(99,102,241,0.25)' : 'none',
          }}
        >
          <Plus size={11} strokeWidth={2.4} />
          Tag
        </button>
      </div>

      {pickerOpen && (
        <ProductPickerModal
          initialSelected={productIds}
          lockedByTag={coveringTagByProductId}
          onClose={() => setPickerOpen(false)}
          onConfirm={(ids) => { onProductsChange(ids); setPickerOpen(false); }}
        />
      )}
    </div>
  );
}

function ProductPickerModal({ initialSelected, lockedByTag = {}, onClose, onConfirm }) {
  const [selected, setSelected] = useState(new Set(initialSelected));
  const [q, setQ] = useState('');
  const qn = q.trim().toLowerCase();
  const filtered = !qn ? MOCK_PRODUCTS : MOCK_PRODUCTS.filter((p) =>
    p.title.toLowerCase().includes(qn) || p.sku.toLowerCase().includes(qn)
  );

  const toggle = (id) => {
    if (lockedByTag[id]) return; // Via Tag abgedeckt — nicht direkt abwählbar
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  };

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
          width: 560, maxWidth: 'calc(100vw - 32px)',
          maxHeight: 'calc(100vh - 60px)',
          background: '#FFFFFF',
          borderRadius: 12,
          boxShadow: '0 25px 50px -12px rgba(15,23,42,0.35)',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 10,
          padding: '14px 18px',
          borderBottom: `1px solid ${T.lineFaint}`,
        }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: T.text }}>
              Produkte aus dem Store wählen
            </div>
            <ShopLogo size={15} />
          </div>
          <button
            type="button"
            onClick={onClose}
            title="Schließen"
            style={{
              width: 28, height: 28,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              background: 'transparent', border: 'none', borderRadius: 6,
              cursor: 'pointer', color: T.textMuted,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = T.soft)}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <X size={15} strokeWidth={2} />
          </button>
        </div>

        <div style={{ padding: '12px 18px 8px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            height: 34, padding: '0 12px',
            background: T.soft,
            border: `1px solid ${T.line}`,
            borderRadius: 8,
          }}>
            <Search size={13} color={T.textMuted} strokeWidth={2} />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Nach Titel oder SKU suchen …"
              style={{
                flex: 1,
                background: 'transparent', border: 'none', outline: 'none',
                fontSize: 13, color: T.text,
              }}
              autoFocus
            />
          </div>
        </div>

        <div style={{
          flex: 1, minHeight: 0, overflowY: 'auto',
          padding: '4px 12px 12px',
        }}>
          {filtered.length === 0 ? (
            <div style={{
              padding: '22px 16px',
              textAlign: 'center',
              fontSize: 12.5, color: T.textMuted,
            }}>
              Keine Produkte gefunden.
            </div>
          ) : (
            filtered.map((p) => {
              const lockTag = lockedByTag[p.id];
              const isLocked = !!lockTag;
              const isSel = selected.has(p.id) || isLocked;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => toggle(p.id)}
                  disabled={isLocked}
                  title={isLocked
                    ? `Automatisch über Tag „${lockTag}" gesperrt — entferne den Tag, um dieses Produkt manuell zu verwalten.`
                    : p.title}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    width: '100%',
                    padding: '8px 10px',
                    background: isLocked ? '#F5F3FF' : isSel ? '#EEF2FF' : 'transparent',
                    border: 'none',
                    borderRadius: 7,
                    cursor: isLocked ? 'not-allowed' : 'pointer',
                    textAlign: 'left',
                    fontFamily: 'inherit',
                  }}
                >
                  <span style={{
                    width: 16, height: 16,
                    borderRadius: 4,
                    border: isSel ? 'none' : `1px solid ${T.line}`,
                    background: isSel ? T.accent : '#FFFFFF',
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                    opacity: isLocked ? 0.85 : 1,
                  }}>
                    {isSel && <Check size={11} color="#FFFFFF" strokeWidth={3} />}
                  </span>
                  <img
                    src={p.image}
                    alt=""
                    style={{
                      width: 34, height: 34, borderRadius: 6,
                      objectFit: 'cover', flexShrink: 0,
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: 13, fontWeight: 500, color: T.text,
                      lineHeight: 1.35,
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      flexWrap: 'wrap',
                    }}>
                      {p.title}
                      {isLocked && (
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: 3,
                          padding: '1px 6px',
                          background: '#FFFFFF',
                          border: '1px solid rgba(99,102,241,0.25)',
                          borderRadius: 4,
                          fontSize: 10, fontWeight: 600,
                          color: '#4F46E5',
                        }}>
                          <TagIcon size={9} strokeWidth={2.2} />
                          {lockTag}
                        </span>
                      )}
                    </div>
                    <div style={{
                      fontSize: 11.5, color: T.textMuted, marginTop: 1,
                      display: 'inline-flex', gap: 8, alignItems: 'center',
                    }}>
                      <span style={{
                        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                      }}>{p.sku}</span>
                      <span>·</span>
                      <span>{p.type}</span>
                      {p.sale && <span style={{ color: '#B45309' }}>Sale</span>}
                      {p.free && <span style={{ color: '#047857' }}>Kostenlos</span>}
                    </div>
                  </div>
                  <div style={{
                    fontSize: 12.5, color: T.textBody,
                    fontVariantNumeric: 'tabular-nums',
                  }}>
                    {p.price}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 18px',
          borderTop: `1px solid ${T.lineFaint}`,
          background: T.soft,
        }}>
          <div style={{ fontSize: 12, color: T.textMuted }}>
            {selected.size} ausgewählt
          </div>
          <div style={{ display: 'inline-flex', gap: 8 }}>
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
                fontFamily: 'inherit',
              }}
            >
              Abbrechen
            </button>
            <button
              type="button"
              onClick={() => onConfirm(Array.from(selected))}
              style={{
                padding: '7px 14px',
                fontSize: 12.5, fontWeight: 500,
                color: '#FFFFFF',
                background: T.accent,
                border: 'none', borderRadius: 6,
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(99,102,241,0.3)',
                fontFamily: 'inherit',
              }}
            >
              Auswahl übernehmen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   ToggleCheck — Toggle mit Check-Icon im Thumb.
   Wenn aktiv, wird ein lila Häkchen im weißen Thumb sichtbar —
   klarer visueller Hinweis, dass die Regel aktiv ist.
   ============================================================ */
function ToggleCheck({ checked, onChange, disabled = false }) {
  const w = 36, h = 20, k = 16;
  const pad = (h - k) / 2;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      style={{
        width: w, height: h,
        borderRadius: h / 2,
        border: 'none',
        padding: 0,
        background: disabled ? T.softer : checked ? T.accent : '#CBD5E1',
        position: 'relative',
        cursor: disabled ? 'default' : 'pointer',
        transition: 'background 150ms ease',
        flexShrink: 0,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: pad,
          left: checked ? w - k - pad : pad,
          width: k, height: k,
          borderRadius: '50%',
          background: '#FFFFFF',
          boxShadow: '0 1px 2px rgba(15,23,42,0.15)',
          transition: 'left 150ms ease',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        {checked && (
          <Check size={10} color={T.accent} strokeWidth={3.2} />
        )}
      </span>
    </button>
  );
}

/* ============================================================
   RuleToggle — einzelner Grundregel-Eintrag mit Toggle LINKS
   direkt neben dem Label. Kein „auseinander-gestrecktes" Layout
   mehr; Zuordnung Toggle ↔ Text ist sofort eindeutig.
   ============================================================ */
function RuleToggle({ title, description, checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 12,
        padding: '12px 14px',
        width: '100%',
        background: checked ? 'rgba(99,102,241,0.035)' : T.soft,
        border: `1px solid ${checked ? 'rgba(99,102,241,0.25)' : T.lineFaint}`,
        borderRadius: 9,
        cursor: 'pointer',
        textAlign: 'left',
        fontFamily: 'inherit',
        transition: 'background 120ms ease, border-color 120ms ease',
      }}
    >
      <div onClick={(e) => e.stopPropagation()} style={{ marginTop: 1 }}>
        <ToggleCheck checked={checked} onChange={onChange} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 13, fontWeight: 500,
          color: T.text,
          lineHeight: 1.35,
        }}>
          {title}
        </div>
        {description && (
          <div style={{
            fontSize: 11.5, color: T.textMuted,
            marginTop: 2, lineHeight: 1.45,
          }}>
            {description}
          </div>
        )}
      </div>
    </button>
  );
}

/* ============================================================
   DiscountToggleRow — kompakte Version der Rabatt-Regel:
   Die Prozent-Zahl ist als unterstrichener Inline-Input direkt
   im Beschreibungstext — kein separater grauer Kasten mehr.
   ============================================================ */
function DiscountToggleRow({ checked, onChange, threshold, onThresholdChange }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 12,
      padding: '12px 14px',
      background: checked ? 'rgba(99,102,241,0.035)' : T.soft,
      border: `1px solid ${checked ? 'rgba(99,102,241,0.25)' : T.lineFaint}`,
      borderRadius: 9,
      transition: 'background 120ms ease, border-color 120ms ease',
    }}>
      <div style={{ marginTop: 1 }}>
        <ToggleCheck checked={checked} onChange={onChange} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 13, fontWeight: 500,
          color: T.text, lineHeight: 1.35,
        }}>
          Stark reduzierte Artikel ausschließen
        </div>
        <div style={{
          fontSize: 11.5, color: T.textMuted,
          marginTop: 3, lineHeight: 1.55,
          display: 'inline-flex', alignItems: 'center', gap: 4,
          flexWrap: 'wrap',
        }}>
          Rabatt ab
          <span style={{
            display: 'inline-flex', alignItems: 'baseline', gap: 1,
            padding: '0 6px 1px',
            background: checked ? '#FFFFFF' : 'transparent',
            border: `1px solid ${checked ? 'rgba(99,102,241,0.3)' : 'transparent'}`,
            borderRadius: 5,
            transition: 'border-color 120ms ease, background 120ms ease',
          }}>
            <input
              type="number"
              min={0} max={100}
              value={threshold}
              disabled={!checked}
              onChange={(e) => onThresholdChange(parseInt(e.target.value) || 0)}
              style={{
                width: 32, padding: 0,
                border: 'none', outline: 'none',
                background: 'transparent',
                fontSize: 12, fontWeight: 600,
                color: checked ? T.text : T.textFaint,
                textAlign: 'center',
                fontVariantNumeric: 'tabular-nums',
                fontFamily: 'inherit',
                cursor: checked ? 'text' : 'not-allowed',
              }}
            />
            <span style={{
              fontSize: 11.5,
              fontWeight: 600,
              color: checked ? T.text : T.textFaint,
            }}>
              %
            </span>
          </span>
          wird gesperrt.
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   SECTION 1 — Grundregeln
   3 RuleToggles nebeneinander — Toggle sitzt jeweils links direkt
   neben seinem Text, kein unklarer Abstand mehr.
   ============================================================ */
function GrundregelnCard({ settings, setSettings }) {
  return (
    <SettingsSection
      title="Grundregeln"
      description="Grundlegende Regeln, die für jede Retouren-Anmeldung gelten."
    >
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: 10,
      }}>
        <RuleToggle
          title="Bestellnummer erforderlich"
          description="Ohne Bestellnummer keine Retoure."
          checked={!!settings.bestellnummerErforderlich}
          onChange={(v) => setSettings({ ...settings, bestellnummerErforderlich: v })}
        />
        <RuleToggle
          title="Artikel nur einmal retournierbar"
          description="Bereits retournierte Artikel bleiben gesperrt."
          checked={!!settings.artikelNurEinmal}
          onChange={(v) => setSettings({ ...settings, artikelNurEinmal: v })}
        />
        <RuleToggle
          title="Bestellung nur einmal retournierbar"
          description="Pro Bestellnummer nur eine Retoure möglich."
          checked={!!settings.bestellungNurEinmal}
          onChange={(v) => setSettings({ ...settings, bestellungNurEinmal: v })}
        />
      </div>
    </SettingsSection>
  );
}

/* ============================================================
   SECTION 2 — Ausschlüsse
   2-spaltiges Grid: LINKS Produkte, RECHTS Kunden & Bestellungen.
   ============================================================ */
function AusschluesseCard({ settings, setSettings }) {
  // Produkte-Seite
  const productIds = settings.blockedProductIds || [];
  const productTags = settings.produktTags || [];

  // Kunden-Regeln (E-Mail + Kunden-Tag)
  const kundenRules = [
    ...(settings.blockEmails || []).map((v) => ({ type: 'email', value: v })),
    ...(settings.blockKundenTags || []).map((v) => ({ type: 'customerTag', value: v })),
  ];
  const kundenKey = { email: 'blockEmails', customerTag: 'blockKundenTags' };
  const addKundenRule = (type, value) => {
    const key = kundenKey[type];
    if (!key || (settings[key] || []).includes(value)) return;
    setSettings({ ...settings, [key]: [...(settings[key] || []), value] });
  };
  const removeKundenRule = (flatIdx) => {
    const rule = kundenRules[flatIdx];
    if (!rule) return;
    const key = kundenKey[rule.type];
    setSettings({ ...settings, [key]: (settings[key] || []).filter((v) => v !== rule.value) });
  };

  // Bestellungs-Regeln (Bestell-Nr + Order-Tag)
  const bestellungRules = [
    ...(settings.blockBestellnummern || []).map((v) => ({ type: 'orderNumber', value: v })),
    ...(settings.blockOrderTags || []).map((v) => ({ type: 'orderTag', value: v })),
  ];
  const bestellungKey = { orderNumber: 'blockBestellnummern', orderTag: 'blockOrderTags' };
  const addBestellungRule = (type, value) => {
    const key = bestellungKey[type];
    if (!key || (settings[key] || []).includes(value)) return;
    setSettings({ ...settings, [key]: [...(settings[key] || []), value] });
  };
  const removeBestellungRule = (flatIdx) => {
    const rule = bestellungRules[flatIdx];
    if (!rule) return;
    const key = bestellungKey[rule.type];
    setSettings({ ...settings, [key]: (settings[key] || []).filter((v) => v !== rule.value) });
  };

  return (
    <SettingsSection
      title="Ausschlüsse"
      description="Artikel, Bestellungen und Kunden, die keine Retoure auslösen können."
    >
      <SettingsIsland padding={0}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
          gap: 0,
        }}>
          {/* LINKS — Produkte */}
          <div style={{
            padding: '18px 18px 18px',
            borderRight: `1px solid ${T.lineFaint}`,
          }}>
            <SubHeader
              title="Produkte"
              description="Einzelne Artikel oder ganze Tag-Gruppen sperren."
              showShopify
            />

            {/* Auto-Filter — gleicher Pill-Stil wie Grundregeln */}
            <div style={{
              display: 'flex', flexDirection: 'column', gap: 10,
              marginBottom: 14,
            }}>
              <RuleToggle
                title="Kostenlose Bestellungen ausschließen"
                description="Artikel aus 0-€-Bestellungen werden automatisch gesperrt."
                checked={!!settings.excludeFreeOrders}
                onChange={(v) => setSettings({ ...settings, excludeFreeOrders: v })}
              />
              <DiscountToggleRow
                checked={!!settings.excludeHeavyDiscounts}
                onChange={(v) => setSettings({ ...settings, excludeHeavyDiscounts: v })}
                threshold={settings.heavyDiscountThreshold ?? 50}
                onThresholdChange={(n) => setSettings({
                  ...settings,
                  heavyDiscountThreshold: Math.max(0, Math.min(100, n)),
                })}
              />
            </div>

            <ProductChipFlow
              productIds={productIds}
              onProductsChange={(ids) => setSettings({ ...settings, blockedProductIds: ids })}
              tags={productTags}
              onTagsChange={(tgs) => setSettings({ ...settings, produktTags: tgs })}
            />
          </div>

          {/* RECHTS — Kunden (oben) + Bestellungen (unten) */}
          <div style={{
            display: 'flex', flexDirection: 'column',
          }}>
            {/* Kunden */}
            <div style={{ padding: '18px 18px 18px' }}>
              <SubHeader
                title="Kunden"
                description="E-Mail-Adressen oder Kunden-Tags sperren."
                showShopify
              />
              <RuleChipFlow
                rules={kundenRules}
                onAdd={addKundenRule}
                onRemove={removeKundenRule}
                types={[
                  { key: 'email',       icon: AtSign,  label: 'E-Mail',     placeholder: 'spam@example.com' },
                  { key: 'customerTag', icon: TagIcon, label: 'Kunden-Tag', placeholder: 'fraud-risk' },
                ]}
                emptyHint="Keine gesperrten Kunden."
              />
            </div>

            <div style={{ height: 1, background: T.lineFaint }} />

            {/* Bestellungen — ohne Shopify-Logo */}
            <div style={{ padding: '18px 18px 18px' }}>
              <SubHeader
                title="Bestellungen"
                description="Einzelne Bestellnummern oder Order-Tags sperren."
              />
              <RuleChipFlow
                rules={bestellungRules}
                onAdd={addBestellungRule}
                onRemove={removeBestellungRule}
                types={[
                  { key: 'orderNumber', icon: Hash,    label: 'Bestell-Nr.', placeholder: '#1042', monospace: true },
                  { key: 'orderTag',    icon: TagIcon, label: 'Order-Tag',   placeholder: 'no-return' },
                ]}
                emptyHint="Keine gesperrten Bestellungen."
              />
            </div>
          </div>
        </div>
      </SettingsIsland>
    </SettingsSection>
  );
}

/* ============================================================
   SECTION 3 — Ausnahmen (Allow-Liste)
   Einfacher Rule-Chip-Flow mit grünem Akzent.
   ============================================================ */
function AusnahmenCard({ settings, setSettings }) {
  const rules = [
    ...(settings.allowEmails || []).map((v) => ({ type: 'email', value: v })),
    ...(settings.allowBestellnummern || []).map((v) => ({ type: 'orderNumber', value: v })),
    ...(settings.allowOrderTags || []).map((v) => ({ type: 'orderTag', value: v })),
  ];
  const ruleToKey = {
    email: 'allowEmails',
    orderNumber: 'allowBestellnummern',
    orderTag: 'allowOrderTags',
  };
  const addRule = (type, value) => {
    const key = ruleToKey[type];
    if (!key) return;
    if ((settings[key] || []).includes(value)) return;
    setSettings({ ...settings, [key]: [...(settings[key] || []), value] });
  };
  const removeRule = (flatIdx) => {
    const rule = rules[flatIdx];
    if (!rule) return;
    const key = ruleToKey[rule.type];
    const list = (settings[key] || []).filter((v) => v !== rule.value);
    setSettings({ ...settings, [key]: list });
  };

  return (
    <SettingsSection
      title={
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          Ausnahmen
          <ShopLogo size={15} />
        </span>
      }
      description="Diese Einträge umgehen alle Ausschlüsse oben — auch die Grundregeln."
    >
      <SettingsIsland padding={18}>
        <RuleChipFlow
          rules={rules}
          onAdd={addRule}
          onRemove={removeRule}
          types={[
            { key: 'email',       icon: AtSign,  label: 'E-Mail',      placeholder: 'vip@kunde.de' },
            { key: 'orderNumber', icon: Hash,    label: 'Bestell-Nr.', placeholder: '#1337', monospace: true },
            { key: 'orderTag',    icon: TagIcon, label: 'Order-Tag',   placeholder: 'always-accept' },
          ]}
          emptyHint="Keine Ausnahmen hinterlegt."
        />

        <div style={{
          marginTop: 12,
          padding: '9px 12px',
          background: T.soft,
          border: `1px solid ${T.line}`,
          borderRadius: 7,
          display: 'flex', alignItems: 'flex-start', gap: 8,
        }}>
          <Info size={13} color={T.textMuted} strokeWidth={2} style={{ marginTop: 1, flexShrink: 0 }} />
          <div style={{ fontSize: 12, color: T.textBody, lineHeight: 1.5 }}>
            Sparsam nutzen — Einträge überschreiben auch „Nur einmal retournierbar".
          </div>
        </div>
      </SettingsIsland>
    </SettingsSection>
  );
}

/* ============================================================
   MAIN PAGE
   ============================================================ */
export default function ReturnsSettingsRestrictions() {
  const qc = useQueryClient();
  const ws = useWorkspace();

  const data = useQuery({
    queryKey: ['rps', ws.data?.id],
    enabled: !!ws.data?.id,
    queryFn: async () => (await api.entities.ReturnsPortalSettings.filter({ workspace_id: ws.data.id }))[0],
  });

  const [settings, setSettings] = useState({
    artikelNurEinmal: true,
    bestellungNurEinmal: true,
    bestellnummerErforderlich: true,
    excludeFreeOrders: true, // Standard: kostenlose Bestellungen sind gesperrt
    excludeHeavyDiscounts: false,
    heavyDiscountThreshold: 50,
    produktTags: [],
    blockedProductIds: [],
    blockBestellnummern: [],
    blockEmails: [],
    blockKundenTags: [],
    blockOrderTags: [],
    allowBestellnummern: [],
    allowEmails: [],
    allowOrderTags: [],
  });

  useEffect(() => {
    if (data.data?.restrictions) {
      setSettings((s) => ({ ...s, ...data.data.restrictions }));
      return;
    }
    const local = loadRestrictionsLocal();
    if (local) setSettings((s) => ({ ...s, ...local }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.data?.id]);

  const save = useMutation({
    mutationFn: async () => {
      saveRestrictionsLocal(settings);
      try {
        window.dispatchEvent(new CustomEvent('returns-portal:settings-updated', {
          detail: { restrictions: settings },
        }));
      } catch {}
      let wid = ws.data?.id;
      if (!wid) {
        try {
          const fresh = await ws.refetch();
          wid = fresh?.data?.id;
        } catch {}
      }
      if (!wid) return { local: true };
      try {
        const payload = { restrictions: settings };
        if (data.data) {
          await api.entities.ReturnsPortalSettings.update(data.data.id, payload);
        } else {
          await api.entities.ReturnsPortalSettings.create({ ...payload, workspace_id: wid });
        }
        return { local: true, remote: true };
      } catch (err) {
        console.warn('[Restrictions] remote save skipped:', err?.message || err);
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
      console.error('[Restrictions] Save failed:', err);
      toast.error(err?.message || 'Speichern fehlgeschlagen');
    },
  });

  const baselineRef = useRef(null);
  if (baselineRef.current === null) {
    baselineRef.current = JSON.stringify(settings);
  }
  useEffect(() => {
    if (data.data?.restrictions) {
      baselineRef.current = JSON.stringify({ ...settings, ...data.data.restrictions });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.data?.id]);
  const hasChanges = JSON.stringify(settings) !== baselineRef.current;

  return (
    <SettingsPageShell
      eyebrow="Einstellungen · Kundenportal"
      title="Einschränkungen"
      description="Wer darf retournieren — und welche Artikel sind ausgeschlossen?"
      onSave={() => save.mutate()}
      isSaving={save.isPending}
      hasChanges={hasChanges}
    >
      <div style={{
        display: 'flex', flexDirection: 'column', gap: 26,
      }}>
        <GrundregelnCard  settings={settings} setSettings={setSettings} />
        <AusschluesseCard settings={settings} setSettings={setSettings} />
        <AusnahmenCard    settings={settings} setSettings={setSettings} />
      </div>
    </SettingsPageShell>
  );
}
