import React from 'react';
import { BarChart3, Clock, Users, MessageCircle, TrendingUp, Zap } from 'lucide-react';
import { Section } from './_shared.jsx';

export default function AnalyticsPlaceholderTab() {
  return (
    <Section
      title="Kommt bald"
      hint="Live-Chat Analytics wird modulübergreifend gebaut — Posteingang, Retouren und Live-Chat bekommen ein gemeinsames Dashboard."
      icon={BarChart3}
    >
      <div style={{
        padding: '18px 20px', borderRadius: 14,
        background: 'linear-gradient(135deg, #F8F7FC 0%, #FFFFFF 100%)',
        border: '1px solid rgba(100,92,255,0.18)',
        display: 'flex', alignItems: 'center', gap: 16,
      }}>
        <span style={{
          width: 48, height: 48, borderRadius: 12, flexShrink: 0,
          background: 'linear-gradient(135deg, #645CFF 0%, #4B42E6 100%)',
          color: '#FFFFFF',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 8px 20px -6px rgba(100,92,255,0.5)',
        }}>
          <BarChart3 size={22} strokeWidth={1.9} />
        </span>
        <div style={{ flex: 1 }}>
          <div style={{
            display: 'inline-block', padding: '2px 8px', borderRadius: 999,
            background: 'rgba(100,92,255,0.12)', color: '#645CFF',
            fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em',
            marginBottom: 6,
          }}>Kommt bald</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: '#0F172A', lineHeight: 1.3 }}>
            Live-Chat Analytics
          </div>
          <div style={{ fontSize: 13, color: '#64748B', marginTop: 3, lineHeight: 1.5 }}>
            Hier findest du bald alle Live-Chat-Metriken auf einen Blick — Volumen, Reaktionszeiten, CSAT, Campaign-Conversion und Agent-Performance.
          </div>
        </div>
      </div>

      <div>
        <div style={{ fontSize: 11, fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 14 }}>
          Was du erwarten kannst
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
          {[
            { Icon: MessageCircle, title: 'Chat-Volumen',       hint: 'Neue Conversations, Peak-Times, Channel-Split' },
            { Icon: Clock,          title: 'Antwortzeiten',       hint: 'First Response · Full Resolution · Peak/Low' },
            { Icon: Users,          title: 'Besucher & Agents',   hint: 'Online-Besucher-Trends, Agent-Workload, Schichten' },
            { Icon: TrendingUp,     title: 'CSAT & Conversion',   hint: 'Zufriedenheit, Chat-to-Order-Rate, Revenue' },
            { Icon: Zap,            title: 'Campaign-Wirkung',    hint: 'Welche Trigger holen Kunden zurück?' },
            { Icon: BarChart3,      title: 'Self-Service-Quote',  hint: 'Wie oft löst die Knowledge-Base ohne Agent?' },
          ].map((f, i) => (
            <div
              key={i}
              className="sh-smooth"
              style={{
                padding: '14px 16px', borderRadius: 10,
                border: '1px solid #E5E7EB', background: '#FFFFFF',
                display: 'flex', alignItems: 'flex-start', gap: 12,
              }}
            >
              <span style={{
                width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                background: '#F1F5F9', color: '#475569',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <f.Icon size={15} strokeWidth={1.9} />
              </span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 2 }}>{f.title}</div>
                <div style={{ fontSize: 11.5, color: '#94A3B8', lineHeight: 1.45 }}>{f.hint}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{
        padding: '12px 16px', borderRadius: 10,
        background: '#FAFBFC', border: '1px solid #F1F5F9',
        fontSize: 12, color: '#64748B', lineHeight: 1.5, textAlign: 'center',
      }}>
        Analytics wird modulübergreifend gebaut — alle Support-Hero-Bereiche (Posteingang, Retouren, Live-Chat, Flows) bekommen ein gemeinsames Dashboard-System.
      </div>
    </Section>
  );
}
