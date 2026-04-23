import React, { useState } from 'react';
import { X, RefreshCw, Ban, MapPin, Package, Percent, Gift, Repeat, Check, AlertTriangle, Send } from 'lucide-react';

// Shared Modal-Shell für alle Shopify-Actions
export function ActionModal({ title, subtitle, icon: Icon, accentColor = '#645CFF', children, onClose, footer, busy, error }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 1100,
        background: 'rgba(15,23,42,0.4)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(94vw, 480px)', maxHeight: '88vh', overflow: 'hidden',
          background: '#FFFFFF', borderRadius: 12,
          boxShadow: '0 16px 40px rgba(15,23,42,0.18)',
          display: 'flex', flexDirection: 'column',
        }}
      >
        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: 12,
          padding: '18px 20px 14px',
          borderBottom: '1px solid #F1F5F9',
        }}>
          {Icon && (
            <span style={{
              width: 34, height: 34, borderRadius: 8, flexShrink: 0,
              background: `${accentColor}12`, color: accentColor,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Icon size={16} strokeWidth={1.9} />
            </span>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14.5, fontWeight: 600, color: '#0F172A', lineHeight: 1.3 }}>{title}</div>
            {subtitle && <div style={{ fontSize: 12, color: '#64748B', marginTop: 3, lineHeight: 1.45 }}>{subtitle}</div>}
          </div>
          <button
            onClick={onClose}
            style={{
              width: 28, height: 28, borderRadius: 6, border: 'none', background: 'transparent', cursor: 'pointer',
              color: '#94A3B8', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#F1F5F9'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <X size={14} strokeWidth={1.8} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
          {error && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '8px 10px', borderRadius: 6, marginBottom: 12,
              background: '#FEF2F2', border: '1px solid #FECACA',
              color: '#B91C1C', fontSize: 12,
            }}>
              <AlertTriangle size={12} strokeWidth={2} />
              {error}
            </div>
          )}
          {children}
        </div>

        {footer && (
          <div style={{ borderTop: '1px solid #F1F5F9', padding: '12px 20px', background: '#FAFBFC', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export const inputStyle = {
  height: 34, padding: '0 12px',
  border: '1px solid #E5E7EB', borderRadius: 6,
  fontSize: 13, color: '#334155', outline: 'none',
  fontFamily: 'inherit', boxSizing: 'border-box',
  background: '#FFFFFF', width: '100%',
};

export function Label({ children }) {
  return <div style={{ fontSize: 11.5, fontWeight: 500, color: '#64748B', marginBottom: 5 }}>{children}</div>;
}

export function PrimaryBtn({ children, onClick, disabled, loading, danger }) {
  return (
    <button
      onClick={disabled || loading ? undefined : onClick}
      disabled={disabled || loading}
      style={{
        height: 34, padding: '0 14px', border: 'none', borderRadius: 6,
        background: disabled || loading ? '#CBD5E1' : (danger ? '#EF4444' : '#645CFF'),
        color: '#FFFFFF', fontSize: 12.5, fontWeight: 500,
        cursor: disabled || loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
        display: 'inline-flex', alignItems: 'center', gap: 6, justifyContent: 'center',
      }}>
      {children}
    </button>
  );
}

export function GhostBtn({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        height: 34, padding: '0 14px', border: '1px solid #E5E7EB', borderRadius: 6,
        background: '#FFFFFF', color: '#475569', fontSize: 12.5, fontWeight: 500,
        cursor: 'pointer', fontFamily: 'inherit',
      }}>{children}</button>
  );
}

// ─── 1. Refund Modal ─────────────────────────────────────────────────────────
export function RefundModal({ order, onClose, onSubmit }) {
  const [amount, setAmount] = useState(order?.total?.replace(/[^\d,.]/g, '').replace(',', '.') || '');
  const [reason, setReason] = useState('customer_request');
  const [notify, setNotify] = useState(true);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    await new Promise(r => setTimeout(r, 600));
    onSubmit?.({ orderId: order?.id, amount: Number(amount), reason, notify, note });
    setBusy(false);
  };

  return (
    <ActionModal
      title="Refund auslösen"
      subtitle={`Bestellung #${order?.id || '—'} — Rückerstattung an Original-Zahlungsmittel.`}
      icon={RefreshCw}
      accentColor="#645CFF"
      onClose={onClose}
      footer={<>
        <GhostBtn onClick={onClose}>Abbrechen</GhostBtn>
        <PrimaryBtn onClick={submit} loading={busy} disabled={!amount || Number(amount) <= 0}>
          {busy ? 'Sende…' : `${Number(amount || 0).toFixed(2)} € erstatten`}
        </PrimaryBtn>
      </>}
    >
      <Label>Betrag (€)</Label>
      <input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} style={inputStyle} autoFocus />

      <div style={{ height: 12 }} />
      <Label>Grund</Label>
      <select value={reason} onChange={(e) => setReason(e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
        <option value="customer_request">Kundenwunsch</option>
        <option value="defective">Defekt / Mangel</option>
        <option value="wrong_item">Falsche Ware</option>
        <option value="not_received">Nicht erhalten</option>
        <option value="damage_transit">Transportschaden</option>
        <option value="partial_refund">Teilerstattung (Kulanz)</option>
        <option value="other">Sonstiges</option>
      </select>

      <div style={{ height: 12 }} />
      <Label>Interne Notiz (optional)</Label>
      <textarea
        value={note} onChange={(e) => setNote(e.target.value)}
        rows={2}
        placeholder="Nur intern sichtbar…"
        style={{ ...inputStyle, height: 'auto', padding: '8px 12px', resize: 'vertical', lineHeight: 1.45 }}
      />

      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 14, fontSize: 13, color: '#334155', cursor: 'pointer' }}>
        <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
        Kunde per E-Mail benachrichtigen
      </label>
    </ActionModal>
  );
}

// ─── 2. Cancel Modal ─────────────────────────────────────────────────────────
export function CancelModal({ order, onClose, onSubmit }) {
  const [reason, setReason] = useState('customer_request');
  const [refund, setRefund] = useState(true);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    await new Promise(r => setTimeout(r, 500));
    onSubmit?.({ orderId: order?.id, reason, refund, note });
    setBusy(false);
  };

  return (
    <ActionModal
      title="Bestellung stornieren"
      subtitle={`Bestellung #${order?.id} wird storniert. Lagerbestand wird freigegeben.`}
      icon={Ban}
      accentColor="#EF4444"
      onClose={onClose}
      footer={<>
        <GhostBtn onClick={onClose}>Abbrechen</GhostBtn>
        <PrimaryBtn onClick={submit} loading={busy} danger>{busy ? 'Storniere…' : 'Stornieren'}</PrimaryBtn>
      </>}
    >
      <Label>Stornierungs-Grund</Label>
      <select value={reason} onChange={(e) => setReason(e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
        <option value="customer_request">Kundenwunsch</option>
        <option value="inventory">Nicht auf Lager</option>
        <option value="fraud">Betrugsverdacht</option>
        <option value="duplicate">Doppelbestellung</option>
        <option value="declined">Zahlung abgelehnt</option>
        <option value="other">Sonstiges</option>
      </select>

      <div style={{ height: 12 }} />
      <Label>Interne Notiz</Label>
      <textarea
        value={note} onChange={(e) => setNote(e.target.value)}
        rows={2}
        style={{ ...inputStyle, height: 'auto', padding: '8px 12px', resize: 'vertical', lineHeight: 1.45 }}
      />

      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 14, fontSize: 13, color: '#334155', cursor: 'pointer' }}>
        <input type="checkbox" checked={refund} onChange={(e) => setRefund(e.target.checked)} />
        Zahlung automatisch erstatten
      </label>
    </ActionModal>
  );
}

