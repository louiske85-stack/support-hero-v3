import React, { useState, useMemo } from 'react';
import {
  X, Send, Paperclip, Check, MessageCircle, Mail, Phone,
  ChevronDown, Plus, ArrowRight,
} from 'lucide-react';

/* Demo Supplier-Kontakte — später aus DB */
const SUPPLIER_CONTACTS = [
  { id: 's-1', name: 'EU-Warehouse · Mike', channels: ['whatsapp', 'mail'], defaultChannel: 'whatsapp', phone: '+49 151 23 45 67', email: 'mike@eu-warehouse.com', language: 'de' },
  { id: 's-2', name: 'Shanghai-A · Wei',    channels: ['whatsapp', 'mail'], defaultChannel: 'whatsapp', phone: '+86 138 1234 5678', email: 'wei@shanghai-a.cn', language: 'en' },
  { id: 's-3', name: 'DACH-DHL · Anna',     channels: ['mail'],              defaultChannel: 'mail',      phone: null, email: 'anna@dach-dhl.de', language: 'de' },
  { id: 's-4', name: 'Warsaw-Direct · Mateusz', channels: ['whatsapp'],     defaultChannel: 'whatsapp', phone: '+48 601 23 45 67', email: null, language: 'en' },
];

function buildDefaultSubject(conv) {
  if (!conv) return '';
  const orderRef = conv.orderNumber || conv.ticketNr ? `#${conv.ticketNr || conv.orderNumber}` : '';
  return `Weiterleitung${orderRef ? ' ' + orderRef : ''}: ${conv.subject || conv.customerName || 'Anfrage'}`;
}

function buildDefaultBody(conv) {
  if (!conv) return '';
  const customer = conv.customerName || 'Ein Kunde';
  const subject = conv.subject || '';
  const preview = conv.preview || '';
  const orderLine = conv.ticketNr ? `Order: #${conv.ticketNr}\n` : '';
  return `Hallo,

wir haben eine Kundenanfrage erhalten und möchten das kurz mit euch klären.

${orderLine}Kunde: ${customer}
Thema: ${subject}

Nachricht vom Kunden:
"${preview}"

Könnt ihr kurz bestätigen, wie wir damit weiter verfahren? Anhänge (falls vorhanden) findet ihr unten.

Danke!`;
}

