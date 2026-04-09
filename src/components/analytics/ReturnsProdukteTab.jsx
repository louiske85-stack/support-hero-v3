import React from 'react';
import { Search, Package, AlertCircle, Lightbulb } from 'lucide-react';

const ProduktDetail = ({ produkt }) => (
  <div className="flex-1 space-y-6">
    {/* Header Card */}
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">{produkt.name}</h2>
          <p className="text-sm text-gray-500">{produkt.sku} • {produkt.kategorie}</p>
        </div>
        <div className={`px-4 py-2 rounded-xl text-lg font-bold ${
          produkt.retourenQuote > 15 
            ? 'bg-red-100 text-red-700' 
            : produkt.retourenQuote > 10 
              ? 'bg-amber-100 text-amber-700'
              : 'bg-emerald-100 text-emerald-700'
        }`}>
          {produkt.retourenQuote}% Retourenquote
        </div>
      </div>
      
      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-gray-50 rounded-xl">
          <p className="text-xs text-gray-500 mb-1">Verkauft</p>
          <p className="text-xl font-bold text-gray-900">{produkt.verkauft}</p>
        </div>
        <div className="p-4 bg-gray-50 rounded-xl">
          <p className="text-xs text-gray-500 mb-1">Retourniert</p>
          <p className="text-xl font-bold text-red-600">{produkt.retourniert}</p>
        </div>
        <div className="p-4 bg-gray-50 rounded-xl">
          <p className="text-xs text-gray-500 mb-1">Wertverlust</p>
          <p className="text-xl font-bold text-gray-900">{produkt.wertVerlust.toFixed(2)} €</p>
        </div>
        <div className="p-4 bg-gray-50 rounded-xl">
          <p className="text-xs text-gray-500 mb-1">Trend</p>
          <p className={`text-xl font-bold ${produkt.trend === 'steigend' ? 'text-red-600' : 'text-emerald-600'}`}>
            {produkt.trend === 'steigend' ? '↑ Steigend' : '→ Stabil'}
          </p>
        </div>
      </div>
    </div>
    
    {/* Rückgabegründe */}
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <h3 className="text-base font-bold text-gray-900 mb-4">Rückgabegründe</h3>
      <div className="space-y-3">
        {produkt.hauptgruende.map((grund, i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="w-8 text-right">
              <span className="text-sm font-bold text-gray-900">{grund.prozent}%</span>
            </div>
            <div className="flex-1">
              <div className="h-8 bg-gray-100 rounded-lg overflow-hidden relative">
                <div 
                  className={`h-full rounded-lg ${
                    i === 0 ? 'bg-violet-500' : i === 1 ? 'bg-violet-400' : 'bg-violet-300'
                  }`}
                  style={{ width: `${grund.prozent}%` }}
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-700">
                  {grund.grund}
                </span>
              </div>
            </div>
            <span className="text-sm text-gray-500 w-16 text-right">{grund.anzahl}x</span>
          </div>
        ))}
      </div>
    </div>
    
    {/* Problematische Varianten */}
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <h3 className="text-base font-bold text-gray-900 mb-4">Problematische Varianten</h3>
      <div className="space-y-3">
        {produkt.variantenProbleme.map((v, i) => (
          <div key={i} className="flex items-center justify-between p-4 bg-red-50 border border-red-100 rounded-xl">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <div>
                <p className="text-sm font-semibold text-gray-900">Variante: {v.variante}</p>
                <p className="text-xs text-gray-600">{v.problem}</p>
              </div>
            </div>
            <span className="px-3 py-1 bg-red-100 text-red-700 rounded-lg text-sm font-bold">
              {v.quote}% Quote
            </span>
          </div>
        ))}
      </div>
    </div>
    
    {/* Empfehlungen */}
    <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl border border-emerald-200 p-6">
      <div className="flex items-center gap-3 mb-4">
        <Lightbulb className="w-5 h-5 text-emerald-600" />
        <h3 className="text-base font-bold text-gray-900">Empfehlungen zur Verbesserung</h3>
      </div>
      <div className="space-y-3">
        {produkt.empfehlungen.map((emp, i) => (
          <div key={i} className="flex items-start gap-3 p-3 bg-white rounded-xl">
            <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-xs font-bold text-emerald-700">{i + 1}</span>
            </div>
            <p className="text-sm text-gray-700">{emp}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default function ReturnsProdukteTab({ produktAnalyse, selectedProdukt, setSelectedProdukt }) {
  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Produkt-Liste */}
      <div className="w-full lg:w-96 flex-shrink-0 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Produkt suchen..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none"
          />
        </div>
        
        {/* Produkt Cards */}
        <div className="space-y-3">
          {produktAnalyse.map((produkt) => (
            <button
              key={produkt.sku}
              onClick={() => setSelectedProdukt(produkt)}
              className={`w-full text-left p-4 rounded-xl border-2 transition-colors ${
                selectedProdukt?.sku === produkt.sku
                  ? 'border-violet-500 bg-violet-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{produkt.name}</p>
                  <p className="text-xs text-gray-500">{produkt.sku} • {produkt.kategorie}</p>
                </div>
                <div className={`px-2 py-1 rounded-lg text-xs font-bold ${
                  produkt.retourenQuote > 15 
                    ? 'bg-red-100 text-red-700' 
                    : produkt.retourenQuote > 10 
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-emerald-100 text-emerald-700'
                }`}>
                  {produkt.retourenQuote}%
                </div>
              </div>
              
              {/* Mini Stats */}
              <div className="flex items-center gap-4 text-xs text-gray-500">
                <span>{produkt.retourniert} Retouren</span>
                <span>•</span>
                <span>{produkt.verkauft} verkauft</span>
                <span>•</span>
                <span className={produkt.trend === 'steigend' ? 'text-red-600' : 'text-gray-500'}>
                  {produkt.trend === 'steigend' ? '↑ Steigend' : '→ Stabil'}
                </span>
              </div>
              
              {/* Top Grund */}
              <div className="mt-3 flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-violet-500 rounded-full"
                    style={{ width: `${produkt.hauptgruende[0]?.prozent || 0}%` }}
                  />
                </div>
                <span className="text-xs text-gray-600 truncate max-w-[120px]">
                  {produkt.hauptgruende[0]?.grund}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
      
      {/* Produkt Detail */}
      {selectedProdukt ? (
        <ProduktDetail produkt={selectedProdukt} />
      ) : (
        <div className="flex-1 bg-white rounded-2xl border border-gray-200 flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Wähle ein Produkt zur Analyse</p>
          </div>
        </div>
      )}
    </div>
  );
}