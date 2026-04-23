import React from 'react';
import {
  Settings, User, Building2, Zap, Bell, Clock, Shield,
  Plug, FileText, Database, ChevronRight, Check,
  Truck, MessageCircle, Mail, Plus,
} from 'lucide-react';
import { useSupplier } from './supplierContext';

/* ---------- Reusable atoms ---------- */

function Section({ icon: Icon, title, description, children }) {
  return (
    <section style={{ marginBottom: 28 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
        {Icon && (
          <span style={{
            width: 22, height: 22, borderRadius: 6, background: '#F1F5F9',
            color: '#475569', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon size={13} strokeWidth={2} />
          </span>
        )}
        <h2 style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', margin: 0, letterSpacing: '-0.005em' }}>{title}</h2>
      </div>
      {description && (
        <div style={{ fontSize: 12, color: '#64748B', marginBottom: 12, marginLeft: 30 }}>{description}</div>
      )}
      <div style={{
        background: '#FFFFFF',
        border: '1px solid rgba(226,232,240,0.7)',
        borderRadius: 10,
        overflow: 'hidden',
        boxShadow: '0 0 0 1px rgba(226,232,240,0.3)',
      }}>
        {children}
      </div>
    </section>
  );
}

function Row({ label, description, children, last }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 14,
      padding: '14px 16px',
      borderBottom: last ? 'none' : '1px solid rgba(226,232,240,0.5)',
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: '#0F172A' }}>{label}</div>
        {description && <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2, lineHeight: 1.45 }}>{description}</div>}
      </div>
      <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 8 }}>{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      style={{
        width: 34, height: 20, borderRadius: 10, border: 'none', cursor: 'pointer',
        background: checked ? '#0F172A' : '#CBD5E1',
        position: 'relative', flexShrink: 0,
        transition: 'background 150ms',
      }}>
      <span style={{
        position: 'absolute', top: 2, left: checked ? 16 : 2,
        width: 16, height: 16, borderRadius: '50%', background: '#FFFFFF',
        boxShadow: '0 1px 2px rgba(0,0,0,0.15)', transition: 'left 150ms',
      }} />
    </button>
  );
}

function SegmentedControl({ value, onChange, options }) {
  return (
    <div style={{
      display: 'inline-flex', padding: 2, borderRadius: 7,
      background: '#F1F5F9', border: '1px solid rgba(226,232,240,0.8)',
    }}>
      {options.map(opt => {
        const active = opt.value === value;
        return (
          <button key={opt.value} type="button" onClick={() => onChange(opt.value)}
            style={{
              height: 24, padding: '0 10px', border: 'none', cursor: 'pointer',
              borderRadius: 5, fontFamily: 'inherit',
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

function NumberStepper({ value, onChange, min = 1, max = 30, suffix }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center',
      border: '1px solid #E2E8F0', borderRadius: 6, overflow: 'hidden', background: '#FFFFFF',
    }}>
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))}
        style={{ width: 24, height: 26, border: 'none', background: '#FFFFFF', color: '#475569', cursor: 'pointer', fontFamily: 'inherit' }}>−</button>
      <span style={{
        minWidth: 46, textAlign: 'center', fontSize: 12, fontWeight: 600, color: '#0F172A',
        padding: '0 6px', borderLeft: '1px solid #E2E8F0', borderRight: '1px solid #E2E8F0',
      }}>{value}{suffix ? ` ${suffix}` : ''}</span>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))}
        style={{ width: 24, height: 26, border: 'none', background: '#FFFFFF', color: '#475569', cursor: 'pointer', fontFamily: 'inherit' }}>+</button>
    </div>
  );
}

function TimeRange({ from, to, onChange }) {
  const input = {
    height: 26, padding: '0 8px', border: '1px solid #E2E8F0', borderRadius: 6,
    fontSize: 12, color: '#0F172A', background: '#FFFFFF', fontFamily: 'inherit',
  };
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <input type="time" value={from} onChange={e => onChange({ from: e.target.value, to })} style={input} />
      <span style={{ fontSize: 11, color: '#94A3B8' }}>bis</span>
      <input type="time" value={to} onChange={e => onChange({ from, to: e.target.value })} style={input} />
    </div>
  );
}