export default function ForwardToSupplierModal({ conversation, onClose, onSent }) {
  const [supplierId, setSupplierId] = useState(SUPPLIER_CONTACTS[0].id);
  const supplier = SUPPLIER_CONTACTS.find(s => s.id === supplierId);
  const [channel, setChannel] = useState(supplier.defaultChannel);
  const [subject, setSubject] = useState(buildDefaultSubject(conversation));
  const [body, setBody] = useState(buildDefaultBody(conversation));
  const [returnToThread, setReturnToThread] = useState(true);
  const [attachPhotos, setAttachPhotos] = useState(true);
  const [pickerOpen, setPickerOpen] = useState(false);

  const mockAttachments = useMemo(() => (
    conversation?.attachments?.length
      ? conversation.attachments
      : [
          { name: 'IMG_4872.jpg',  size: '1.4 MB', url: 'https://images.unsplash.com/photo-1542060748-10c28b62716f?w=200&h=150&fit=crop' },
          { name: 'IMG_4873.jpg',  size: '1.8 MB', url: 'https://images.unsplash.com/photo-1586804019459-4b6749e43bb7?w=200&h=150&fit=crop' },
        ]
  ), [conversation]);

  if (!conversation) return null;

  const handleSend = () => {
    onSent?.({
      supplier, channel, subject, body, returnToThread,
      attachments: attachPhotos ? mockAttachments : [],
    });
    onClose?.();
  };

  const isMail = channel === 'mail';

  return (
    <>
      <div onClick={onClose} className="sh-fade-in"
        style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', zIndex: 90 }} />
      <div role="dialog" aria-modal="true" className="sh-modal-rise"
        style={{
          position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          width: 'min(94vw, 640px)', maxHeight: '90vh', overflow: 'hidden',
          background: '#FFFFFF', borderRadius: 12,
          boxShadow: '0 20px 60px rgba(15,23,42,0.22)',
          zIndex: 91, display: 'flex', flexDirection: 'column',
          fontFamily: 'inherit',
        }}>
        {/* Header */}
        <div style={{
          height: 52, flexShrink: 0, padding: '0 18px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '1px solid rgba(226,232,240,0.7)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              width: 28, height: 28, borderRadius: 8,
              background: '#F3F2FF', color: '#645CFF',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <ArrowRight size={14} strokeWidth={1.8} />
            </span>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>An Lieferant weiterleiten</div>
              <div style={{ fontSize: 11.5, color: '#94A3B8' }}>
                {conversation.customerName} · {conversation.subject || 'Anfrage'}
              </div>
            </div>
          </div>
          <button onClick={onClose} style={{
            width: 28, height: 28, border: 'none', background: 'transparent',
            borderRadius: 6, cursor: 'pointer', color: '#64748B',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <X size={15} strokeWidth={1.8} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '18px 20px 14px', overflowY: 'auto', flex: 1 }}>
          {/* Row 1: Supplier-Picker + Channel */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 170px', gap: 10, marginBottom: 12 }}>
            <div>
              <Label>An</Label>
              <div style={{ position: 'relative' }}>
                <button type="button" onClick={() => setPickerOpen(p => !p)}
                  style={{
                    width: '100%', height: 36, padding: '0 12px', borderRadius: 8,
                    border: '1px solid #E2E8F0', background: '#FFFFFF',
                    display: 'flex', alignItems: 'center', gap: 8,
                    cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, color: '#0F172A',
                    textAlign: 'left',
                  }}>
                  <Avatar name={supplier.name} />
                  <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {supplier.name}
                  </span>
                  <ChevronDown size={13} color="#94A3B8" strokeWidth={1.8} />
                </button>
                {pickerOpen && (
                  <>
                    <div onClick={() => setPickerOpen(false)}
                      style={{ position: 'fixed', inset: 0, zIndex: 5 }} />
                    <div style={{
                      position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0, zIndex: 6,
                      background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8,
                      boxShadow: '0 10px 24px rgba(15,23,42,0.12)',
                      padding: 4, maxHeight: 260, overflowY: 'auto',
                    }}>
                      {SUPPLIER_CONTACTS.map(s => (
                        <button key={s.id} type="button"
                          onClick={() => { setSupplierId(s.id); setChannel(s.defaultChannel); setPickerOpen(false); }}
                          style={{
                            width: '100%', padding: '8px 10px', borderRadius: 6,
                            border: 'none', background: s.id === supplierId ? '#F1F5F9' : 'transparent',
                            cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
                            display: 'flex', alignItems: 'center', gap: 10,
                          }}
                          onMouseEnter={e => { if (s.id !== supplierId) e.currentTarget.style.background = '#F8FAFC'; }}
                          onMouseLeave={e => { if (s.id !== supplierId) e.currentTarget.style.background = 'transparent'; }}>
                          <Avatar name={s.name} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 12.5, fontWeight: 500, color: '#0F172A' }}>{s.name}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 3 }}>
                              {s.channels.map(ch => (
                                <span key={ch} title={ch}>
                                  <ChannelBrandIcon channel={ch} size={12} />
                                </span>
                              ))}
                            </div>
                          </div>
                          {s.id === supplierId && <Check size={13} color="#645CFF" strokeWidth={2} />}
                        </button>
                      ))}
                      <div style={{ borderTop: '1px solid rgba(226,232,240,0.6)', marginTop: 4, paddingTop: 4 }}>
                        <button type="button"
                          style={{
                            width: '100%', padding: '8px 10px', borderRadius: 6,
                            border: 'none', background: 'transparent', cursor: 'pointer',
                            fontFamily: 'inherit', textAlign: 'left',
                            display: 'flex', alignItems: 'center', gap: 8,
                            fontSize: 12.5, color: '#645CFF', fontWeight: 500,
                          }}>
                          <Plus size={12} strokeWidth={2} /> Neuen Kontakt anlegen
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
            <div>
              <Label>Kanal</Label>
              <div style={{ display: 'flex', gap: 4, height: 36 }}>
                {supplier.channels.includes('whatsapp') && (
                  <ChannelBtn channel="whatsapp" active={channel === 'whatsapp'} onClick={() => setChannel('whatsapp')} label="WhatsApp" />
                )}
                {supplier.channels.includes('mail') && (
                  <ChannelBtn channel="mail" active={channel === 'mail'} onClick={() => setChannel('mail')} label="Gmail" />
                )}
                {supplier.channels.includes('sms') && (
                  <ChannelBtn channel="sms" active={channel === 'sms'} onClick={() => setChannel('sms')} label="SMS" />
                )}
              </div>
            </div>
          </div>

          {/* Subject (nur bei Mail) */}
          {isMail && (
            <div style={{ marginBottom: 12 }}>
              <Label>Betreff</Label>
              <input value={subject} onChange={e => setSubject(e.target.value)}
                style={{
                  width: '100%', height: 36, fontSize: 13,
                  border: '1px solid #E2E8F0', borderRadius: 8,
                  padding: '0 12px', color: '#0F172A',
                  outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
                }} />
            </div>
          )}

          {/* Body */}
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <Label inline>Nachricht</Label>
              <button type="button" onClick={() => setBody(buildDefaultBody(conversation))}
                style={{
                  border: 'none', background: 'transparent', padding: 0,
                  fontSize: 11.5, color: '#645CFF', cursor: 'pointer', fontFamily: 'inherit',
                }}>
                Aus Conversation zusammenfassen
              </button>
            </div>
            <textarea value={body} onChange={e => setBody(e.target.value)}
              style={{
                width: '100%', minHeight: 180, fontSize: 13,
                border: '1px solid #E2E8F0', borderRadius: 8,
                padding: '10px 12px', color: '#0F172A', lineHeight: 1.55,
                outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
                resize: 'vertical',
              }} />
          </div>

          {/* Attachments */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <Label inline>Anhänge ({mockAttachments.length})</Label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#475569', cursor: 'pointer' }}>
                <input type="checkbox" checked={attachPhotos} onChange={e => setAttachPhotos(e.target.checked)} />
                Mitsenden
              </label>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {mockAttachments.map((a, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px',
                  border: '1px solid #E2E8F0', borderRadius: 8, background: attachPhotos ? '#FFFFFF' : '#F8FAFC',
                  opacity: attachPhotos ? 1 : 0.5,
                }}>
                  <span style={{
                    width: 28, height: 28, borderRadius: 5, flexShrink: 0,
                    background: `url(${a.url}) center/cover #F1F5F9`,
                  }} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 11.5, fontWeight: 500, color: '#334155', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {a.name}
                    </div>
                    <div style={{ fontSize: 10.5, color: '#94A3B8' }}>{a.size}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Return toggle */}
          <label style={{
            display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 12px',
            background: '#F8F7FF', border: '1px solid rgba(100,92,255,0.18)', borderRadius: 8,
            cursor: 'pointer',
          }}>
            <input type="checkbox" checked={returnToThread}
              onChange={e => setReturnToThread(e.target.checked)}
              style={{ marginTop: 3 }} />
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 500, color: '#0F172A', marginBottom: 2 }}>
                Antwort in diesem Thread zurückleiten
              </div>
              <div style={{ fontSize: 11.5, color: '#64748B', lineHeight: 1.5 }}>
                Wenn {supplier.name.split('·')[0].trim()} antwortet, landet die Antwort hier als neue Nachricht. Der Kunde sieht davon nichts.
              </div>
            </div>
          </label>
        </div>

        {/* Footer */}
        <div style={{
          padding: '12px 18px', flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderTop: '1px solid rgba(226,232,240,0.7)', background: '#FAFBFC',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5, color: '#94A3B8' }}>
            <ChannelBrandIcon channel={channel} size={14} />
            <span>
              {channel === 'whatsapp' && <>via WhatsApp an {supplier.phone}</>}
              {channel === 'mail'     && <>via Gmail an {supplier.email}</>}
              {channel === 'sms'      && <>via SMS an {supplier.phone}</>}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" onClick={onClose}
              style={{
                height: 34, padding: '0 14px', borderRadius: 6,
                border: '1px solid #E2E8F0', background: '#FFFFFF',
                color: '#475569', fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
                fontFamily: 'inherit',
              }}>
              Abbrechen
            </button>
            <button type="button" onClick={handleSend}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                height: 34, padding: '0 16px', borderRadius: 6,
                border: 'none', background: '#645CFF',
                color: '#FFFFFF', fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
                fontFamily: 'inherit',
              }}>
              <Send size={13} strokeWidth={1.8} /> Jetzt senden
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function Label({ children, inline }) {
  return (
    <div style={{ fontSize: 10.5, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: inline ? 0 : 6 }}>
      {children}
    </div>
  );
}

