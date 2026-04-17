import React, { useState, useMemo, useEffect } from 'react';
import { Brain, Play, Check, AlertTriangle, Building2, User, Clock, Zap, ArrowRight, X, MessageCircle, Truck } from 'lucide-react';
import { PACKAGES_EXPORT } from './packagesData';
import { USE_CASES, OWNERS, classifyUseCase } from './useCases';
import { useSupplier } from './supplierContext';

const CARRIERS = {
  DHL:    { logo: '/logos/carriers/dhl.webp',  blend: false },
  DPD:    { logo: '/logos/carriers/dpd.jpeg',  blend: true },
  Hermes: { logo: '/logos/carriers/hermes.jpg', blend: true },
};

const PLATFORM_LOGOS = {
  shopify:     { logo: '/logos/integrations/shopify.png',     blend: false },
  amazon:      { logo: '/logos/integrations/amazon.jpg',      blend: true },
  woocommerce: { logo: '/logos/integrations/woocommerce.png', blend: false },
};

// Fake hours-waited (computed from index for stable mock)
function hoursWaited(pkg, i) {
  return [2, 5, 8, 12, 24, 36, 48, 4, 6, 18][i % 10];
}

function CarrierBadge({ carrier, size = 22 }) {
  const c = CARRIERS[carrier];
  if (!c) return null;
  return (
    <span style={{
      width: size, height: size, borderRadius: 5,
      background: '#FFFFFF', border: '1px solid #E2E8F0',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0,
    }}>
      <img src={c.logo} alt={carrier} style={{ maxWidth: '78%', maxHeight: '78%', objectFit: 'contain', mixBlendMode: c.blend ? 'multiply' : 'normal' }} />
    </span>
  );
}

