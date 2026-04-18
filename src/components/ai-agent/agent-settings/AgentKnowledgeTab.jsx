import React, { useState, useEffect } from 'react';
import { BookOpen, ArrowRight, FileText, HelpCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';

const card = { background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, padding: '24px', marginBottom: 16 };

export default function AgentKnowledgeTab() {
  const [stats, setStats] = useState({ sources: 0, qaPairs: 0, products: 0 });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const [sources, products] = await Promise.all([
        base44.entities.KnowledgeSource.filter({ status: 'Aktiv' }),
        base44.entities.ShopifyProduct.filter({ deleted_in_shopify: false }),
      ]);
      const totalQa = sources.reduce((sum, s) => sum + (s.qa_pairs?.length || 0), 0);
      setStats({ sources: sources.length, qaPairs: totalQa, products: products.length });
      setLoading(false);
    })();
  }, []);

  const statItems = [
    { label: 'Wissensquellen', value: stats.sources, icon: FileText, color: '#645CFF' },
    { label: 'Frage-Antwort Paare', value: stats.qaPairs, icon: HelpCircle, color: '#10B981' },
    { label: 'Shopify Produkte', value: stats.products, icon: BookOpen, color: '#F59E0B' },
  ];

  return (
    <div>
      <div style={card}>
        <h3 style={{ fontSize: 15, fontWeight: 600, color: '#0F172A', marginBottom: 4 }}>Wissensdatenbank</h3>
        <p style={{ fontSize: 13, color: '#64748B', marginBottom: 20, lineHeight: 1.6 }}>
          Der Agent nutzt deine Wissensdatenbank, um Kundenfragen präzise zu beantworten. Verwalte Quellen, Q&As und Produktinformationen zentral.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
          {statItems.map(s => (
            <div key={s.label} style={{
              padding: '16px', background: '#F8FAFC', borderRadius: 8, border: '1px solid #F1F5F9',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <s.icon size={16} color={s.color} />
                <span style={{ fontSize: 12, color: '#64748B' }}>{s.label}</span>
              </div>
              <span style={{ fontSize: 24, fontWeight: 700, color: '#0F172A' }}>
                {loading ? '—' : s.value}
              </span>
            </div>
          ))}
        </div>

        <button onClick={() => navigate('/AIAgentPage?wissenTab=sources')}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px',
            fontSize: 13, fontWeight: 500, color: '#645CFF', background: '#FFF',
            border: '1px solid #645CFF', borderRadius: 6, cursor: 'pointer',
          }}>
          Zur Wissensdatenbank <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}