function GhostButton({ children, onClick }) {
  return (
    <button type="button" onClick={onClick}
      style={{
        height: 28, padding: '0 10px', border: '1px solid #E2E8F0', borderRadius: 6,
        background: '#FFFFFF', color: '#475569', fontSize: 11.5, fontWeight: 500,
        cursor: 'pointer', fontFamily: 'inherit',
        display: 'inline-flex', alignItems: 'center', gap: 4,
      }}>{children}</button>
  );
}

/* ---------- Onboarding Persona Picker ---------- */

function PersonaCard({ value, current, onPick, title, description, perks, icon: Icon }) {
  const active = value === current;
  return (
    <button type="button" onClick={() => onPick(value)}
      style={{
        flex: 1, minWidth: 0, textAlign: 'left',
        padding: 20, borderRadius: 12,
        border: active ? '2px solid #645CFF' : '1px solid #E2E8F0',
        background: active ? '#FFFFFF' : '#FAFBFC',
        cursor: 'pointer', fontFamily: 'inherit',
        transition: 'all 120ms',
        boxShadow: active ? '0 0 0 4px rgba(100,92,255,0.08)' : 'none',
      }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <span style={{
          width: 36, height: 36, borderRadius: 10,
          background: active ? '#645CFF' : '#F1F5F9',
          color: active ? '#FFFFFF' : '#64748B',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={18} strokeWidth={1.8} />
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>{title}</div>
          {active && <div style={{ fontSize: 11, fontWeight: 600, color: '#645CFF', marginTop: 2 }}>● Aktiv</div>}
        </div>
      </div>
      <div style={{ fontSize: 12.5, color: '#475569', lineHeight: 1.55, marginBottom: 12 }}>{description}</div>
      <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
        {perks.map(p => (
          <li key={p} style={{ fontSize: 11.5, color: '#64748B', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Check size={12} strokeWidth={2.2} color="#0F172A" />
            {p}
          </li>
        ))}
      </ul>
    </button>
  );
}

/* ---------- Supplier contact row ---------- */

const SUPPLIER_CONTACTS_DEMO = [
  { id: 's-1', name: 'EU-Warehouse · Mike',      channels: ['whatsapp', 'mail'], defaultChannel: 'whatsapp', phone: '+49 151 23 45 67', email: 'mike@eu-warehouse.com', language: 'DE', forwards: 42 },
  { id: 's-2', name: 'Shanghai-A · Wei',         channels: ['whatsapp', 'mail'], defaultChannel: 'whatsapp', phone: '+86 138 1234 5678', email: 'wei@shanghai-a.cn', language: 'EN', forwards: 31 },
  { id: 's-3', name: 'DACH-DHL · Anna',          channels: ['mail'],             defaultChannel: 'mail',     phone: null, email: 'anna@dach-dhl.de', language: 'DE', forwards: 12 },
  { id: 's-4', name: 'Warsaw-Direct · Mateusz',  channels: ['whatsapp'],         defaultChannel: 'whatsapp', phone: '+48 601 23 45 67', email: null, language: 'EN', forwards: 8 },
];

function SupplierContactRow({ c, last }) {
  const [hov, setHov] = React.useState(false);
  const ChannelIcon = c.defaultChannel === 'whatsapp' ? MessageCircle : Mail;
  const contact = c.defaultChannel === 'whatsapp' ? c.phone : c.email;
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '12px 16px',
        borderBottom: last ? 'none' : '1px solid rgba(226,232,240,0.5)',
        background: hov ? '#FAFBFD' : 'transparent',
        transition: 'background 150ms ease',
      }}>
      <span style={{
        width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
        background: '#F1F5F9', color: '#475569',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 12, fontWeight: 600,
      }}>
        {c.name.charAt(0)}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 13, fontWeight: 500, color: '#0F172A' }}>{c.name}</span>
          <span style={{
            fontSize: 10, fontWeight: 500, color: '#94A3B8',
            padding: '1px 6px', borderRadius: 3, background: '#F8FAFC',
            border: '1px solid rgba(226,232,240,0.7)',
          }}>{c.language}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#64748B', marginTop: 2 }}>
          <ChannelIcon size={10} strokeWidth={1.8} />
          <span>{contact}</span>
          <span style={{ color: '#CBD5E1' }}>·</span>
          <span>{c.forwards} Weiterleitungen</span>
        </div>
      </div>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 500, color: '#475569' }}>
        <span
          className="sh-pulse-live"
          style={{
            width: 6, height: 6, borderRadius: '50%', background: '#16A34A',
          }} />
        Aktiv
      </span>
      <GhostButton>Bearbeiten</GhostButton>
    </div>
  );
}

