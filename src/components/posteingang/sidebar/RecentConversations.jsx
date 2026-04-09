import React from 'react';
import { MessageSquare } from 'lucide-react';
import AccordionSection from './AccordionSection';

export default function RecentConversations() {
  // TODO: fetch last 3 tickets from same customer
  const items = [];

  return (
    <AccordionSection title="Letzte Konversationen" icon={MessageSquare}>
      {items.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '12px 0', gap: 4 }}>
          <MessageSquare size={24} color="#CBD5E1" strokeWidth={1.5} />
          <span style={{ fontSize: 12, color: '#94A3B8' }}>Keine weiteren Konversationen</span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {items.map((item, i) => (
            <div
              key={i}
              style={{
                padding: '8px 10px', borderRadius: 8, background: '#F8FAFC',
                cursor: 'pointer', transition: 'background 100ms',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#F1F5F9'}
              onMouseLeave={e => e.currentTarget.style.background = '#F8FAFC'}
            >
              <div style={{ fontSize: 12, fontWeight: 500, color: '#1E293B', marginBottom: 2 }}>{item.subject}</div>
              <div style={{ fontSize: 11, color: '#94A3B8' }}>{item.date}</div>
            </div>
          ))}
        </div>
      )}
    </AccordionSection>
  );
}