import React, { useState, useMemo } from 'react';
import {
  X, Send, Check, Phone,
  ChevronDown, Plus, ArrowRight, Package, Truck,
} from 'lucide-react';
import { useSupplierContacts } from '../supplier/supplierContactsStore';

/* Demo-Produkt-Katalog — später aus Order-Items oder Shop-Sync */
const PRODUCT_CATALOG = [
  { id: 'p-1', sku: 'KLR-001', name: 'klair Filter Duschkopf',      value: '49.99' },
  { id: 'p-2', sku: 'KLR-002', name: 'klair Filter-Cartridge',      value: '19.99' },
  { id: 'p-3', sku: 'NRD-101', name: 'NordFlex Yoga-Matte Premium', value: '79.99' },
  { id: 'p-4', sku: 'NRD-102', name: 'NordFlex Pulse-Roller',       value: '34.99' },
  { id: 'p-5', sku: 'AIR-201', name: 'Airwell Luftbefeuchter Pro',  value: '129.00' },
  { id: 'p-6', sku: 'AIR-202', name: 'Airwell Filter-Set 3er',      value: '24.99' },
];

/* Sprach-Templates für die vorformulierte Warehouse-Nachricht.
   Halten die Situation so kurz, dass der Empfänger sie auf einen Blick
   versteht — Kunde, Order, Produkt, Foto-Status, klare Reaktionsbitte. */
const LANGUAGES = [
  { code: 'de', label: 'DE' },
  { code: 'en', label: 'EN' },
  { code: 'zh', label: 'ZH' },
];

const MESSAGE_TEMPLATES = {
  de: {
    photo: (n) => n === 0 ? 'Kein Foto vorhanden.' : n === 1 ? 'Foto im Anhang.' : `${n} Fotos im Anhang.`,
    body: (d) => `Hi Team,

Defekt-Meldung von ${d.customer}.
Order: #${d.order} · ${d.product}
${d.photoLine}

Bitte um Reaktion innerhalb 24 h.

Danke!`,
  },
  en: {
    photo: (n) => n === 0 ? 'No photo attached.' : n === 1 ? 'Photo attached.' : `${n} photos attached.`,
    body: (d) => `Hi team,

Defect report from ${d.customer}.
Order: #${d.order} · ${d.product}
${d.photoLine}

Please reply within 24 h.

Thanks!`,
  },
  zh: {
    photo: (n) => n === 0 ? '未附图片。' : n === 1 ? '已附图片。' : `已附 ${n} 张图片。`,
    body: (d) => `团队您好，

来自 ${d.customer} 的产品缺陷报告。
订单 #${d.order} · ${d.product}
${d.photoLine}

请于 24 小时内回复。

谢谢！`,
  },
};

function computeBody(lang, conv, product, photoCount) {
  const tpl = MESSAGE_TEMPLATES[lang] || MESSAGE_TEMPLATES.de;
  return tpl.body({
    customer: conv?.customerName || '—',
    order:    conv?.ticketNr || conv?.orderNumber || '—',
    product:  product?.name || '—',
    photoLine: tpl.photo(photoCount),
  });
}

const CHANNEL_LABEL = { whatsapp: 'WhatsApp', mail: 'E-Mail', sms: 'SMS' };
const CHANNEL_LOGO  = { whatsapp: '/logos/channels/whatsapp.webp', mail: '/logos/channels/gmail.webp' };