/* ---------- Integration row ---------- */

const INTEGRATIONS = [
  { group: 'Shop',     name: 'Shopify',     status: 'connected', logo: '/logos/integrations/shopify.png', meta: 'Bestellungen · Refunds · Draft-Orders' },
  { group: 'Shop',     name: 'Amazon',      status: 'pending',   logo: '/logos/integrations/amazon.jpg', blend: true, meta: 'FBA-Sync ausstehend' },
  { group: 'Shop',     name: 'WooCommerce', status: 'available', logo: '/logos/integrations/woocommerce.png', meta: 'Nicht verbunden' },
  { group: 'Kanal',    name: 'WhatsApp',    status: 'connected', logo: '/logos/channels/whatsapp.webp', meta: 'Business-API · +49 15 …' },
  { group: 'Kanal',    name: 'Gmail',       status: 'connected', logo: '/logos/channels/gmail.webp', meta: 'support@brand.de' },
  { group: 'Mailer',   name: 'Klaviyo',     status: 'connected', logo: '/logos/integrations/klaviyo.png', meta: 'Kampagnen & Flows · Versand-Kanal' },
  { group: 'Carrier',  name: 'DHL',         status: 'connected', logo: '/logos/carriers/dhl.webp', meta: 'Tracking-API' },
  { group: 'Carrier',  name: 'DPD',         status: 'available', logo: '/logos/carriers/dpd.jpeg', blend: true, meta: 'Nicht verbunden' },
  { group: 'Carrier',  name: 'Hermes',      status: 'available', logo: '/logos/carriers/hermes.jpg', blend: true, meta: 'Nicht verbunden' },
];

function IntegrationRow({ i, last }) {
  const [hov, setHov] = React.useState(false);
  const color = i.status === 'connected' ? '#16A34A' : i.status === 'pending' ? '#D97706' : '#94A3B8';
  return (
    <div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '12px 16px',
        borderBottom: last ? 'none' : '1px solid rgba(226,232,240,0.5)',
        background: hov ? '#FAFBFD' : 'transparent',
        transition: 'background 150ms ease',
      }}>
      <span style={{
        width: 28, height: 28, borderRadius: 7, background: '#FFFFFF',
        border: '1px solid #E2E8F0', display: 'inline-flex',
        alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
      }}>
        <img src={i.logo} alt={i.name} style={{ maxWidth: '70%', maxHeight: '70%', objectFit: 'contain', mixBlendMode: i.blend ? 'multiply' : 'normal' }} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 13, fontWeight: 500, color: '#0F172A' }}>{i.name}</span>
          <span style={{
            fontSize: 10, fontWeight: 500, color: '#94A3B8',
            padding: '1px 6px', borderRadius: 3, background: '#F8FAFC',
            border: '1px solid rgba(226,232,240,0.7)',
          }}>{i.group}</span>
        </div>
        <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>{i.meta}</div>
      </div>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 500, color: '#475569' }}>
        <span
          className={i.status === 'connected' ? 'sh-pulse-live' : undefined}
          style={{
            width: 6, height: 6, borderRadius: '50%', background: color,
            boxShadow: i.status === 'connected' ? undefined : `0 0 0 3px ${color}1A`,
          }} />
        {i.status === 'connected' ? 'Verbunden' : i.status === 'pending' ? 'Ausstehend' : 'Verfügbar'}
      </span>
      <GhostButton>{i.status === 'connected' ? 'Verwalten' : 'Verbinden'}</GhostButton>
    </div>
  );
}

/* ---------- Main View ---------- */

