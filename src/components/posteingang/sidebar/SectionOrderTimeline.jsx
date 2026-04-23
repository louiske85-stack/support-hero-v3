import React from 'react';
import { Clock, CheckCircle2, CreditCard, Package, Truck, MapPin } from 'lucide-react';
import AccordionSection from './AccordionSection';

// Default-Events für Mock/Demo — später aus echtem Order-State mappen
const DEFAULT_EVENTS = [
  { key: 'placed',    label: 'Bestellung eingegangen', icon: CheckCircle2, time: 'Do · 12. März · 14:32', done: true },
  { key: 'confirmed', label: 'Bestellung bestätigt',   icon: CheckCircle2, time: 'Do · 12. März · 14:33', done: true },
  { key: 'paid',      label: 'Zahlung eingegangen',    icon: CreditCard,   time: 'Do · 12. März · 14:35', done: true },
  { key: 'fulfilled', label: 'Kommissioniert',         icon: Package,      time: 'Fr · 13. März · 09:12', done: true },
  { key: 'shipped',   label: 'Versandt',               icon: Truck,        time: 'Fr · 13. März · 16:48', done: true, detail: 'DHL · Tracking 1Z999AA10…' },
  { key: 'delivered', label: 'Zugestellt',             icon: MapPin,       time: 'Voraussichtlich Mo · 16. März', done: false },
];

export default function SectionOrderTimeline({ conversation, events = DEFAULT_EVENTS }) {
  const orderNr = conversation?.subject?.match(/#(\d+)/)?.[1] || '4821';
  const lastDone = events.slice().reverse().find(e => e.done);

  return (
    <AccordionSection title="Bestell-Timeline" icon={Clock}>
      <div style={{ fontSize: 11, color: '#94A3B8', marginBottom: 10, fontWeight: 500 }}>
        #DEMO-{orderNr}
      </div>

      <div style={{ position: 'relative', paddingLeft: 4 }}>
        {/* vertikale Linie */}
        <div style={{
          position: 'absolute', left: 8, top: 10, bottom: 10,
          width: 1, background: '#E2E8F0',
        }} />

        {events.map((ev) => {
          const Icon = ev.icon;
          return (
            <div key={ev.key} style={{
              position: 'relative',
              display: 'flex', alignItems: 'flex-start', gap: 10,
              paddingBottom: 12,
            }}>
              <span style={{
                position: 'relative', zIndex: 1,
                width: 18, height: 18, borderRadius: '50%', flexShrink: 0,
                background: ev.done ? '#645CFF' : '#FFFFFF',
                border: ev.done ? 'none' : '1.5px dashed #CBD5E1',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {ev.done && <Icon size={9} color="#FFFFFF" strokeWidth={2.5} />}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontSize: 12.5, fontWeight: ev.done ? 500 : 400,
                  color: ev.done ? '#0F172A' : '#94A3B8',
                  lineHeight: 1.3,
                }}>{ev.label}</div>
                <div style={{
                  fontSize: 11, color: ev.done ? '#64748B' : '#94A3B8',
                  marginTop: 2, fontVariantNumeric: 'tabular-nums',
                }}>{ev.time}</div>
                {ev.detail && ev.done && (
                  <div style={{ fontSize: 11, color: '#475569', marginTop: 3 }}>{ev.detail}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </AccordionSection>
  );
}
