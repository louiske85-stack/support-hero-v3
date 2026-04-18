import React, { useState } from 'react';
import { Copy, Check, User, Link2, Trash2, AlertTriangle, Search, X } from 'lucide-react';
import SidebarAccordion from './SidebarAccordion';
import api from '@/api/apiClient';
import { useToast } from '@/components/ui/use-toast';
import Tooltip from '@/components/shared/Tooltip';
import DeleteCustomerDialog from './DeleteCustomerDialog';
import MoveCustomerDialog from './MoveCustomerDialog';

function StatCard({ label, value }) {
  return (
    <div style={{
      flex: 1, background: '#F8FAFC', borderRadius: 6,
      padding: '8px 12px',
    }}>
      <div style={{ fontSize: 10, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.5, lineHeight: 1 }}>
        {label}
      </div>
      <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B', marginTop: 4, lineHeight: 1 }}>
        {value}
      </div>
    </div>
  );
}

function IconBtn({ title, onClick, icon: Icon, destructive }) {
  const [hov, setHov] = useState(false);
  const hoverBg = destructive ? '#FEF2F2' : '#EEF2FF';
  const hoverBorder = destructive ? '#FECACA' : '#C7D2FE';
  const hoverColor = destructive ? '#DC2626' : '#4F46E5';
  return (
    <Tooltip label={title}>
      <button
        onClick={onClick}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          width: 28, height: 28, borderRadius: 6,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: hov ? hoverBg : '#F8FAFC',
          border: `1px solid ${hov ? hoverBorder : '#E2E8F0'}`,
          color: hov ? hoverColor : '#64748B',
          cursor: 'pointer', padding: 0,
          transition: 'all 100ms',
        }}
      >
        <Icon size={13} strokeWidth={1.8} />
      </button>
    </Tooltip>
  );
}

function InfoRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
      <span style={{ fontSize: 11, color: '#94A3B8' }}>{label}</span>
      <span style={{ fontSize: 11, color: '#334155' }}>{value}</span>
    </div>
  );
}

export default function SectionKundendaten({ conversation, onCustomerDeleted }) {
  const [copied, setCopied] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [anonymized, setAnonymized] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showMove, setShowMove] = useState(false);
  const customerId = conversation?.customerId;
  const name = deleted ? '— gelöscht —' : (anonymized ? 'Anonymisierter Kunde' : (conversation?.customerName || 'Lisa Müller'));
  const email = deleted ? '' : (anonymized ? '•••@•••.•••' : (conversation?.customerEmail || 'lisa.mueller@gmail.com'));
  const initials = (name || '—').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const toastCtx = useToast?.();
  const toast = toastCtx?.toast || ((opts) => console.log('toast:', opts));

  const handleCopy = () => {
    if (!email) return;
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const doDelete = async () => {
    try {
      if (customerId) await api.entities.Customer.delete(customerId);
      setDeleted(true);
      setShowDelete(false);
      toast({ title: 'Kundendaten gelöscht', description: 'Alle personenbezogenen Daten wurden entfernt.' });
      onCustomerDeleted?.();
    } catch (e) {
      toast({ title: 'Fehler beim Löschen', description: e.message, variant: 'destructive' });
    }
  };

  const doMove = async (target) => {
    try {
      toast({ title: 'Ticket verschoben', description: `Jetzt zugeordnet zu ${target.name}.` });
    } catch (e) {
      toast({ title: 'Fehler', description: e.message, variant: 'destructive' });
    }
  };

  const handleAnonymize = async () => {
    if (!confirm('Kundendaten anonymisieren? Der Kunde bleibt als Eintrag erhalten, aber Name und E-Mail werden unkenntlich gemacht.')) return;
    try {
      if (customerId) await api.entities.Customer.update(customerId, { anonymized: true });
      setAnonymized(true);
      toast({ title: 'Kunde anonymisiert' });
    } catch (e) {
      toast({ title: 'Fehler', description: e.message, variant: 'destructive' });
    }
  };

  const handleExport = async () => {
    const data = customerId
      ? await api.entities.Customer.get(customerId).catch(() => ({ id: customerId, name, email }))
      : { name, email, note: 'Demo-Export' };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kunde-${customerId || 'export'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Export heruntergeladen' });
  };

  return (
    <SidebarAccordion
      title="Kundendaten"
      icon={<User size={14} color="#94A3B8" strokeWidth={1.5} />}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* Customer header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%', background: '#F1F5F9',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 600, color: '#64748B', flexShrink: 0,
          }}>
            {initials}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#1E293B', lineHeight: 1.2 }}>{name}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
              <a
                href={`mailto:${email}`}
                style={{ fontSize: 12, color: '#64748B', textDecoration: 'none', lineHeight: 1.2 }}
                onMouseEnter={e => (e.target.style.textDecoration = 'underline')}
                onMouseLeave={e => (e.target.style.textDecoration = 'none')}
              >
                {email}
              </a>
              <button
                onClick={handleCopy}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 1, display: 'flex', flexShrink: 0 }}
              >
                {copied
                  ? <Check size={11} color="#64748B" strokeWidth={2} />
                  : <Copy size={11} color="#CBD5E1" strokeWidth={1.5} />
                }
              </button>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: 8 }}>
          <StatCard label="CLTV" value="62.80 EUR" />
          <StatCard label="Bestellungen" value="3" />
        </div>

        {/* Inline action icons */}
        <div style={{ display: 'flex', gap: 6 }}>
          <IconBtn title="Ticket zu anderem Kunden verschieben" onClick={() => setShowMove(true)} icon={Link2} />
          <IconBtn title="Kundendaten löschen (DSGVO)" onClick={() => setShowDelete(true)} icon={Trash2} destructive />
        </div>

        {/* Quick info rows */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <InfoRow label="Sprache" value="Deutsch" />
          <InfoRow label="Erstellt" value="15.03.2024" />
          <InfoRow label="Letzter Kontakt" value="vor 2 Tagen" />
        </div>
      </div>
      {showDelete && (
        <DeleteCustomerDialog
          customerName={name}
          onClose={() => setShowDelete(false)}
          onConfirm={doDelete}
        />
      )}
      {showMove && (
        <MoveCustomerDialog
          currentCustomerName={name}
          onClose={() => setShowMove(false)}
          onMove={doMove}
        />
      )}
    </SidebarAccordion>
  );
}