export default function SupplierEinstellungenView() {
  const { persona, setPersona, settings, setSettings, personaSelected } = useSupplier();

  // Settings with defaults — falls back if key missing in context state
  const s = {
    requirePhotoEvidence: settings.requirePhotoEvidence ?? true,
    autoActions: settings.autoActions ?? true,
    stuckThresholdDays: settings.stuckThresholdDays ?? 5,
    autoReminderDays: settings.autoReminderDays ?? 2,
    quietHours: settings.quietHours ?? { from: '21:00', to: '08:00' },
    autoRefund: settings.autoRefund ?? false,
    digest: settings.digest ?? 'daily', // 'off' | 'daily' | 'weekly'
    alertChannel: settings.alertChannel ?? 'inapp', // 'inapp' | 'email' | 'whatsapp'
    defaultChannel: settings.defaultChannel ?? 'whatsapp', // 'whatsapp' | 'email'
    slaHours: settings.slaHours ?? 24,
    retentionMonths: settings.retentionMonths ?? 12,
  };
  const update = (patch) => setSettings(prev => ({ ...prev, ...patch }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, height: '100%', minHeight: 0, background: '#FFFFFF', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '24px 28px 0', background: '#FFFFFF', flexShrink: 0 }}>
        <h1 style={{ fontSize: 22, fontWeight: 600, color: '#1A1F36', margin: 0, lineHeight: 1.3 }}>
          {personaSelected ? 'Einstellungen' : 'Willkommen — Wähle deinen Modus'}
        </h1>
        <p style={{ fontSize: 14, fontWeight: 400, color: '#6B7280', marginTop: 4, marginBottom: 0 }}>
          {personaSelected
            ? `Modus, Automationen und Benachrichtigungen anpassen. ${persona === 'brand' ? 'Brand-Modus aktiv.' : 'Dropship-Modus aktiv.'}`
            : 'Wähle deinen Modus. Wir passen UI und Automation entsprechend an.'}
        </p>
      </div>

      {/* Onboarding banner */}
      {!personaSelected && (
        <div style={{ padding: '20px 28px 0' }}>
          <div style={{
            background: 'linear-gradient(135deg, #F5F4FF 0%, #FAFAFF 60%, #FFFFFF 100%)',
            border: '1px solid rgba(226,232,240,0.7)', borderRadius: 12, padding: 18,
            display: 'flex', alignItems: 'flex-start', gap: 14,
          }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: '#645CFF', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Zap size={18} strokeWidth={2} />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 4 }}>So funktioniert Support Hero</div>
              <div style={{ fontSize: 12.5, color: '#475569', lineHeight: 1.55 }}>
                Wir agieren als <strong>Knotenpunkt zwischen Shop, Kunde und Lieferant</strong>.
                Je nach Modus passen wir UI und Automation an.
                <br /><strong style={{ color: '#0F172A' }}>Brand</strong> → Fokus auf Flows und manuelle Approval-Schritte.
                <br /><strong style={{ color: '#0F172A' }}>Dropship</strong> → zusätzlich Brain-Board, das Supplier ↔ Kunde live orchestriert.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '22px 28px 40px' }}>
        <div style={{ maxWidth: 820 }}>

          {/* 1. Modus */}
          {!personaSelected ? (
            <Section icon={User} title="Modus wählen" description="Legt Default-Aktionen, Automationen und UI-Dichte fest.">
              <div style={{ padding: 12, display: 'flex', gap: 12 }}>
                <PersonaCard
                  value="brand" current={persona} onPick={setPersona}
                  icon={User} title="Brand-Modus"
                  description="Operator prüft jeden Case manuell. Aktionen vom Menschen ausgelöst, KI schlägt vor."
                  perks={['Manuelle Approval-Schritte','Detaillierte Case-Sicht','Mail-zentrierte Kommunikation','Für eigene Marken mit Support-Team']}
                />
                <PersonaCard
                  value="dropship" current={persona} onPick={setPersona}
                  icon={Building2} title="Dropship-Modus"
                  description="Auto-Pilot mit WhatsApp-Push an Supplier-Gruppen. Operator nur bei Edge-Cases."
                  perks={['Auto WhatsApp-Push an Supplier','Reaction-Parser (👍 / cancel)','Auto Draft-Order bei Bestätigung','Für Dropship mit vielen Suppliern']}
                />
              </div>
            </Section>
          ) : (
            <Section icon={User} title="Modus" description="Beeinflusst, welche Sub-Tabs und Automationen du siehst.">
              <Row
                label={persona === 'brand' ? 'Brand-Modus' : 'Dropship-Modus'}
                description={persona === 'brand'
                  ? 'Manuelle Approval-Schritte · Fokus auf Flows · Brain-Board ausgeblendet'
                  : 'Auto-Pilot · Brain-Board aktiv · WhatsApp-Push an Supplier'}
                last
              >
                <SegmentedControl
                  value={persona}
                  onChange={setPersona}
                  options={[{ value: 'brand', label: 'Brand' }, { value: 'dropship', label: 'Dropship' }]}
                />
              </Row>
            </Section>
          )}

          {personaSelected && (
            <>
              {/* 2. Automatisierung */}
              <Section icon={Zap} title="Automatisierung" description="Wann das System eigenständig handelt und wann der Operator entscheidet.">
                <Row
                  label="Auto-Aktionen aktiv"
                  description="Flows dürfen Nachrichten senden, Refunds vorbereiten und Draft-Orders anlegen. Beim Deaktivieren laufen Flows weiter, stoppen aber vor jeder ausgehenden Aktion."
                >
                  <Toggle checked={s.autoActions} onChange={v => update({ autoActions: v })} />
                </Row>
                <Row
                  label="Stuck-Schwelle"
                  description="Ab wann ein Paket ohne Tracking-Fortschritt als kritisch markiert wird."
                >
                  <NumberStepper value={s.stuckThresholdDays} min={2} max={14} suffix="Tage" onChange={v => update({ stuckThresholdDays: v })} />
                </Row>
                <Row
                  label="Auto-Reminder an Supplier"
                  description="Wenn der Supplier nach X Tagen nicht reagiert, schicken wir automatisch eine Erinnerung."
                >
                  <NumberStepper value={s.autoReminderDays} min={1} max={7} suffix="Tage" onChange={v => update({ autoReminderDays: v })} />
                </Row>
                <Row
                  label="Quiet-Hours"
                  description="Innerhalb dieses Zeitfensters sendet das System keine ausgehenden Nachrichten an Kunden oder Supplier."
                >
                  <TimeRange from={s.quietHours.from} to={s.quietHours.to} onChange={v => update({ quietHours: v })} />
                </Row>
                {persona === 'brand' && (
                  <Row
                    label="Foto-Beweis bei Defekt-Meldung"
                    description="Ohne Foto landet der Case zuerst in der Customer-Spalte mit der Bitte um ein Bild. Erst danach Weiterleitung an den Supplier."
                  >
                    <Toggle checked={s.requirePhotoEvidence} onChange={v => update({ requirePhotoEvidence: v })} />
                  </Row>
                )}
                <Row
                  label="Auto-Refund bei bestätigtem Verlust"
                  description="Wenn Carrier & Supplier den Verlust bestätigen, Refund automatisch auslösen — ohne Operator-Freigabe."
                  last
                >
                  <Toggle checked={s.autoRefund} onChange={v => update({ autoRefund: v })} />
                </Row>
              </Section>

              {/* 3. Benachrichtigungen */}
              <Section icon={Bell} title="Benachrichtigungen" description="Wann und wie dich Support Hero über kritische Cases informiert.">
                <Row
                  label="Digest"
                  description="Zusammenfassung offener Cases, SLA-Warnungen und Supplier-Antwortzeiten."
                >
                  <SegmentedControl
                    value={s.digest}
                    onChange={v => update({ digest: v })}
                    options={[
                      { value: 'off', label: 'Aus' },
                      { value: 'daily', label: 'Täglich' },
                      { value: 'weekly', label: 'Wöchentlich' },
                    ]}
                  />
                </Row>
                <Row
                  label="Alert-Kanal"
                  description="Wohin kritische Meldungen gehen (Stuck-Pakete, ausbleibende Antworten, Defekt ohne Foto)."
                  last
                >
                  <SegmentedControl
                    value={s.alertChannel}
                    onChange={v => update({ alertChannel: v })}
                    options={[
                      { value: 'inapp', label: 'In-App' },
                      { value: 'email', label: 'E-Mail' },
                      { value: 'whatsapp', label: 'WhatsApp' },
                    ]}
                  />
                </Row>
              </Section>

              {/* 4. Supplier-Defaults */}
              <Section icon={Clock} title="Supplier-Defaults" description="Fallback-Werte, wenn ein einzelner Lieferant keine eigenen Regeln hat.">
                <Row
                  label="Default-Kanal zum Supplier"
                  description="Wird genutzt, wenn der Supplier nicht explizit einen Kanal festgelegt hat."
                >
                  <SegmentedControl
                    value={s.defaultChannel}
                    onChange={v => update({ defaultChannel: v })}
                    options={[
                      { value: 'whatsapp', label: 'WhatsApp' },
                      { value: 'email', label: 'E-Mail' },
                    ]}
                  />
                </Row>
                <Row
                  label="Antwortzeit-SLA"
                  description="Nach dieser Zeit ohne Antwort wird der Case eskaliert bzw. der Reminder ausgelöst."
                  last
                >
                  <NumberStepper value={s.slaHours} min={1} max={72} suffix="h" onChange={v => update({ slaHours: v })} />
                </Row>
              </Section>

              {/* 5. Lieferanten-Kontakte */}
              <Section icon={Truck} title="Lieferanten-Kontakte" description="Die Personen und Gruppen, an die du aus dem Posteingang weiterleiten kannst.">
                {SUPPLIER_CONTACTS_DEMO.map((c, idx) => (
                  <SupplierContactRow key={c.id} c={c} last={idx === SUPPLIER_CONTACTS_DEMO.length - 1} />
                ))}
                <div style={{ padding: '12px 14px 2px' }}>
                  <GhostButton><Plus size={12} /> Kontakt hinzufügen</GhostButton>
                </div>
              </Section>

              {/* 6. Integrationen */}
              <Section icon={Plug} title="Integrationen" description="Verbundene Shops, Kanäle und Carrier.">
                {INTEGRATIONS.map((i, idx) => (
                  <IntegrationRow key={i.name} i={i} last={idx === INTEGRATIONS.length - 1} />
                ))}
              </Section>

              {/* 6. Templates */}
              <Section icon={FileText} title="Templates" description="Vorlagen für automatische E-Mails, WhatsApp-Nachrichten und Supplier-Briefings.">
                <Row label="E-Mail-Vorlagen" description="4 aktiv — für Kunden-Kommunikation (Verzögerung, Refund, Beweis-Anfrage)">
                  <GhostButton>Verwalten <ChevronRight size={12} /></GhostButton>
                </Row>
                <Row label="WhatsApp-Vorlagen" description="4 aktiv — für Supplier-Push und Kunden-Updates">
                  <GhostButton>Verwalten <ChevronRight size={12} /></GhostButton>
                </Row>
                <Row label="Supplier-Briefings" description="3 aktiv — strukturierte Case-Briefings für Supplier-Gruppen" last>
                  <GhostButton>Verwalten <ChevronRight size={12} /></GhostButton>
                </Row>
              </Section>

              {/* 7. Daten & Export */}
              <Section icon={Database} title="Daten & Export" description="Aufbewahrung und Export deiner Case-Daten.">
                <Row
                  label="Aufbewahrungsdauer"
                  description="Wie lange abgeschlossene Cases und Tracking-Logs gespeichert werden, bevor sie anonymisiert werden."
                >
                  <NumberStepper value={s.retentionMonths} min={3} max={60} suffix="Monate" onChange={v => update({ retentionMonths: v })} />
                </Row>
                <Row label="Daten exportieren" description="Alle Cases, Nachrichten und Flow-Runs als CSV/JSON herunterladen." last>
                  <GhostButton>Export starten</GhostButton>
                </Row>
              </Section>

              {/* Footer */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '14px 16px', marginTop: 4,
                background: 'rgba(100,92,255,0.04)',
                border: '1px solid rgba(100,92,255,0.15)',
                borderRadius: 10,
              }}>
                <Shield size={14} color="#645CFF" />
                <span style={{ fontSize: 12, color: '#475569' }}>
                  Änderungen werden sofort übernommen. Keine Speichern-Taste nötig.
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