// ─── 3. Adresse editieren ─────────────────────────────────────────────────────
export function AddressEditModal({ order, onClose, onSubmit }) {
  const parseAddress = (addr) => {
    if (!addr) return { name: '', street: '', zip: '', city: '', country: 'DE' };
    const lines = addr.split('\n').map(l => l.trim()).filter(Boolean);
    const name = lines[0] || '';
    const street = lines[1] || '';
    const cityMatch = (lines[2] || '').match(/(\d{4,5})\s+(.+)/);
    return {
      name, street,
      zip: cityMatch?.[1] || '', city: cityMatch?.[2] || lines[2] || '',
      country: 'DE',
    };
  };
  const [addr, setAddr] = useState(parseAddress(order?.address));
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    await new Promise(r => setTimeout(r, 500));
    onSubmit?.({ orderId: order?.id, address: addr });
    setBusy(false);
  };

  const set = (k, v) => setAddr(prev => ({ ...prev, [k]: v }));

  return (
    <ActionModal
      title="Lieferadresse ändern"
      subtitle={`Bestellung #${order?.id} — nur möglich wenn noch nicht versendet.`}
      icon={MapPin}
      accentColor="#0EA5E9"
      onClose={onClose}
      footer={<>
        <GhostBtn onClick={onClose}>Abbrechen</GhostBtn>
        <PrimaryBtn onClick={submit} loading={busy} disabled={!addr.name || !addr.street || !addr.city}>
          {busy ? 'Speichere…' : 'Adresse speichern'}
        </PrimaryBtn>
      </>}
    >
      <Label>Name</Label>
      <input value={addr.name} onChange={(e) => set('name', e.target.value)} style={inputStyle} autoFocus />

      <div style={{ height: 10 }} />
      <Label>Straße + Hausnr.</Label>
      <input value={addr.street} onChange={(e) => set('street', e.target.value)} style={inputStyle} />

      <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
        <div style={{ width: 90 }}>
          <Label>PLZ</Label>
          <input value={addr.zip} onChange={(e) => set('zip', e.target.value)} style={inputStyle} />
        </div>
        <div style={{ flex: 1 }}>
          <Label>Stadt</Label>
          <input value={addr.city} onChange={(e) => set('city', e.target.value)} style={inputStyle} />
        </div>
      </div>

      <div style={{ height: 10 }} />
      <Label>Land</Label>
      <select value={addr.country} onChange={(e) => set('country', e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
        <option value="DE">Deutschland</option>
        <option value="AT">Österreich</option>
        <option value="CH">Schweiz</option>
        <option value="NL">Niederlande</option>
        <option value="BE">Belgien</option>
      </select>
    </ActionModal>
  );
}

// ─── 4. Retouren-Label senden ────────────────────────────────────────────────
export function ReturnLabelModal({ order, onClose, onSubmit }) {
  const [carrier, setCarrier] = useState(order?.carrier || 'DHL');
  const [reason, setReason] = useState('not_suitable');
  const [keepItem, setKeepItem] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    await new Promise(r => setTimeout(r, 600));
    onSubmit?.({ orderId: order?.id, carrier, reason, keepItem });
    setBusy(false);
  };

  return (
    <ActionModal
      title="Retouren-Label senden"
      subtitle={`Label wird generiert und per Mail an den Kunden geschickt.`}
      icon={Package}
      accentColor="#8B5CF6"
      onClose={onClose}
      footer={<>
        <GhostBtn onClick={onClose}>Abbrechen</GhostBtn>
        <PrimaryBtn onClick={submit} loading={busy}>{busy ? 'Sende Label…' : 'Label senden'}</PrimaryBtn>
      </>}
    >
      <Label>Carrier</Label>
      <select value={carrier} onChange={(e) => setCarrier(e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
        <option value="DHL">DHL</option>
        <option value="DPD">DPD</option>
        <option value="Hermes">Hermes</option>
        <option value="GLS">GLS</option>
        <option value="UPS">UPS</option>
      </select>

      <div style={{ height: 10 }} />
      <Label>Retouren-Grund</Label>
      <select value={reason} onChange={(e) => setReason(e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
        <option value="not_suitable">Gefällt nicht / passt nicht</option>
        <option value="defective">Defekt</option>
        <option value="wrong_item">Falsche Ware</option>
        <option value="wrong_size">Falsche Größe</option>
        <option value="quality_issue">Qualität</option>
        <option value="ordered_by_mistake">Versehentlich bestellt</option>
      </select>

      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 14, fontSize: 13, color: '#334155', cursor: 'pointer' }}>
        <input type="checkbox" checked={keepItem} onChange={(e) => setKeepItem(e.target.checked)} />
        {'Kunde darf Ware behalten („keep it or toss it")'}
      </label>
      {keepItem && (
        <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 4, marginLeft: 26 }}>
          Kein Label nötig — Refund läuft direkt, Ware bleibt beim Kunden.
        </div>
      )}
    </ActionModal>
  );
}

