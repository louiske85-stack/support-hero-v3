import React, { useState } from 'react';
import { Plus, X, ChevronRight } from 'lucide-react';

const PRIO_OPTIONS = [
  { value: 'urgent', label: 'Urgent', color: '#EF4444' },
  { value: 'high', label: 'High', color: '#F59E0B' },
  { value: 'medium', label: 'Medium', color: '#645CFF' },
  { value: 'low', label: 'Low', color: '#94A3B8' },
];

const DEMO_RULES = [
  { id: '1', name: 'VIP Kunden (hoher CLTV)', description: 'Kunden mit CLTV > 500€', priority: 'high', conditions: [{ field: 'Shopify CLTV (€)', operator: '>', value: '500' }], logic: 'all' },
  { id: '2', name: 'Rückerstattung erwähnt', description: 'E-Mail enthält Rückerstattungs-Keywords', priority: 'urgent', conditions: [{ field: 'E-Mail Betreff', operator: 'enthält', value: 'Erstattung' }], logic: 'one' },
];

function RuleSlideOver({ rule, onClose }) {
  const [data, setData] = useState(rule || { name: '', description: '', priority: 'medium', logic: 'all', conditions: [{ field: '', operator: '>', value: '' }] });

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div onClick={onClose} className="absolute inset-0 bg-black/20" />
      <div className="relative w-[440px] bg-white h-full overflow-y-auto shadow-xl">
        <div className="sticky top-0 bg-white border-b border-border px-5 py-4 flex items-center justify-between z-10">
          <h3 className="text-[15px] font-semibold text-foreground m-0">{rule ? 'Regel bearbeiten' : 'Neue Regel'}</h3>
          <button onClick={onClose} className="p-1 bg-transparent border-0 cursor-pointer text-muted-foreground hover:text-foreground"><X size={16} /></button>
        </div>

        <div className="p-5 flex flex-col gap-5">
          <div>
            <label className="text-[12px] font-medium text-foreground block mb-1.5">Name</label>
            <input value={data.name} onChange={e => setData({ ...data, name: e.target.value })}
              className="w-full px-3 py-2 border border-border rounded-md text-[13px] outline-none focus:ring-1 focus:ring-ring bg-white" />
          </div>

          <div>
            <label className="text-[12px] font-medium text-foreground block mb-1.5">Beschreibung</label>
            <textarea value={data.description} onChange={e => setData({ ...data, description: e.target.value })}
              className="w-full min-h-[56px] px-3 py-2 border border-border rounded-md text-[13px] outline-none focus:ring-1 focus:ring-ring resize-y bg-white" />
          </div>

          <div>
            <label className="text-[12px] font-medium text-foreground block mb-1.5">Verknüpfung</label>
            <div className="flex gap-2">
              {[{ v: 'all', l: 'ALLE Bedingungen' }, { v: 'one', l: 'EINE Bedingung' }].map(o => (
                <button key={o.v} onClick={() => setData({ ...data, logic: o.v })}
                  className="px-3 py-1.5 text-[12px] font-medium rounded-md cursor-pointer border transition-colors"
                  style={{
                    background: data.logic === o.v ? '#645CFF' : 'white',
                    color: data.logic === o.v ? '#FFF' : '#64748B',
                    borderColor: data.logic === o.v ? '#645CFF' : '#E2E8F0',
                  }}>
                  {o.l}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[12px] font-medium text-foreground block mb-1.5">Bedingungen</label>
            {data.conditions.map((cond, i) => (
              <div key={i} className="grid gap-1.5 mb-1.5" style={{ gridTemplateColumns: '1fr 72px 1fr 24px' }}>
                <select value={cond.field} onChange={e => { const c = [...data.conditions]; c[i].field = e.target.value; setData({ ...data, conditions: c }); }}
                  className="px-2 py-1.5 border border-border rounded-md text-[12px] outline-none bg-white">
                  <option value="">Feld wählen</option>
                  <option value="Shopify CLTV (€)">Shopify CLTV (€)</option>
                  <option value="E-Mail Betreff">E-Mail Betreff</option>
                  <option value="Anzahl Bestellungen">Anzahl Bestellungen</option>
                  <option value="Kundentag">Kundentag</option>
                </select>
                <select value={cond.operator} onChange={e => { const c = [...data.conditions]; c[i].operator = e.target.value; setData({ ...data, conditions: c }); }}
                  className="px-2 py-1.5 border border-border rounded-md text-[12px] outline-none bg-white">
                  <option value=">">&gt;</option>
                  <option value="<">&lt;</option>
                  <option value="=">=</option>
                  <option value="enthält">enthält</option>
                </select>
                <input value={cond.value} onChange={e => { const c = [...data.conditions]; c[i].value = e.target.value; setData({ ...data, conditions: c }); }}
                  placeholder="Wert" className="px-2 py-1.5 border border-border rounded-md text-[12px] outline-none bg-white" />
                {data.conditions.length > 1 && (
                  <button onClick={() => setData({ ...data, conditions: data.conditions.filter((_, j) => j !== i) })}
                    className="bg-transparent border-0 cursor-pointer text-destructive p-0 flex items-center justify-center">
                    <X size={13} />
                  </button>
                )}
              </div>
            ))}
            <button onClick={() => setData({ ...data, conditions: [...data.conditions, { field: '', operator: '>', value: '' }] })}
              className="text-[12px] text-primary bg-transparent border-0 cursor-pointer p-0 mt-1 hover:underline">
              + Bedingung hinzufügen
            </button>
          </div>

          <div>
            <label className="text-[12px] font-medium text-foreground block mb-2">Ergebnis-Priorität</label>
            <div className="flex gap-2">
              {PRIO_OPTIONS.map(p => (
                <button key={p.value} onClick={() => setData({ ...data, priority: p.value })}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-md cursor-pointer border transition-colors"
                  style={{
                    background: data.priority === p.value ? p.color + '12' : 'white',
                    color: data.priority === p.value ? p.color : '#94A3B8',
                    borderColor: data.priority === p.value ? p.color + '40' : '#E2E8F0',
                  }}>
                  <span className="w-[6px] h-[6px] rounded-full flex-shrink-0" style={{ background: p.color }} />
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <button className="mt-2 w-full py-2 text-[13px] font-medium text-white bg-primary border-0 rounded-md cursor-pointer hover:opacity-90 transition-opacity">
            Regel speichern
          </button>
        </div>
      </div>
    </div>
  );
}

function RuleRow({ rule, onClick }) {
  const [hov, setHov] = useState(false);
  const prio = PRIO_OPTIONS.find(p => p.value === rule.priority);

  return (
    <div
      onClick={onClick}
      className="flex items-center gap-3 px-4 py-3 border-b border-border last:border-b-0 cursor-pointer transition-colors"
      style={{ background: hov ? '#FAFAFA' : 'transparent' }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      <div className="flex-1 min-w-0">
        <div className="text-[13px] font-medium text-foreground">{rule.name}</div>
        <div className="text-[12px] text-muted-foreground mt-0.5">{rule.description}</div>
      </div>
      <span
        className="flex items-center gap-1.5 text-[11px] font-semibold px-2 py-1 rounded flex-shrink-0"
        style={{ background: (prio?.color || '#94A3B8') + '12', color: prio?.color }}
      >
        <span className="w-[5px] h-[5px] rounded-full" style={{ background: prio?.color }} />
        {prio?.label}
      </span>
      <ChevronRight size={13} className="text-border flex-shrink-0" />
    </div>
  );
}

export default function PriorityRulesTab() {
  const [rules] = useState(DEMO_RULES);
  const [editRule, setEditRule] = useState(null);
  const [showSlide, setShowSlide] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-[12px] text-muted-foreground m-0">Regeln werden in Reihenfolge ausgewertet.</p>
        <button onClick={() => { setEditRule(null); setShowSlide(true); }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-white bg-primary border-0 rounded-md cursor-pointer hover:opacity-90 transition-opacity">
          <Plus size={13} /> Neue Regel
        </button>
      </div>

      <div className="border border-border rounded-lg bg-white overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-2 bg-muted/50 border-b border-border">
          <div className="flex-1 text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Regel</div>
          <div className="w-[80px] text-[11px] font-medium text-muted-foreground uppercase tracking-wide text-center">Priorität</div>
          <div className="w-[13px]" />
        </div>
        {rules.map(rule => (
          <RuleRow key={rule.id} rule={rule} onClick={() => { setEditRule(rule); setShowSlide(true); }} />
        ))}
      </div>

      {showSlide && <RuleSlideOver rule={editRule} onClose={() => setShowSlide(false)} />}
    </div>
  );
}