function PlatformBadge({ platform, size = 16 }) {
  const p = PLATFORM_LOGOS[platform];
  if (!p) return null;
  return (
    <span style={{
      width: size, height: size, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>
      <img src={p.logo} alt={platform} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', mixBlendMode: p.blend ? 'multiply' : 'normal' }} />
    </span>
  );
}

function Avatar({ name, size = 32 }) {
  const initial = (name || '?').charAt(0).toUpperCase();
  return (
    <span style={{
      width: size, height: size, borderRadius: '50%',
      background: '#F1F5F9', color: '#64748B',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.4, fontWeight: 600, flexShrink: 0,
    }}>{initial}</span>
  );
}

const URG_TONE = {
  high:   { dot: '#EF4444', bg: '#FEE2E2', text: '#B91C1C' },
  medium: { dot: '#F59E0B', bg: '#FEF3C7', text: '#B45309' },
  low:    { dot: '#94A3B8', bg: '#F1F5F9', text: '#475569' },
};

function Card({ pkg, useCase, hoursAgo, onAct, animState }) {
  const [hov, setHov] = useState(false);
  const tone = URG_TONE[useCase.urgency];
  const isDamaged = useCase.label.toLowerCase().includes('defekt') || useCase.label.toLowerCase().includes('schaden');
  const hasPhoto = useCase.needsPhoto !== false && !useCase.label.toLowerCase().includes('foto fehlt');
  const showPhoto = isDamaged && hasPhoto;
  const noPhoto = isDamaged && !hasPhoto;

  const baseTransform = animState === 'firing' ? 'scale(1.02)' : animState === 'moving' ? 'scale(0.96)' : 'none';
  const opacity = animState === 'gone' ? 0 : animState === 'moving' ? 0.5 : 1;

  return (
    <div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        background: '#FFFFFF',
        border: `1px solid ${animState === 'firing' ? '#0F172A' : (hov ? '#CBD5E1' : '#E2E8F0')}`,
        borderRadius: 10, padding: 14, marginBottom: 8,
        boxShadow: animState === 'firing'
          ? '0 0 0 3px rgba(15,23,42,0.08), 0 8px 16px -4px rgba(15,23,42,0.15)'
          : (hov ? '0 4px 12px -4px rgba(15,23,42,0.08)' : '0 1px 2px rgba(15,23,42,0.04)'),
        opacity, transform: baseTransform,
        transition: 'transform 400ms ease, opacity 600ms ease, box-shadow 200ms, border-color 200ms',
      }}>
      {/* Use-Case headline */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: tone.dot, boxShadow: `0 0 6px ${tone.dot}`, flexShrink: 0 }} />
        <span style={{ fontSize: 13.5, fontWeight: 600, color: '#0F172A', flex: 1, letterSpacing: '-0.005em' }}>{useCase.label}</span>
        <span style={{ fontSize: 10.5, color: hoursAgo > 24 ? '#B91C1C' : '#94A3B8', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
          <Clock size={10} strokeWidth={1.75} /> {hoursAgo}h
        </span>
      </div>

      {/* Problem description */}
      <div style={{ fontSize: 12, color: '#475569', lineHeight: 1.5, marginBottom: 12 }}>
        {pkg.event}
      </div>

      {/* Photo for damaged products with evidence */}
      {showPhoto && (
        <div style={{ marginBottom: 12, position: 'relative', borderRadius: 8, overflow: 'hidden', background: '#F1F5F9', border: '1px solid #E2E8F0' }}>
          <img src="/mock/damaged-product.png" alt="Schadensbeweis"
            style={{ width: '100%', height: 120, objectFit: 'cover', display: 'block' }}
            onError={e => { e.currentTarget.style.display = 'none'; }} />
          <span style={{
            position: 'absolute', top: 6, left: 6,
            fontSize: 9.5, fontWeight: 600, color: '#FFFFFF',
            background: 'rgba(15,23,42,0.7)', padding: '2px 7px', borderRadius: 4,
            textTransform: 'uppercase', letterSpacing: '.04em',
          }}>Beweis-Foto</span>
        </div>
      )}

      {/* Missing-photo placeholder */}
      {noPhoto && (
        <div style={{
          marginBottom: 12, padding: '10px 12px',
          background: '#FEF3C7', border: '1px solid #FDE68A', borderRadius: 8,
          fontSize: 11.5, color: '#92400E', display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <AlertTriangle size={13} strokeWidth={2} color="#B45309" />
          <span style={{ flex: 1 }}>Kein Foto angehängt — Beweis vom Kunden anfordern bevor Aktion läuft.</span>
        </div>
      )}

      {/* Customer + Order context */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 10, marginBottom: 10, borderBottom: '1px solid #F1F5F9' }}>
        <Avatar name={pkg.customer} size={24} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 500, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{pkg.customer}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 1 }}>
            <PlatformBadge platform={pkg.platform} size={10} />
            <span style={{ fontSize: 10.5, color: '#94A3B8' }}>#{pkg.order} · {pkg.shop}</span>
          </div>
        </div>
      </div>

      {/* Brain action row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 2 }}>Empfohlene Aktion</div>
          <div style={{ fontSize: 12, fontWeight: 500, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {useCase.suggestedAction.label}
          </div>
        </div>
        <button type="button" onClick={onAct} disabled={animState !== 'idle'}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            height: 30, padding: '0 12px', border: 'none', borderRadius: 6,
            background: animState !== 'idle' ? '#F1F5F9' : '#0F172A',
            color: animState !== 'idle' ? '#94A3B8' : '#FFFFFF',
            fontSize: 11.5, fontWeight: 500, cursor: animState !== 'idle' ? 'wait' : 'pointer',
            fontFamily: 'inherit', flexShrink: 0,
          }}>
          {animState === 'firing' && <><Brain size={11} strokeWidth={2} /> Läuft…</>}
          {animState === 'moving' && <><Check size={11} strokeWidth={2} /> Erledigt</>}
          {animState === 'idle'   && <>Ausführen <ArrowRight size={11} strokeWidth={2} /></>}
        </button>
      </div>
    </div>
  );
}

function Column({ title, side, count, children }) {
  return (
    <div style={{
      flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', minHeight: 0,
      background: '#FFFFFF', borderRadius: 10,
      border: '1px solid rgba(226,232,240,0.7)',
      overflow: 'hidden',
    }}>
      {/* Header — Posteingang style 52px */}
      <div style={{
        height: 52, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 14px', borderBottom: '1px solid rgba(226,232,240,0.7)', flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {side === 'supplier' && <Building2 size={14} color="#94A3B8" strokeWidth={1.8} />}
          {side === 'customer' && <User      size={14} color="#94A3B8" strokeWidth={1.8} />}
          <span style={{ fontSize: 14, fontWeight: 600, color: '#1E293B' }}>{title}</span>
          <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 400 }}>{count}</span>
        </div>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: 8, background: '#FAFBFC' }}>
        {children}
      </div>
    </div>
  );
}

