import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { cn } from '@/lib/utils';

export default function CustomerPanel({ email, workspace }) {
  const [activeTab, setActiveTab] = useState('orders');

  // Fetch order context if order_id exists
  const { data: orderContext } = useQuery({
    queryKey: ['order-context', email?.order_id],
    queryFn: async () => {
      if (!email?.order_id) return null;
      try {
        // Fetch order from ShopifyContext or OrderContext
        const orders = await base44.entities.EmailMessage.filter(
          { id: email.id },
          null,
          1
        );
        return orders[0]?.order_context;
      } catch (e) {
        console.error('Error fetching order:', e);
        return null;
      }
    },
    enabled: !!email?.order_id,
  });

  // Kurzfassung aus Kunden-E-Mails (Stichpunkte)
  const { data: customerSummary, isLoading: loadingSummary } = useQuery({
    queryKey: ['customer-summary', email?.from_email],
    queryFn: async () => {
      if (!email?.from_email) return [];
      const emails = await base44.entities.EmailMessage.filter(
        { from_email: email.from_email },
        '-received_at',
        8
      );
      const text = emails.map(m => `Betreff: ${m.subject || ''}\nNachricht:\n${(m.body_plain || m.body_html || '').slice(0, 1500)}`).join('\n\n---\n\n');
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Fasse prägnant in 3-6 Stichpunkten zusammen, was der Kunde aktuell möchte. Antworte auf Deutsch, nur eine Liste von Punkten, ohne Einleitung oder Schluss. Wenn unklar, formuliere neutrale Punkte.\n\nE-Mails:\n${text}`,
        response_json_schema: {
          type: 'object',
          properties: { bullets: { type: 'array', items: { type: 'string' } } },
          required: ['bullets']
        }
      });
      if (Array.isArray(result?.bullets)) return result.bullets.slice(0, 6);
      if (typeof result === 'string') {
        return result.split('\n').map(s => s.replace(/^[-•]\s*/, '').trim()).filter(Boolean).slice(0, 6);
      }
      return [];
    },
    staleTime: 60_000,
  });


  return (
    <div className="w-full bg-slate-50/80 border-l border-slate-200 backdrop-blur-sm flex flex-col h-full overflow-hidden">
      {/* HEADER */}
      <div className="px-3 py-2 border-b border-slate-200 bg-white flex-shrink-0">
        <h3 className="text-xs font-semibold text-slate-900">Kundeninfos</h3>
      </div>

      {/* CONTENT */}
      <div className="p-2 flex flex-col gap-2 overflow-hidden flex-1">
        {/* KUNDEN-KPI */}
        <div className="bg-white rounded border border-slate-200 p-2 flex-shrink-0">
          <div className="space-y-1 text-[10px]">
            <div className="flex justify-between"><span className="text-slate-500">Email</span><span className="text-slate-900 truncate max-w-[100px]">{email.from_email}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Lifetime Value</span><span className="text-slate-900 font-semibold">€62.80</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Bestellungen</span><span className="text-violet-600 font-semibold">3</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Kunde seit</span><span className="text-slate-900">DTI-2303</span></div>
          </div>
        </div>

        {/* KURZFASSUNG */}
        <div className="bg-white rounded border border-slate-200 p-2 flex-shrink-0">
          <p className="font-medium text-slate-900 text-[10px] mb-1">Kurzfassung</p>
          {loadingSummary ? (
            <p className="text-slate-400 text-[10px]">Lade…</p>
          ) : (customerSummary && customerSummary.length > 0 ? (
            <ul className="text-[10px] text-slate-600 space-y-0.5">
              {customerSummary.slice(0, 3).map((point, idx) => (
                <li key={idx} className="flex items-start gap-1"><span className="text-slate-400">•</span><span className="line-clamp-2">{point}</span></li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-500 text-[10px]">Keine Zusammenfassung.</p>
          ))}
        </div>

        {/* TABS */}
        <div className="flex gap-1.5 flex-shrink-0">
          <button onClick={() => setActiveTab('orders')} className={cn('flex-1 h-6 px-2 rounded text-[10px] font-medium transition', activeTab==='orders' ? 'bg-violet-600 text-white' : 'bg-white border border-slate-200 text-slate-700')}>Bestellungen</button>
          <button onClick={() => setActiveTab('returns')} className={cn('flex-1 h-6 px-2 rounded text-[10px] font-medium transition', activeTab==='returns' ? 'bg-violet-600 text-white' : 'bg-white border border-slate-200 text-slate-700')}>Retouren</button>
        </div>

        {/* ORDER CARD */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded border border-slate-200 p-2 flex-shrink-0">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-1.5">
                <img src="https://www.shopify.com/favicon.ico" alt="Shopify" className="w-3 h-3" />
                <span className="font-medium text-[11px]">#654425</span>
              </div>
              <div className="text-right">
                <p className="font-semibold text-[11px]">€62.80</p>
                <p className="text-[9px] text-slate-400">Jan 2025</p>
              </div>
            </div>
            <div className="flex gap-1 mb-1">
              <span className="px-1.5 py-0.5 bg-green-100 text-green-700 rounded text-[9px] font-medium">Bezahlt</span>
              <span className="px-1.5 py-0.5 bg-amber-100 text-amber-700 rounded text-[9px] font-medium">Versendet</span>
            </div>
            <div className="flex gap-2 text-[10px]">
              <button className="text-slate-600 hover:underline">Refund</button>
              <button className="text-red-600 hover:underline">Cancel</button>
            </div>
          </div>
        )}

        {/* BESTELLINFO */}
        <div className="bg-white rounded border border-slate-200 p-2 flex-shrink-0">
          <p className="font-medium text-slate-900 text-[10px] mb-1">Bestellinformation</p>
          <div className="text-[10px] text-slate-600 space-y-0.5">
            <p>Shirt (Größe L) • #654</p>
            <p>Versand €6.00</p>
          </div>
        </div>
      </div>
    </div>
  );
}