// ─── 5. Ersatzlieferung (Replacement Draft Order) ────────────────────────────
export function ReplacementModal({ order, onClose, onSubmit }) {
  const [items, setItems] = useState(order?.products?.map(p => ({ ...p, include: false })) || []);
  const [reason, setReason] = useState('defective');
  const [shippingFree, setShippingFree] = useState(true);
  const [busy, setBusy] = useState(false);

  const toggleItem = (idx) => setItems(prev => prev.map((it, i) => i === idx ? { ...it, include: !it.include } : it));
  const selected = items.filter(i => i.include);

  const submit = async () => {
    setBusy(true);
    await new Promise(r => setTimeout(r, 700));
    onSubmit?.({
      originalOrderId: order?.id, items: selected, reason, shippingFree,
    });
    setBusy(false);
  };

  return (
    <ActionModal
      title="Ersatzlieferung erstellen"
      subtitle="Neue Shopify Draft Order mit 100 % Rabatt — Original-Bestellung bleibt unverändert."
      icon={Repeat}
      accentColor="#10B981"
      onClose={onClose}
      footer={<>
        <GhostBtn onClick={onClose}>Abbrechen</GhostBtn>
        <PrimaryBtn onClick={submit} loading={busy} disabled={selected.length === 0}>
          {busy ? 'Erstelle Draft…' : `${selected.length} Artikel als Ersatz senden`}
        </PrimaryBtn>
      </>}
    >
      <Label>Welche Artikel neu versenden?</Label>
      <div style={{ border: '1px solid #E5E7EB', borderRadius: 8, overflow: 'hidden' }}>
        {items.length === 0 && (
          <div style={{ padding: 14, textAlign: 'center', color: '#94A3B8', fontSize: 12 }}>
            Keine Produkte in dieser Bestellung gefunden.
          </div>
        )}
        {items.map((it, i) => (
          <label key={i} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 12px',
            borderBottom: i < items.length - 1 ? '1px solid #F1F5F9' : 'none',
            background: it.include ? '#F8F7FC' : '#FFFFFF',
            cursor: 'pointer',
          }}>
            <input type="checkbox" checked={it.include} onChange={() => toggleItem(i)} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 500, color: '#0F172A' }}>{it.name}</div>
              <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 1 }}>{it.variant} · {it.qty}×</div>
            </div>
            <span style={{ fontSize: 11, color: '#94A3B8', fontVariantNumeric: 'tabular-nums' }}>{it.price} €</span>
          </label>
        ))}
      </div>

      <div style={{ height: 12 }} />
      <Label>Grund</Label>
      <select value={reason} onChange={(e) => setReason(e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
        <option value="defective">Defekt</option>
        <option value="wrong_item">Falsche Ware</option>
        <option value="missing_item">Teil fehlt</option>
        <option value="damage_transit">Transportschaden</option>
        <option value="lost_in_transit">Verloren gegangen</option>
        <option value="goodwill">Kulanz</option>
      </select>

      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 12, fontSize: 13, color: '#334155', cursor: 'pointer' }}>
        <input type="checkbox" checked={shippingFree} onChange={(e) => setShippingFree(e.target.checked)} />
        Versandkosten auf 0 € (Standard für Ersatz)
      </label>

      <div style={{
        marginTop: 14, padding: '10px 12px',
        background: '#FAFBFC', border: '1px solid #F1F5F9', borderRadius: 6,
        fontSize: 11.5, color: '#64748B', lineHeight: 1.5,
      }}>
        <strong style={{ color: '#334155' }}>Was passiert:</strong> Neue Draft Order mit Tag
        {' '}<code style={{ background: '#F1F5F9', padding: '1px 5px', borderRadius: 3 }}>replacement</code>
        {' '}+ 100 % Rabatt wird angelegt, als bezahlt markiert und ans Lager weitergegeben. Kunde bekommt die normale Versand-Mail.
      </div>
    </ActionModal>
  );
}