export default function SupplierBrainBoard() {
  const { persona, settings } = useSupplier();
  const [animMap, setAnimMap] = useState({}); // tracking → 'idle'|'firing'|'moving'|'gone'
  const [feed, setFeed] = useState([
    { id: 'f1', text: 'Auto-Mail „Adresse korrigieren" an Manfred Traber gesendet', time: 'vor 8 min', icon: 'mail' },
    { id: 'f2', text: 'Refund €89,00 für Order #1426 ausgelöst', time: 'vor 14 min', icon: 'refund' },
    { id: 'f3', text: 'Draft Re-Delivery #1019 erstellt für Petra Schneider', time: 'vor 22 min', icon: 'draft' },
    { id: 'f4', text: 'WhatsApp-Push an Klair Supplier-Gruppe (Order #1428)', time: 'vor 31 min', icon: 'whatsapp' },
    { id: 'f5', text: 'Pickup-Reminder an Annik Burgdorfer (DHL-12345)', time: 'vor 1h', icon: 'whatsapp' },
  ]);
  const [pendingApprovals, setPendingApprovals] = useState([
    { id: 'p1', label: 'Refund €127,50 für #1428', sub: 'Über Limit von €100', action: 'approve_refund' },
    { id: 'p2', label: 'Draft Re-Delivery #1433', sub: 'Adresse aus Kunden-Mail', action: 'create_draft' },
  ]);
  const [actionModal, setActionModal] = useState(null); // { pkg, useCase }

  // Build cases (only those with classifyable usecase) — persona-filtered
  const cases = useMemo(() => {
    return PACKAGES_EXPORT
      .map((p, i) => ({ pkg: p, key: classifyUseCase(p, persona, settings), i }))
      .filter(c => c.key)
      .map(c => ({ ...c, useCase: USE_CASES[c.key], hours: hoursWaited(c.pkg, c.i) }));
  }, [persona, settings]);

  const supplierCases = cases.filter(c => c.useCase.owner === 'supplier' && animMap[c.pkg.tracking] !== 'gone');
  const customerCases = cases.filter(c => c.useCase.owner === 'customer' && animMap[c.pkg.tracking] !== 'gone');
  const operatorCases = cases.filter(c => c.useCase.owner === 'operator');

  const runAction = (c, customLabel) => {
    const k = c.pkg.tracking;
    setAnimMap(prev => ({ ...prev, [k]: 'firing' }));
    setTimeout(() => {
      setAnimMap(prev => ({ ...prev, [k]: 'moving' }));
      setFeed(prev => [
        { id: `f-${Date.now()}`, text: `${customLabel || c.useCase.suggestedAction.label} → ${c.pkg.customer} (#${c.pkg.order})`, time: 'gerade eben', icon: c.useCase.owner === 'supplier' ? 'whatsapp' : 'mail' },
        ...prev.slice(0, 9),
      ]);
    }, 700);
    setTimeout(() => setAnimMap(prev => ({ ...prev, [k]: 'gone' })), 1700);
  };

  const handleAct = (c) => {
    // Damage-Cases auf Supplier-Seite öffnen Modal mit Quick-Options
    const opensModal = c.useCase.owner === 'supplier' && (c.key === 'damage_brand_supplier' || c.key === 'damaged_product');
    if (opensModal) setActionModal(c);
    else runAction(c);
  };

  const approve = (id) => setPendingApprovals(prev => prev.filter(p => p.id !== id));

  const todayActions = feed.length;
  const inFlight = Object.values(animMap).filter(s => s === 'firing' || s === 'moving').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, height: '100%', minHeight: 0, background: '#F8FAFC', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '20px 24px 16px', background: '#FFFFFF', borderBottom: '1px solid #E2E8F0', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <Brain size={18} color="#0F172A" strokeWidth={2} />
          <h1 style={{ fontSize: 18, fontWeight: 600, color: '#0F172A', margin: 0, letterSpacing: '-0.01em' }}>Brain-Board</h1>
          <span style={{ fontSize: 11, fontWeight: 600, color: '#475569', background: '#F1F5F9', padding: '2px 8px', borderRadius: 4, marginLeft: 6, textTransform: 'uppercase', letterSpacing: '.04em' }}>
            {persona === 'dropship' ? 'Dropship-Auto' : 'Brand-Manuell'}
          </span>
          <span style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#475569' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10B981', boxShadow: '0 0 6px #10B981' }} />
            Brain online · {todayActions} Aktionen heute · {inFlight} in Bearbeitung
          </span>
        </div>
        <p style={{ fontSize: 13, color: '#64748B', margin: 0 }}>
          Links: Vorgänge die auf Supplier warten. Mitte: Brain orchestriert. Rechts: Vorgänge die auf Kunden warten. Klick „Antwort simulieren" — Brain reagiert.
        </p>
      </div>

      {/* Board */}
      <div style={{ flex: 1, display: 'flex', gap: 14, padding: '16px 24px 24px', minHeight: 0 }}>
        {/* Left column: Supplier */}
        <Column title="Wartet auf Supplier" side="supplier" count={supplierCases.length} badgeColor="#E0F2FE">
          {supplierCases.length === 0 ? (
            <Empty text="Keine offenen Supplier-Vorgänge" />
          ) : supplierCases.map(c => (
            <Card key={c.pkg.tracking} pkg={c.pkg} useCase={c.useCase} hoursAgo={c.hours}
              animState={animMap[c.pkg.tracking] || 'idle'}
              onAct={() => handleAct(c)} />
          ))}
        </Column>

        {/* Middle column: Brain */}
        <div style={{ flex: 0.85, minWidth: 0, display: 'flex', flexDirection: 'column', minHeight: 0, gap: 12 }}>
          {/* KPI */}
          <div style={{ background: '#0F172A', color: '#FFFFFF', borderRadius: 10, padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Brain size={16} color="#FFFFFF" strokeWidth={2} />
              <span style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', opacity: 0.7 }}>Support-Hero Brain</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.01em' }}>{todayActions}</div>
                <div style={{ fontSize: 10.5, opacity: 0.65 }}>Aktionen heute</div>
              </div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.01em' }}>{pendingApprovals.length}</div>
                <div style={{ fontSize: 10.5, opacity: 0.65 }}>Warten auf Approval</div>
              </div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.01em' }}>{operatorCases.length}</div>
                <div style={{ fontSize: 10.5, opacity: 0.65 }}>Operator-Cases</div>
              </div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.01em' }}>14h</div>
                <div style={{ fontSize: 10.5, opacity: 0.65 }}>Gespart/Woche</div>
              </div>
            </div>
          </div>

          {/* Pending Approvals */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 10, padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <AlertTriangle size={12} color="#B45309" strokeWidth={2} />
              <span style={{ fontSize: 11, fontWeight: 600, color: '#0F172A', textTransform: 'uppercase', letterSpacing: '.05em' }}>Pending Approval</span>
              <span style={{ marginLeft: 'auto', fontSize: 11, color: '#94A3B8' }}>{pendingApprovals.length}</span>
            </div>
            {pendingApprovals.length === 0 ? (
              <div style={{ fontSize: 11.5, color: '#94A3B8', padding: '10px 0' }}>Keine Genehmigungen offen.</div>
            ) : pendingApprovals.map(p => (
              <div key={p.id} style={{ padding: '10px 0', borderBottom: '1px solid #F1F5F9' }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 2 }}>{p.label}</div>
                <div style={{ fontSize: 11, color: '#94A3B8', marginBottom: 8 }}>{p.sub}</div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => approve(p.id)}
                    style={{ flex: 1, height: 26, border: 'none', borderRadius: 5, background: '#0F172A', color: '#FFFFFF', fontSize: 11, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }}>
                    Genehmigen
                  </button>
                  <button onClick={() => approve(p.id)}
                    style={{ height: 26, padding: '0 10px', borderRadius: 5, border: '1px solid #E2E8F0', background: '#FFFFFF', color: '#475569', fontSize: 11, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }}>
                    Ablehnen
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Live Activity Feed */}
          <div style={{ flex: 1, minHeight: 0, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 10, padding: 14, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, flexShrink: 0 }}>
              <Zap size={12} color="#0F172A" strokeWidth={2} />
              <span style={{ fontSize: 11, fontWeight: 600, color: '#0F172A', textTransform: 'uppercase', letterSpacing: '.05em' }}>Live-Aktivität</span>
              <span style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 10, color: '#94A3B8' }}>
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#10B981', boxShadow: '0 0 4px #10B981' }} />
                Live
              </span>
            </div>
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {feed.map(f => <FeedItem key={f.id} item={f} />)}
            </div>
          </div>
        </div>

        {/* Right column: Customer */}
        <Column title="Wartet auf Kunde" side="customer" count={customerCases.length}>
          {customerCases.length === 0 ? (
            <Empty text="Keine offenen Kunden-Vorgänge" />
          ) : customerCases.map(c => (
            <Card key={c.pkg.tracking} pkg={c.pkg} useCase={c.useCase} hoursAgo={c.hours}
              animState={animMap[c.pkg.tracking] || 'idle'}
              onAct={() => handleAct(c)} />
          ))}
        </Column>
      </div>

      {/* Action Modal */}
      <ActionModal
        open={!!actionModal}
        pkg={actionModal?.pkg}
        useCase={actionModal?.useCase}
        onClose={() => setActionModal(null)}
        onConfirm={(label) => { runAction(actionModal, label); setActionModal(null); }}
      />
    </div>
  );
}

