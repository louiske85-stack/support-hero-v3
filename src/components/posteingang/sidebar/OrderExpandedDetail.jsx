import React, { useState } from 'react';
import { Package, Copy, Check, Pencil, RotateCcw, X, ExternalLink, MapPin, Truck } from 'lucide-react';
import { toast } from 'sonner';

function LifecycleTimeline({ steps }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, padding: '2px 0' }}>
      {steps.map((s, i) => {
        const active = s.done;
        const isLast = i === steps.length - 1;
        const nextDone = steps[i + 1]?.done;
        return (
          <React.Fragment key={i}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flexShrink: 0, minWidth: 60 }}>
              <div style={{
                width: 16, height: 16, borderRadius: '50%',
                background: active ? '#6366F1' : '#FFFFFF',
                border: `2px solid ${active ? '#6366F1' : '#CBD5E1'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {active && <Check size={8} color="#FFFFFF" strokeWidth={3} />}
              </div>
              <span style={{
                fontSize: 9.5, fontWeight: 500,
                color: active ? '#1E293B' : '#94A3B8',
                whiteSpace: 'nowrap',
              }}>
                {s.label}
              </span>
              {s.date && (
                <span style={{ fontSize: 9, color: '#94A3B8' }}>{s.date}</span>
              )}
            </div>
            {!isLast && (
              <div style={{
                flex: 1, height: 2,
                background: active && nextDone ? '#6366F1' : '#E2E8F0',
                marginTop: -18,
                borderRadius: 2,
              }} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

function ProductRow({ name, variant, qty, price }) {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <div style={{
        width: 32, height: 32, borderRadius: 6, background: '#F1F5F9',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <Package size={13} color="#94A3B8" strokeWidth={1.5} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#1E293B', lineHeight: 1.2 }}>{name}</div>
        <div style={{ fontSize: 11, color: '#94A3B8', lineHeight: 1.2, marginTop: 1 }}>{variant}</div>
      </div>
      <span style={{ fontSize: 12, color: '#334155', flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>{qty}× {price}</span>
    </div>
  );
}

function SumRow({ label, value, bold }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '1.5px 0' }}>
      <span style={{ fontSize: 11, color: bold ? '#64748B' : '#94A3B8' }}>{label}</span>
      <span style={{
        fontSize: bold ? 12 : 11, fontWeight: bold ? 600 : 400,
        color: bold ? '#1E293B' : '#334155',
        fontVariantNumeric: 'tabular-nums',
      }}>{value}</span>
    </div>
  );
}

function ActionPill({ label, icon, onClick, destructive }) {
  const [hov, setHov] = useState(false);
  const hoverColor = destructive ? '#EF4444' : '#6366F1';
  const hoverBg = destructive ? '#FEF2F2' : '#F8FAFC';
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 4,
        padding: '5px 12px', borderRadius: 9999,
        border: `1px solid ${hov ? (destructive ? '#FECACA' : '#CBD5E1') : '#E2E8F0'}`,
        background: hov ? hoverBg : '#FFFFFF',
        fontSize: 11, fontWeight: 500,
        color: hov ? hoverColor : '#64748B',
        cursor: 'pointer',
        transition: 'background 120ms, border-color 120ms, color 120ms',
        lineHeight: 1,
        fontFamily: 'inherit',
      }}
    >
      <span style={{ display: 'flex', color: hov ? hoverColor : '#94A3B8' }}>{icon}</span>
      {label}
    </button>
  );
}

// Confirm-Dialog inline (ohne native confirm()).
function ConfirmDialog({ title, description, confirmLabel, destructive, onCancel, onConfirm }) {
  React.useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);
  return (
    <>
      <div onClick={onCancel} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.35)', zIndex: 80 }} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={{
          position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
          width: 'min(420px, 92vw)', background: '#FFFFFF',
          border: '1px solid #E2E8F0', borderRadius: 12,
          boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
          zIndex: 81, padding: 18,
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.005em' }}>{title}</div>
        <div style={{ fontSize: 12.5, color: '#64748B', lineHeight: 1.55, marginTop: 6 }}>{description}</div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 18 }}>
          <button
            onClick={onCancel}
            style={{
              height: 32, padding: '0 12px', fontSize: 13, fontWeight: 500,
              color: '#334155', background: '#FFFFFF', border: '1px solid #E2E8F0',
              borderRadius: 7, cursor: 'pointer', fontFamily: 'inherit',
              transition: 'background 120ms',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = '#F8FAFC')}
            onMouseLeave={e => (e.currentTarget.style.background = '#FFFFFF')}
          >
            Abbrechen
          </button>
          <button
            onClick={onConfirm}
            style={{
              height: 32, padding: '0 14px', fontSize: 13, fontWeight: 600,
              color: '#FFFFFF',
              background: destructive ? '#DC2626' : '#6366F1',
              border: 'none', borderRadius: 7, cursor: 'pointer', fontFamily: 'inherit',
              transition: 'background 120ms',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = destructive ? '#B91C1C' : '#4F46E5')}
            onMouseLeave={e => (e.currentTarget.style.background = destructive ? '#DC2626' : '#6366F1')}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </>
  );
}

export default function OrderExpandedDetail({ order, onRefund, onCancel }) {
  const [copiedTrack, setCopiedTrack] = useState(false);
  const [confirm, setConfirm] = useState(null); // 'refund' | 'cancel' | null

  const copyTracking = () => {
    if (!order.tracking) return;
    navigator.clipboard.writeText(order.tracking);
    setCopiedTrack(true);
    setTimeout(() => setCopiedTrack(false), 1500);
  };

  const shortAddress = order.address
    ? order.address.split('\n').slice(1).join(', ')
    : '';

  const divider = <div style={{ height: 1, background: '#F1F5F9' }} />;

  return (
    <>
      {divider}

      {/* Artikel */}
      <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        {order.products.map((p, i) => <ProductRow key={i} {...p} />)}
      </div>

      {divider}

      {/* Zusammenfassung */}
      <div style={{ padding: '8px 12px' }}>
        <SumRow label="Zwischensumme" value={order.subtotal} />
        {order.discount && <SumRow label="Rabatt" value={order.discount} />}
        <SumRow label="Gesamt" value={order.total} bold />
      </div>

      {divider}

      {/* Lifecycle-Timeline — zeigt nur Dates die wirklich existieren (Fix K12). */}
      <div style={{ padding: '10px 12px 6px' }}>
        <div style={{ fontSize: 10, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
          Status
        </div>
        <LifecycleTimeline
          steps={[
            { label: 'Bestellt', date: order.orderDate || '', done: true },
            { label: 'Bestätigt', date: order.confirmedDate || '', done: true },
            { label: 'Versendet', date: order.shippedDate || '', done: !!order.tracking || !!order.shippedDate },
            { label: 'Zugestellt', date: order.deliveredDate || '', done: !!order.deliveredDate },
          ]}
        />
      </div>

      {(shortAddress || order.tracking) && (
        <>
          {divider}
          <div style={{ padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {shortAddress && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#94A3B8' }}>
                <MapPin size={11} color="#94A3B8" strokeWidth={1.7} style={{ flexShrink: 0 }} />
                <span style={{ flex: 1, color: '#64748B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{shortAddress}</span>
                <button
                  onClick={() => toast.info('Adresse-Edit folgt — Backend-Anbindung offen')}
                  aria-label="Adresse bearbeiten"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, display: 'flex' }}
                  title="Adresse bearbeiten"
                >
                  <Pencil size={10} color="#94A3B8" strokeWidth={1.5} />
                </button>
              </div>
            )}
            {order.tracking && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#94A3B8' }}>
                <Truck size={11} color="#94A3B8" strokeWidth={1.7} style={{ flexShrink: 0 }} />
                <span style={{ flex: 1, color: '#64748B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{order.carrier} · {order.tracking}</span>
                {order.trackingUrl && (
                  <a
                    href={order.trackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Tracking-Seite öffnen"
                    title="Tracking-Seite öffnen"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, display: 'flex' }}
                  >
                    <ExternalLink size={10} color="#6366F1" strokeWidth={1.8} />
                  </a>
                )}
                <button
                  onClick={copyTracking}
                  aria-label={copiedTrack ? 'Tracking-Nummer kopiert' : 'Tracking-Nummer kopieren'}
                  title="Tracking-Nummer kopieren"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, display: 'flex' }}
                >
                  {copiedTrack ? <Check size={10} color="#047857" strokeWidth={2} /> : <Copy size={10} color="#94A3B8" strokeWidth={1.5} />}
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {divider}

      <div style={{
        padding: '10px 12px',
        display: 'flex', alignItems: 'center', gap: 8,
        flexWrap: 'wrap',
        borderRadius: '0 0 7px 7px',
      }}>
        <ActionPill
          label="Erstatten"
          icon={<RotateCcw size={10} strokeWidth={1.8} />}
          onClick={() => setConfirm('refund')}
        />
        <ActionPill
          label="Stornieren"
          icon={<X size={10} strokeWidth={1.8} />}
          onClick={() => setConfirm('cancel')}
          destructive
        />
      </div>

      {confirm === 'refund' && (
        <ConfirmDialog
          title={`Erstattung für Bestellung #${order.id}?`}
          description={`Der Betrag ${order.total} wird auf das Originalzahlungsmittel zurückgebucht. Der Kunde erhält eine Bestätigung per E-Mail.`}
          confirmLabel="Erstattung einreichen"
          onCancel={() => setConfirm(null)}
          onConfirm={() => { setConfirm(null); onRefund?.(order); }}
        />
      )}
      {confirm === 'cancel' && (
        <ConfirmDialog
          title={`Bestellung #${order.id} stornieren?`}
          description="Der Versandauftrag wird zurückgezogen. Falls die Bestellung bereits versendet ist, kann die Stornierung fehlschlagen."
          confirmLabel="Stornieren"
          destructive
          onCancel={() => setConfirm(null)}
          onConfirm={() => { setConfirm(null); onCancel?.(order); }}
        />
      )}
    </>
  );
}