function Avatar({ name }) {
  return (
    <span style={{
      width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
      background: '#F1F5F9', color: '#64748B',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 11, fontWeight: 600,
    }}>
      {name.charAt(0)}
    </span>
  );
}

const CHANNEL_LOGO = {
  whatsapp: '/logos/channels/whatsapp.webp',
  mail:     '/logos/channels/gmail.webp',
};

function ChannelBrandIcon({ channel, size = 14 }) {
  const src = CHANNEL_LOGO[channel];
  if (src) {
    return (
      <img src={src} alt={channel}
        style={{ width: size, height: size, borderRadius: 3, objectFit: channel === 'mail' ? 'contain' : 'cover', background: '#FFFFFF' }} />
    );
  }
  // SMS fallback — lucide
  return <Phone size={size - 1} strokeWidth={1.8} color="#3478F6" />;
}

function ChannelBtn({ channel, label, active, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button type="button" onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        height: '100%', padding: '0 10px', borderRadius: 8,
        border: `1px solid ${active ? '#645CFF' : '#E2E8F0'}`,
        background: active ? '#F3F2FF' : (hov ? '#F8FAFC' : '#FFFFFF'),
        color: active ? '#645CFF' : '#475569',
        fontSize: 12, fontWeight: active ? 600 : 500, cursor: 'pointer',
        fontFamily: 'inherit',
        transition: 'background 100ms, border-color 100ms, color 100ms',
      }}>
      <ChannelBrandIcon channel={channel} size={14} />
      {label}
    </button>
  );
}