function ActionModal({ open, pkg, useCase, onClose, onConfirm }) {
  const products = pkg?.products || [];
  const [action, setAction] = useState('draft');
  const [selected, setSelected] = useState(new Set(products.map((_, i) => i)));
  const [note, setNote] = useState('');

  React.useEffect(() => {
    if (open) {
      setAction('draft');
      setSelected(new Set(products.map((_, i) => i)));
      setNote('');
    }
  }, [open, pkg]);

  if (!open || !pkg) return null;
  const total = [...selected].reduce((s, i) => s + (products[i]?.price || 0), 0);

  const toggle = (i) => setSelected(prev => {
    const n = new Set(prev); n.has(i) ? n.delete(i) : n.add(i); return n;
  });

  const confirm = () => {
    const labelMap = { draft: `Draft Order erstellt (${selected.size} Artikel · €${total.toFixed(2)})`, refund: `Refund €${total.toFixed(2)} ausgelöst`, partial: 'Teil-Refund vorbereitet', custom: 'Manuelle Aktion notiert' };
    onConfirm(labelMap[action]);
  };

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.4)', zIndex: 50 }} />
      <div style={{
        position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
        width: 'min(92vw, 540px)', maxHeight: '85vh', overflow: 'hidden',
        background: '#FFFFFF', borderRadius: 12, boxShadow: '0 20px 50px rgba(15,23,42,0.25)',
        zIndex: 51, display: 'flex', flexDirection: 'column',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Brain size={16} color="#0F172A" strokeWidth={2} />
            <span style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>Schnell-Aktion ausführen</span>
            <span style={{ fontSize: 11, color: '#94A3B8', marginLeft: 4 }}>· #{pkg.order} · {pkg.customer}</span>
          </div>
          <button onClick={onClose} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B', padding: 4 }}>
            <X size={16} strokeWidth={1.75} />
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
          {/* Action selector */}
          <div style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 8 }}>Aktion wählen</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 18 }}>
            {[
              { k: 'draft',   l: 'Draft Order erstellen',  d: 'Ersatz-Order beim Supplier anlegen' },
              { k: 'refund',  l: 'Refund auslösen',         d: 'Geld zurück an Kunde' },
              { k: 'partial', l: 'Teil-Refund',             d: 'Nur defekte Artikel erstatten' },
              { k: 'custom',  l: 'Manuelle Notiz',          d: 'Free-Text für Operator' },
            ].map(o => (
              <button key={o.k} type="button" onClick={() => setAction(o.k)}
                style={{
                  textAlign: 'left', padding: '10px 12px', borderRadius: 8,
                  border: `1px solid ${action === o.k ? '#0F172A' : '#E2E8F0'}`,
                  background: action === o.k ? '#F8FAFC' : '#FFFFFF',
                  cursor: 'pointer', fontFamily: 'inherit',
                }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: '#0F172A', marginBottom: 2 }}>{o.l}</div>
                <div style={{ fontSize: 11, color: '#64748B' }}>{o.d}</div>
              </button>
            ))}
          </div>

          {/* Products selection (für Draft + Teil-Refund) */}
          {(action === 'draft' || action === 'partial' || action === 'refund') && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.05em' }}>
                  {action === 'draft' ? 'Artikel für Ersatz' : action === 'partial' ? 'Artikel für Refund' : 'Artikel im Refund'}
                </span>
                <button type="button" onClick={() => setSelected(prev => prev.size === products.length ? new Set() : new Set(products.map((_, i) => i)))}
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#0F172A', fontSize: 11, fontWeight: 500, padding: 0 }}>
                  {selected.size === products.length ? 'Keine' : 'Alle wählen'}
                </button>
              </div>
              <div style={{ border: '1px solid #E2E8F0', borderRadius: 8, overflow: 'hidden' }}>
                {products.map((p, i) => {
                  const checked = selected.has(i);
                  return (
                    <label key={i} style={{
                      display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
                      borderBottom: i < products.length - 1 ? '1px solid #F1F5F9' : 'none',
                      background: checked ? '#F8FAFC' : '#FFFFFF', cursor: 'pointer',
                    }}>
                      <input type="checkbox" checked={checked} onChange={() => toggle(i)} style={{ cursor: 'pointer' }} />
                      <div style={{ width: 32, height: 32, borderRadius: 5, background: '#F1F5F9', flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 12.5, fontWeight: 600, color: '#0F172A' }}>{p.name}</div>
                        <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 1 }}>SKU: {p.sku}</div>
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>€{p.price.toFixed(2)}</div>
                    </label>
                  );
                })}
                {products.length === 0 && (
                  <div style={{ padding: 16, fontSize: 12, color: '#94A3B8', textAlign: 'center' }}>Keine Artikel gefunden.</div>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, padding: '0 4px' }}>
                <span style={{ fontSize: 11.5, color: '#64748B' }}>{selected.size} von {products.length} Artikel</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>Summe €{total.toFixed(2)}</span>
              </div>
            </>
          )}

          {/* Note */}
          <div style={{ marginTop: 18 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 6 }}>Notiz an Supplier (optional)</div>
            <textarea value={note} onChange={e => setNote(e.target.value)}
              placeholder="z.B. Bitte als Express versenden — Kunde wartet seit 2 Wochen…"
              style={{
                width: '100%', minHeight: 60, padding: 10, border: '1px solid #E2E8F0', borderRadius: 8,
                fontSize: 12, color: '#334155', outline: 'none', resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box',
              }} />
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderTop: '1px solid #E2E8F0', background: '#FAFBFC' }}>
          <span style={{ fontSize: 11, color: '#94A3B8' }}>Aktion wird sofort ausgeführt</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onClose} type="button"
              style={{ height: 32, padding: '0 14px', borderRadius: 6, border: '1px solid #E2E8F0', background: '#FFFFFF', color: '#475569', fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }}>
              Abbrechen
            </button>
            <button onClick={confirm} type="button" disabled={(action === 'draft' || action === 'partial') && selected.size === 0}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                height: 32, padding: '0 14px', border: 'none', borderRadius: 6,
                background: '#0F172A', color: '#FFFFFF', fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
                opacity: (action === 'draft' || action === 'partial') && selected.size === 0 ? 0.5 : 1,
              }}>
              Bestätigen <ArrowRight size={12} strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function Empty({ text }) {
  return (
    <div style={{ padding: 30, textAlign: 'center', fontSize: 12, color: '#94A3B8' }}>
      <Check size={20} color="#CBD5E1" strokeWidth={1.5} style={{ marginBottom: 6, display: 'inline-block' }} />
      <div>{text}</div>
    </div>
  );
}

function FeedItem({ item }) {
  const Icon = item.icon === 'mail' ? MessageCircle : item.icon === 'whatsapp' ? MessageCircle : item.icon === 'draft' ? Truck : item.icon === 'refund' ? ArrowRight : Zap;
  return (
    <div style={{ display: 'flex', gap: 10, padding: '7px 0', borderBottom: '1px solid #F1F5F9' }}>
      <span style={{ width: 22, height: 22, borderRadius: '50%', background: '#F1F5F9', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={11} color="#475569" strokeWidth={1.75} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 11.5, color: '#334155', lineHeight: 1.4 }}>{item.text}</div>
        <div style={{ fontSize: 10.5, color: '#94A3B8', marginTop: 1 }}>{item.time}</div>
      </div>
    </div>
  );
}