// ─── 6. Rabattcode erstellen ─────────────────────────────────────────────────
export function DiscountCodeModal({ conversation, onClose, onSubmit }) {
  const [percent, setPercent] = useState(10);
  const [validDays, setValidDays] = useState(14);
  const [minAmount, setMinAmount] = useState(0);
  const [code, setCode] = useState(`WILLKOMMEN-${(conversation?.customerName || 'KUNDE').split(' ')[0]?.toUpperCase().slice(0, 8) || 'X'}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    await new Promise(r => setTimeout(r, 500));
    onSubmit?.({ code, percent, validDays, minAmount });
    setBusy(false);
  };

  return (
    <ActionModal
      title="Rabattcode erstellen"
      subtitle="Einmaliger Code, personalisiert und beim Senden in die Antwort eingefügt."
      icon={Percent}
      accentColor="#F59E0B"
      onClose={onClose}
      footer={<>
        <GhostBtn onClick={onClose}>Abbrechen</GhostBtn>
        <PrimaryBtn onClick={submit} loading={busy}>{busy ? 'Erstelle…' : 'Code generieren'}</PrimaryBtn>
      </>}
    >
      <Label>Code</Label>
      <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} style={{ ...inputStyle, fontFamily: 'monospace', letterSpacing: '0.06em' }} />

      <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
        <div style={{ flex: 1 }}>
          <Label>Rabatt (%)</Label>
          <input type="number" min="1" max="100" value={percent} onChange={(e) => setPercent(Number(e.target.value))} style={inputStyle} />
        </div>
        <div style={{ flex: 1 }}>
          <Label>Gültig (Tage)</Label>
          <input type="number" min="1" max="365" value={validDays} onChange={(e) => setValidDays(Number(e.target.value))} style={inputStyle} />
        </div>
      </div>

      <div style={{ height: 10 }} />
      <Label>Mindest-Bestellwert (€)</Label>
      <input type="number" min="0" value={minAmount} onChange={(e) => setMinAmount(Number(e.target.value))} style={inputStyle} />
      <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>0 = kein Minimum</div>
    </ActionModal>
  );
}

// ─── 7. Gutschein erstellen ──────────────────────────────────────────────────
export function GiftCardModal({ conversation, onClose, onSubmit }) {
  const [amount, setAmount] = useState(20);
  const [validMonths, setValidMonths] = useState(12);
  const [reason, setReason] = useState('goodwill');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    await new Promise(r => setTimeout(r, 500));
    onSubmit?.({ amount, validMonths, reason });
    setBusy(false);
  };

  return (
    <ActionModal
      title="Gutschein erstellen"
      subtitle="Kulanz-Gutschein, wird an die Kunden-E-Mail geschickt."
      icon={Gift}
      accentColor="#EC4899"
      onClose={onClose}
      footer={<>
        <GhostBtn onClick={onClose}>Abbrechen</GhostBtn>
        <PrimaryBtn onClick={submit} loading={busy}>{busy ? 'Erstelle…' : `${amount} € Gutschein ausstellen`}</PrimaryBtn>
      </>}
    >
      <Label>Betrag (€)</Label>
      <input type="number" min="1" value={amount} onChange={(e) => setAmount(Number(e.target.value))} style={inputStyle} autoFocus />

      <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
        <div style={{ flex: 1 }}>
          <Label>Gültig (Monate)</Label>
          <input type="number" min="1" max="60" value={validMonths} onChange={(e) => setValidMonths(Number(e.target.value))} style={inputStyle} />
        </div>
        <div style={{ flex: 2 }}>
          <Label>Grund</Label>
          <select value={reason} onChange={(e) => setReason(e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
            <option value="goodwill">Kulanz</option>
            <option value="complaint">Beschwerde</option>
            <option value="loyalty">Loyalität</option>
            <option value="late_shipment">Lieferverzug</option>
            <option value="damaged_goods">Beschädigung</option>
          </select>
        </div>
      </div>
    </ActionModal>
  );
}