export default function ForwardToSupplierModal({ conversation, onClose, onSent }) {
  // Lieferanten kommen aus dem Settings-Store — was dort gepflegt wird,
  // erscheint hier (nur aktive). Vorauswahl: Lieferant, dessen productIds
  // das Ticket-Produkt enthält. Wenn keiner passt, fällt auf den ersten zurück.
  const allSuppliers = useSupplierContacts();
  const activeSuppliers = useMemo(
    () => allSuppliers.filter(s => s.active !== false),
    [allSuppliers]
  );

  // Produkt — aus Conversation-Kontext oder erstes Demo-Produkt
  const initialProductId =
    PRODUCT_CATALOG.find(p => p.name === conversation?.product)?.id
    ?? PRODUCT_CATALOG[0].id;
  const [productId, setProductId] = useState(initialProductId);
  const product = PRODUCT_CATALOG.find(p => p.id === productId);

  // Multi-Recipient: Liste statt Einzelauswahl
  const [recipientIds, setRecipientIds] = useState(() => {
    const matching = activeSuppliers.find(s => s.productIds?.includes(initialProductId));
    if (matching) return [matching.id];
    return activeSuppliers.length > 0 ? [activeSuppliers[0].id] : [];
  });
  const recipients = useMemo(
    () => activeSuppliers.filter(s => recipientIds.includes(s.id)),
    [activeSuppliers, recipientIds]
  );

  // Sprache — Default aus dem ersten Empfänger, sonst DE
  const [language, setLanguage] = useState(() => {
    const first = activeSuppliers.find(s => s.id === recipientIds[0]);
    return first?.language && MESSAGE_TEMPLATES[first.language] ? first.language : 'de';
  });

  // Anhänge
  const mockAttachments = useMemo(() => (
    conversation?.attachments?.length
      ? conversation.attachments
      : [
          { name: 'IMG_4872.jpg', size: '1.4 MB', url: 'https://images.unsplash.com/photo-1542060748-10c28b62716f?w=160&h=120&fit=crop' },
          { name: 'IMG_4873.jpg', size: '1.8 MB', url: 'https://images.unsplash.com/photo-1586804019459-4b6749e43bb7?w=160&h=120&fit=crop' },
        ]
  ), [conversation]);
  const [attachPhotos, setAttachPhotos] = useState(true);
  const photoCount = attachPhotos ? mockAttachments.length : 0;

  // Body — vorformuliert, aber editierbar. Heuristik: nur auto-aktualisieren
  // solange der User noch nicht selber editiert hat (current body == voriger Default).
  const [body, setBody] = useState(() => computeBody(language, conversation, product, photoCount));

  const [addOpen, setAddOpen] = useState(false);
  const [productPickerOpen, setProductPickerOpen] = useState(false);

  if (!conversation) return null;

  const refreshBodyIfUntouched = (next) => {
    const prevDefault = computeBody(language, conversation, product, photoCount);
    if (body === prevDefault) {
      setBody(computeBody(
        next.language ?? language,
        conversation,
        next.product  ?? product,
        next.photoCount ?? photoCount,
      ));
    }
  };

  const handleLanguageChange = (l) => {
    refreshBodyIfUntouched({ language: l });
    setLanguage(l);
  };
  const handleProductChange = (id) => {
    const nextProduct = PRODUCT_CATALOG.find(p => p.id === id);
    refreshBodyIfUntouched({ product: nextProduct });
    setProductId(id);
    setProductPickerOpen(false);
  };
  const handleAttachToggle = (v) => {
    refreshBodyIfUntouched({ photoCount: v ? mockAttachments.length : 0 });
    setAttachPhotos(v);
  };

  const addRecipient = (id) => { setRecipientIds(prev => prev.includes(id) ? prev : [...prev, id]); setAddOpen(false); };
  const removeRecipient = (id) => { setRecipientIds(prev => prev.filter(x => x !== id)); };

  // Channel-Summary für den Footer: zählt pro Kanal
  const channelCounts = recipients.reduce((acc, r) => {
    acc[r.defaultChannel] = (acc[r.defaultChannel] || 0) + 1;
    return acc;
  }, {});
  const channelSummary = Object.entries(channelCounts)
    .map(([ch, n]) => n > 1 ? `${CHANNEL_LABEL[ch]} ${n}×` : CHANNEL_LABEL[ch])
    .join(' · ');

  const remainingSuppliers = activeSuppliers.filter(s => !recipientIds.includes(s.id));
  const canSend = recipients.length > 0 && body.trim().length > 0;

  const handleSend = () => {
    onSent?.({
      recipients: recipients.map(r => ({ ...r, channelDest: r.defaultChannel === 'mail' ? r.email : r.phone })),
      product,
      language,
      body,
      attachments: attachPhotos ? mockAttachments : [],
    });
    onClose?.();
  };

  return (
    <>
      <div onClick={onClose} className="sh-fade-in"
        style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', zIndex: 90 }} />
      <div role="dialog" aria-modal="true" className="sh-modal-rise"
        style={{
          position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          width: 'min(94vw, 480px)', maxHeight: '92vh', overflow: 'hidden',
          background: '#FFFFFF', borderRadius: 12,
          boxShadow: '0 20px 60px rgba(15,23,42,0.22)',
          zIndex: 91, display: 'flex', flexDirection: 'column',
          fontFamily: 'inherit',
        }}>
        {/* Header */}
        <div style={{
          height: 48, flexShrink: 0, padding: '0 14px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '1px solid rgba(226,232,240,0.7)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <span style={{
              width: 26, height: 26, borderRadius: 7,
              background: '#ECFEFF', color: '#0891B2',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Truck size={13} strokeWidth={1.9} />
            </span>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: '#0F172A' }}>
              An Lieferant weiterleiten
            </div>
          </div>
          <button onClick={onClose} aria-label="Schließen" style={{
            width: 26, height: 26, border: 'none', background: 'transparent',
            borderRadius: 6, cursor: 'pointer', color: '#64748B',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <X size={14} strokeWidth={1.8} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '14px 16px 12px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>

          {/* Recipients — Multi-Select-Chips */}
          <div>
            <Label>An ({recipients.length})</Label>
            <div style={{
              display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6,
              padding: 6, minHeight: 38,
              border: '1px solid #E2E8F0', borderRadius: 8, background: '#FFFFFF',
            }}>
              {recipients.map(r => (
                <RecipientChip key={r.id} supplier={r} onRemove={() => removeRecipient(r.id)} />
              ))}
              {remainingSuppliers.length > 0 && (
                <div style={{ position: 'relative' }}>
                  <button type="button" onClick={() => setAddOpen(o => !o)}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      height: 24, padding: '0 8px', borderRadius: 999,
                      border: '1px dashed #CBD5E1', background: 'transparent',
                      color: '#64748B', fontSize: 11.5, fontWeight: 500,
                      cursor: 'pointer', fontFamily: 'inherit',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = '#F8FAFC'; e.currentTarget.style.borderColor = '#94A3B8'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = '#CBD5E1'; }}>
                    <Plus size={11} strokeWidth={2.2} /> Hinzufügen
                  </button>
                  {addOpen && (
                    <>
                      <div onClick={() => setAddOpen(false)}
                        style={{ position: 'fixed', inset: 0, zIndex: 5 }} />
                      <div style={{
                        position: 'absolute', top: 'calc(100% + 4px)', left: 0, zIndex: 6,
                        minWidth: 240,
                        background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8,
                        boxShadow: '0 10px 24px rgba(15,23,42,0.12)',
                        padding: 4, maxHeight: 220, overflowY: 'auto',
                      }}>
                        {remainingSuppliers.map(s => (
                          <button key={s.id} type="button" onClick={() => addRecipient(s.id)}
                            style={{
                              width: '100%', padding: '7px 10px', borderRadius: 6,
                              border: 'none', background: 'transparent',
                              cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
                              display: 'flex', alignItems: 'center', gap: 9,
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = '#F8FAFC'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
                            <Avatar name={s.name} />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: 12, fontWeight: 500, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</div>
                              <div style={{ fontSize: 10.5, color: '#94A3B8', marginTop: 1 }}>
                                {CHANNEL_LABEL[s.defaultChannel]} · {s.defaultChannel === 'mail' ? s.email : s.phone}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Sprache + Produkt nebeneinander */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <Label>Sprache</Label>
              <SegmentedControl
                value={language} onChange={handleLanguageChange}
                options={LANGUAGES.map(l => ({ value: l.code, label: l.label }))}
              />
            </div>
            <div>
              <Label>Produkt</Label>
              <div style={{ position: 'relative' }}>
                <button type="button" onClick={() => setProductPickerOpen(p => !p)}
                  style={{
                    width: '100%', height: 30, padding: '0 8px 0 8px', borderRadius: 6,
                    border: '1px solid #E2E8F0', background: '#FFFFFF',
                    display: 'flex', alignItems: 'center', gap: 6,
                    cursor: 'pointer', fontFamily: 'inherit', fontSize: 12, color: '#0F172A',
                    textAlign: 'left',
                  }}>
                  <Package size={11} color="#64748B" strokeWidth={1.9} />
                  <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {product.name}
                  </span>
                  <ChevronDown size={11} color="#94A3B8" strokeWidth={1.8} />
                </button>
                {productPickerOpen && (
                  <>
                    <div onClick={() => setProductPickerOpen(false)}
                      style={{ position: 'fixed', inset: 0, zIndex: 5 }} />
                    <div style={{
                      position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0, zIndex: 6,
                      background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8,
                      boxShadow: '0 10px 24px rgba(15,23,42,0.12)',
                      padding: 4, maxHeight: 220, overflowY: 'auto',
                    }}>
                      {PRODUCT_CATALOG.map(p => (
                        <button key={p.id} type="button" onClick={() => handleProductChange(p.id)}
                          style={{
                            width: '100%', padding: '6px 8px', borderRadius: 5,
                            border: 'none', background: p.id === productId ? '#F1F5F9' : 'transparent',
                            cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
                            display: 'flex', alignItems: 'center', gap: 8,
                          }}
                          onMouseEnter={(e) => { if (p.id !== productId) e.currentTarget.style.background = '#F8FAFC'; }}
                          onMouseLeave={(e) => { if (p.id !== productId) e.currentTarget.style.background = 'transparent'; }}>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 11.5, fontWeight: 500, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {p.name}
                            </div>
                            <div style={{ fontSize: 10, color: '#94A3B8', marginTop: 1, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
                              {p.sku}
                            </div>
                          </div>
                          {p.id === productId && <Check size={11} color="#645CFF" strokeWidth={2.4} />}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Pre-formulierte Nachricht */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
              <Label inline>Nachricht</Label>
              <button type="button" onClick={() => setBody(computeBody(language, conversation, product, photoCount))}
                style={{
                  border: 'none', background: 'transparent', padding: 0,
                  fontSize: 11, color: '#645CFF', cursor: 'pointer', fontFamily: 'inherit',
                }}>
                Zurücksetzen
              </button>
            </div>
            <textarea value={body} onChange={(e) => setBody(e.target.value)}
              style={{
                width: '100%', minHeight: 132, fontSize: 12.5,
                border: '1px solid #E2E8F0', borderRadius: 8,
                padding: '9px 11px', color: '#0F172A', lineHeight: 1.5,
                outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
                resize: 'vertical',
              }} />
          </div>

          {/* Foto-Anhänge — kompakte Thumbnail-Reihe */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '8px 10px',
            border: '1px solid #E2E8F0', borderRadius: 8,
            background: attachPhotos ? '#FFFFFF' : '#F8FAFC',
          }}>
            <div style={{ display: 'flex', gap: 4, opacity: attachPhotos ? 1 : 0.45 }}>
              {mockAttachments.slice(0, 3).map((a, i) => (
                <span key={i} style={{
                  width: 28, height: 28, borderRadius: 5, flexShrink: 0,
                  background: `url(${a.url}) center/cover #F1F5F9`,
                  border: '1px solid rgba(15,23,42,0.06)',
                }} />
              ))}
            </div>
            <div style={{ flex: 1, minWidth: 0, fontSize: 11.5, color: '#475569' }}>
              {mockAttachments.length} {mockAttachments.length === 1 ? 'Foto' : 'Fotos'} aus dem Ticket
            </div>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5, color: '#475569', cursor: 'pointer' }}>
              <input type="checkbox" checked={attachPhotos} onChange={(e) => handleAttachToggle(e.target.checked)} />
              Mitsenden
            </label>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '10px 16px', flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderTop: '1px solid rgba(226,232,240,0.7)', background: '#FAFBFC',
          gap: 10,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#94A3B8', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {recipients.length === 0
              ? <span>Empfänger wählen</span>
              : <>
                  <ArrowRight size={11} strokeWidth={2} />
                  <span>{channelSummary} · {recipients.length} {recipients.length === 1 ? 'Empfänger' : 'Empfänger'}</span>
                </>
            }
          </div>
          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
            <button type="button" onClick={onClose}
              style={{
                height: 30, padding: '0 12px', borderRadius: 6,
                border: '1px solid #E2E8F0', background: '#FFFFFF',
                color: '#475569', fontSize: 12, fontWeight: 500, cursor: 'pointer',
                fontFamily: 'inherit',
              }}>
              Abbrechen
            </button>
            <button type="button" onClick={handleSend} disabled={!canSend}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                height: 30, padding: '0 14px', borderRadius: 6,
                border: 'none',
                background: canSend ? '#645CFF' : '#CBD5E1',
                color: '#FFFFFF', fontSize: 12, fontWeight: 500,
                cursor: canSend ? 'pointer' : 'not-allowed',
                fontFamily: 'inherit',
              }}>
              <Send size={12} strokeWidth={1.9} /> Senden
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ───── Helpers ─────────────────────────────────────────────────────────── */

function Label({ children, inline }) {
  return (
    <div style={{
      fontSize: 10, fontWeight: 600, color: '#64748B',
      textTransform: 'uppercase', letterSpacing: '.05em',
      marginBottom: inline ? 0 : 5,
    }}>
      {children}
    </div>
  );
}

function Avatar({ name }) {
  return (
    <span style={{
      width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
      background: '#F1F5F9', color: '#64748B',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 10.5, fontWeight: 600,
    }}>
      {name.charAt(0)}
    </span>
  );
}

function ChannelBrandIcon({ channel, size = 12 }) {
  const src = CHANNEL_LOGO[channel];
  if (src) {
    return (
      <img src={src} alt={channel}
        style={{ width: size, height: size, borderRadius: 2, objectFit: channel === 'mail' ? 'contain' : 'cover', background: '#FFFFFF' }} />
    );
  }
  return <Phone size={size - 1} strokeWidth={1.8} color="#3478F6" />;
}

function RecipientChip({ supplier, onRemove }) {
  const [hov, setHov] = useState(false);
  return (
    <span
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        height: 24, padding: '0 6px 0 8px',
        background: hov ? '#F1F5F9' : '#F8FAFC',
        border: '1px solid #E2E8F0', borderRadius: 999,
        fontSize: 11.5, fontWeight: 500, color: '#334155',
        transition: 'background 100ms',
      }}
      title={supplier.defaultChannel === 'mail' ? supplier.email : supplier.phone}>
      <ChannelBrandIcon channel={supplier.defaultChannel} size={11} />
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 140 }}>
        {supplier.name}
      </span>
      <button type="button" onClick={onRemove} aria-label={`${supplier.name} entfernen`}
        style={{
          width: 16, height: 16, border: 'none', background: 'transparent',
          borderRadius: '50%', cursor: 'pointer', color: '#94A3B8',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: 0,
        }}
        onMouseEnter={(e) => { e.currentTarget.style.color = '#475569'; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = '#94A3B8'; }}>
        <X size={10} strokeWidth={2.2} />
      </button>
    </span>
  );
}

function SegmentedControl({ value, onChange, options }) {
  return (
    <div style={{
      display: 'inline-flex', padding: 2, borderRadius: 6,
      background: '#F1F5F9', border: '1px solid rgba(226,232,240,0.8)',
      height: 30, boxSizing: 'border-box',
    }}>
      {options.map(opt => {
        const active = opt.value === value;
        return (
          <button key={opt.value} type="button" onClick={() => onChange(opt.value)}
            style={{
              flex: 1, height: '100%', padding: '0 12px', border: 'none', cursor: 'pointer',
              borderRadius: 4, fontFamily: 'inherit',
              fontSize: 11.5, fontWeight: active ? 600 : 500,
              color: active ? '#0F172A' : '#64748B',
              background: active ? '#FFFFFF' : 'transparent',
              boxShadow: active ? '0 1px 2px rgba(15,23,42,0.08)' : 'none',
              transition: 'all 120ms',
            }}>{opt.label}</button>
        );
      })}
    </div>
  );
}
