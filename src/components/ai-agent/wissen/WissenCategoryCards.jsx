import React, { useState } from 'react';
import { Globe, FileText, Sparkles } from 'lucide-react';

const card = {
  background: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: 12,
  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
  padding: 20,
  flex: 1,
  minWidth: 0,
  cursor: 'pointer',
  transition: 'box-shadow 120ms, border-color 120ms',
};

const categories = [
  {
    icon: Globe, iconBg: '#EEF2FF', iconColor: '#645CFF',
    title: 'Webseiten',
    desc: 'Lass deinen Agent automatisch von deiner Website lernen.',
    stat: '5 Seiten aktiv', statType: 'active',
    link: 'Verwalten →',
  },
  {
    icon: FileText, iconBg: '#F0F9FF', iconColor: '#3B82F6',
    title: 'Dokumente & F&A',
    desc: 'PDFs hochladen oder eigene Fragen und Antworten eintragen.',
    stat: '5 Einträge aktiv', statType: 'active',
    link: 'Verwalten →',
  },
  {
    icon: Sparkles, iconBg: '#FFFBEB', iconColor: '#F59E0B',
    title: 'Vorschläge',
    desc: 'Unbeantwortete Kundenfragen — prüfe und übernimm die Antworten.',
    stat: '3 offen', statType: 'badge',
    link: 'Prüfen →',
  },
];

function CategoryCard({ icon: Icon, iconBg, iconColor, title, desc, stat, statType, link }) {
  const [h, setH] = useState(false);
  return (
    <div
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        ...card,
        borderColor: h ? '#CBD5E1' : '#E2E8F0',
        boxShadow: h ? '0 2px 8px rgba(0,0,0,0.06)' : card.boxShadow,
      }}
    >
      {/* Icon */}
      <div style={{
        width: 40, height: 40, borderRadius: '50%', background: iconBg,
        display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14,
      }}>
        <Icon size={20} style={{ color: iconColor }} />
      </div>

      <div style={{ fontSize: 15, fontWeight: 600, color: '#1E293B', marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 13, color: '#64748B', lineHeight: 1.45, marginBottom: 14 }}>{desc}</div>

      {/* Stat */}
      <div style={{ marginBottom: 14 }}>
        {statType === 'active' ? (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#64748B' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E', flexShrink: 0 }} />
            {stat}
          </span>
        ) : (
          <span style={{
            display: 'inline-block', background: '#FEF3C7', color: '#F59E0B',
            fontSize: 11, fontWeight: 500, padding: '2px 8px', borderRadius: 4,
          }}>
            {stat}
          </span>
        )}
      </div>

      {/* Link */}
      <span style={{ fontSize: 13, fontWeight: 500, color: '#645CFF' }}>{link}</span>
    </div>
  );
}

export default function WissenCategoryCards() {
  return (
    <div style={{ display: 'flex', gap: 16, marginBottom: 8 }}>
      {categories.map((c, i) => <CategoryCard key={i} {...c} />)}
    </div>
  );
}