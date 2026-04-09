import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowLeft, Save } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import SOPList from '@/components/sop/SOPList';
import SOPAssistant from '@/components/sop/SOPAssistant';
import { Button } from '@/components/ui/button';

export default function SOPEditPage() {
  const [activeTab, setActiveTab] = useState('classic');
  const [showAssistant, setShowAssistant] = useState(false);
  const [sops, setSops] = useState([]);
  const [loading, setLoading] = useState(false);
  const [step1Percentage, setStep1Percentage] = useState(25);
  const [step2Percentage, setStep2Percentage] = useState(50);
  const [step3Percentage, setStep3Percentage] = useState(75);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const list = await base44.entities.SOP.list('-updated_date', 50);
        setSops(list || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      {/* Breadcrumb */}
      <div className="mb-4">
        <Link to={createPageUrl('AIAgentPage')} className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
          <ArrowLeft className="w-3 h-3" /> Zurück zum KI-Autopilot
        </Link>
      </div>

      {/* Header + Tabs */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-slate-900">SOPs</h1>
        <div className="flex gap-2">
          <Button variant={activeTab === 'classic' ? 'default' : 'outline'} onClick={() => setActiveTab('classic')}>SOPs (Klassisch)</Button>
          <Button variant={activeTab === 'refund' ? 'default' : 'outline'} onClick={() => setActiveTab('refund')}>Refund-Flow</Button>
        </div>
      </div>

      {activeTab === 'classic' ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Erstelle SOPs mit KI‑Assistent, aktiviere Auto‑Send und verwalte Keywords.</p>
            <Button className="bg-violet-600 hover:bg-violet-700" onClick={() => setShowAssistant(true)}>Neue SOP (Assistent)</Button>
          </div>
          <SOPList sops={sops} loading={loading} onEdit={() => {}} onDuplicate={() => {}} onArchive={() => {}} onTest={() => {}} />
        </div>
      ) : (
        <>
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">💰 Rückerstattung SOP</h1>
            <p className="text-sm text-slate-500">Passe die Vorlage an deine Bedürfnisse an</p>
          </div>
          {/* Main Content - 2 Spalten */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6">
            {/* LINKE SPALTE */}
            <div>
              {/* Card: Workflow mit Slidern */}
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-6">💶 Wie viel zurückerstatten?</h2>
                {/* Stufe 1 */}
                <div className="p-5 bg-slate-50 rounded-xl mb-4">
                  <div className="text-xs font-semibold text-slate-500 mb-1">STUFE 1</div>
                  <div className="text-xl font-bold text-slate-900 mb-4">{step1Percentage}% Refund</div>
                  <input type="range" min="0" max="100" value={step1Percentage} onChange={(e) => setStep1Percentage(Number(e.target.value))} className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
                  <div className="flex justify-between text-xs text-slate-500 mt-2"><span>0%</span><span>100%</span></div>
                  <div className="mt-4 text-sm text-slate-500">⤷ Wenn Kunde ablehnt → Weiter zu Stufe 2</div>
                </div>
                {/* Stufe 2 */}
                <div className="p-5 bg-slate-50 rounded-xl mb-4">
                  <div className="text-xs font-semibold text-slate-500 mb-1">STUFE 2</div>
                  <div className="text-xl font-bold text-slate-900 mb-4">{step2Percentage}% Refund</div>
                  <input type="range" min="0" max="100" value={step2Percentage} onChange={(e) => setStep2Percentage(Number(e.target.value))} className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
                  <div className="flex justify-between text-xs text-slate-500 mt-2"><span>0%</span><span>100%</span></div>
                  <div className="mt-4 text-sm text-slate-500">⤷ Wenn Kunde ablehnt → Weiter zu Stufe 3</div>
                </div>
                {/* Stufe 3 */}
                <div className="p-5 bg-slate-50 rounded-xl mb-4">
                  <div className="text-xs font-semibold text-slate-500 mb-1">STUFE 3</div>
                  <div className="text-xl font-bold text-slate-900 mb-4">{step3Percentage}% Refund</div>
                  <input type="range" min="0" max="100" value={step3Percentage} onChange={(e) => setStep3Percentage(Number(e.target.value))} className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
                  <div className="flex justify-between text-xs text-slate-500 mt-2"><span>0%</span><span>100%</span></div>
                  <div className="mt-4 text-sm text-slate-500">⤷ Wenn Kunde ablehnt → Weiter zu Stufe 4</div>
                </div>
                {/* Stufe 4 - Final */}
                <div className="p-5 bg-orange-50 border-2 border-dashed border-orange-400 rounded-xl">
                  <div className="text-xs font-semibold text-orange-500 mb-1">STUFE 4 (FINAL)</div>
                  <div className="text-base font-bold text-slate-900">100% Refund</div>
                </div>
              </div>
            </div>
            {/* RECHTE SPALTE - Live-Vorschau */}
            <div>
              <div className="sticky top-6 bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2"><span>👁️</span> Live-Vorschau</h3>
                <div className="text-xs font-semibold text-slate-500 mb-3">Stufe 1: {step1Percentage}% Angebot</div>
                <div className="p-4 bg-slate-50 rounded-lg text-sm leading-relaxed text-slate-700 mb-4 border border-slate-100">
                  Hallo Max,
                  <br/><br/>
                  aus Umweltschutzgründen bieten wir dir an:
                  <br/>
                  <strong>Behalte das Produkt und erhalte {step1Percentage}% zurück.</strong>
                  <br/><br/>
                  Einverstanden?
                </div>
                <button className="w-full py-3 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2">
                  <Save className="w-4 h-4" /> Speichern
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {showAssistant && (
        <SOPAssistant
          onComplete={async () => {
            setShowAssistant(false);
            const list = await base44.entities.SOP.list('-updated_date', 50);
            setSops(list || []);
          }}
          onCancel={() => setShowAssistant(false)}
        />
      )}
    </div>
  );
}