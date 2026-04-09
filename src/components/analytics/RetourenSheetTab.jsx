import React, { useState, useEffect } from 'react';
import { Search, Download, Package, TrendingUp, AlertTriangle } from 'lucide-react';

// Mock Produkt-Daten
const PRODUKTE_DATA = [
  {
    sku: 'SHO-004',
    name: 'Sneaker Classic',
    kategorie: 'Schuhe',
    bild: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&h=200&fit=crop',
    stats: {
      verkauft: 156,
      retourniert: 28,
      quote: 17.9,
      wertVerlust: 2519.72,
      trend: 'steigend',
      trendWert: 3.2,
    },
    gruende: [
      { grund: 'Größe passt nicht', anzahl: 11, prozent: 38, verlust: 989.89 },
      { grund: 'Unbequem', anzahl: 6, prozent: 20, verlust: 539.94 },
      { grund: 'Gefällt nicht', anzahl: 4, prozent: 13, verlust: 359.96 },
      { grund: 'Farbe anders als erwartet', anzahl: 3, prozent: 10, verlust: 269.97 },
      { grund: 'Qualität nicht wie beschrieben', anzahl: 2, prozent: 8, verlust: 179.98 },
      { grund: 'Defekt bei Lieferung', anzahl: 1, prozent: 5, verlust: 89.99 },
      { grund: 'Falscher Artikel geliefert', anzahl: 1, prozent: 5, verlust: 89.99 },
    ],
    problemVarianten: [
      { variante: 'Größe 42', quote: 22.1, anzahl: 9 },
      { variante: 'Weiß', quote: 19.5, anzahl: 7 },
    ],
  },
  {
    sku: 'JAC-002',
    name: 'Winterjacke Premium',
    kategorie: 'Jacken',
    bild: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=200&h=200&fit=crop',
    stats: {
      verkauft: 89,
      retourniert: 12,
      quote: 13.5,
      wertVerlust: 1799.88,
      trend: 'stabil',
      trendWert: 0,
    },
    gruende: [
      { grund: 'Defekt (Reißverschluss)', anzahl: 5, prozent: 42, verlust: 749.95 },
      { grund: 'Passt nicht', anzahl: 4, prozent: 33, verlust: 599.96 },
      { grund: 'Nicht warm genug', anzahl: 3, prozent: 25, verlust: 449.97 },
    ],
    problemVarianten: [
      { variante: 'Navy', quote: 18.0, anzahl: 5 },
    ],
  },
  {
    sku: 'TSH-001',
    name: 'Basic T-Shirt',
    kategorie: 'T-Shirts',
    bild: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200&h=200&fit=crop',
    stats: {
      verkauft: 245,
      retourniert: 32,
      quote: 13.1,
      wertVerlust: 958.68,
      trend: 'steigend',
      trendWert: 2.1,
    },
    gruende: [
      { grund: 'Größe passt nicht (zu klein)', anzahl: 18, prozent: 56, verlust: 539.82 },
      { grund: 'Farbe anders als erwartet', anzahl: 8, prozent: 25, verlust: 239.92 },
      { grund: 'Qualität', anzahl: 6, prozent: 19, verlust: 179.94 },
    ],
    problemVarianten: [
      { variante: 'XL', quote: 24.5, anzahl: 8 },
      { variante: 'Schwarz', quote: 18.2, anzahl: 6 },
    ],
  },
  {
    sku: 'CHI-003',
    name: 'Chino Hose',
    kategorie: 'Hosen',
    bild: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=200&h=200&fit=crop',
    stats: {
      verkauft: 98,
      retourniert: 8,
      quote: 8.2,
      wertVerlust: 479.92,
      trend: 'stabil',
      trendWert: 0,
    },
    gruende: [
      { grund: 'Falscher Artikel geliefert', anzahl: 4, prozent: 50, verlust: 239.96 },
      { grund: 'Größe passt nicht', anzahl: 3, prozent: 38, verlust: 179.97 },
      { grund: 'Farbe', anzahl: 1, prozent: 12, verlust: 59.99 },
    ],
    problemVarianten: [
      { variante: '32/32', quote: 12.5, anzahl: 3 },
    ],
  },
  {
    sku: 'PUL-005',
    name: 'Pullover Wool',
    kategorie: 'Pullover',
    bild: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=200&h=200&fit=crop',
    stats: {
      verkauft: 77,
      retourniert: 5,
      quote: 6.5,
      wertVerlust: 399.95,
      trend: 'fallend',
      trendWert: -1.2,
    },
    gruende: [
      { grund: 'Qualität', anzahl: 3, prozent: 60, verlust: 239.97 },
      { grund: 'Kratzt', anzahl: 2, prozent: 40, verlust: 159.98 },
    ],
    problemVarianten: [
      { variante: 'Grau', quote: 9.1, anzahl: 3 },
    ],
  },
];

// KPI Box Komponente
const KPIBox = ({ label, value, sublabel, valueColor }) => (
  <div className="bg-gray-50 rounded-xl p-4">
    <p className="text-xs text-gray-500 mb-1">{label}</p>
    <p className={`text-xl font-bold ${valueColor || 'text-gray-900'}`}>{value}</p>
    {sublabel && <p className="text-xs text-gray-400 mt-0.5">{sublabel}</p>}
  </div>
);

// Grund Zeile Komponente
const GrundZeile = ({ grund, rank }) => {
  const getBarColor = () => {
    if (rank === 1) return 'bg-violet-600';
    if (rank === 2) return 'bg-violet-500';
    if (rank === 3) return 'bg-violet-400';
    if (rank === 4) return 'bg-violet-300';
    return 'bg-gray-300';
  };
  
  const getBadgeStyle = () => {
    if (rank === 1) return 'bg-violet-100 text-violet-700 border-violet-200';
    if (rank === 2) return 'bg-violet-50 text-violet-600 border-violet-100';
    if (rank === 3) return 'bg-gray-100 text-gray-700 border-gray-200';
    return 'bg-gray-50 text-gray-500 border-gray-100';
  };
  
  return (
    <div className="flex items-start gap-4">
      <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold border flex-shrink-0 ${getBadgeStyle()}`}>
        {rank}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-900">{grund.grund}</span>
          <span className="text-sm font-bold text-gray-900">{grund.prozent}%</span>
        </div>
        
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-2">
          <div 
            className={`h-full rounded-full transition-all duration-300 ${getBarColor()}`}
            style={{ width: `${grund.prozent}%` }}
          />
        </div>
        
        <div className="flex items-center gap-3 text-xs text-gray-400">
          <span>{grund.anzahl} Retouren</span>
          <span className="w-1 h-1 rounded-full bg-gray-300" />
          <span>{grund.verlust.toFixed(2)} € Verlust</span>
        </div>
      </div>
    </div>
  );
};

// Produkt List Item Komponente
const ProduktListItem = ({ produkt, isSelected, onClick }) => {
  const topGrund = produkt.gruende[0];
  
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-4 py-4 transition-all duration-150 ${
        isSelected 
          ? 'bg-violet-50 border-l-4 border-l-violet-500' 
          : 'bg-white hover:bg-gray-50 border-l-4 border-l-transparent'
      }`}
    >
      <div className="flex gap-3">
        {/* Produktbild */}
        <div className={`w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 ${
          isSelected ? 'ring-2 ring-violet-500 ring-offset-2' : 'border border-gray-200'
        }`}>
          {produkt.bild ? (
            <img src={produkt.bild} alt={produkt.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gray-50 flex items-center justify-center">
              <Package className="w-5 h-5 text-gray-300" />
            </div>
          )}
        </div>
        
        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-1">
            <div>
              <p className={`text-sm font-semibold truncate ${isSelected ? 'text-violet-900' : 'text-gray-900'}`}>
                {produkt.name}
              </p>
              <p className="text-xs text-gray-400">{produkt.sku}</p>
            </div>
            <div className="text-right flex-shrink-0 ml-2">
              <p className={`text-sm font-bold ${
                produkt.stats.quote > 15 ? 'text-red-500' : 
                produkt.stats.quote > 10 ? 'text-amber-500' : 
                'text-emerald-500'
              }`}>
                {produkt.stats.quote}%
              </p>
              <p className="text-xs text-gray-400">{produkt.stats.retourniert} Ret.</p>
            </div>
          </div>
          
          {/* Mini Progress Bar */}
          <div className="flex items-center gap-2 mt-2">
            <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${isSelected ? 'bg-violet-500' : 'bg-violet-400'}`}
                style={{ width: `${topGrund.prozent}%` }}
              />
            </div>
            <span className="text-xs text-gray-400 truncate max-w-[50px]">
              {topGrund.grund.split(' ')[0]}
            </span>
          </div>
          
          {/* Trend Badge */}
          {produkt.stats.trend === 'steigend' && (
            <div className="inline-flex items-center gap-1 mt-2 px-2 py-0.5 bg-red-50 rounded-full">
              <TrendingUp className="w-3 h-3 text-red-500" />
              <span className="text-xs text-red-600 font-medium">+{produkt.stats.trendWert}%</span>
            </div>
          )}
        </div>
      </div>
    </button>
  );
};

// Produkt Liste Komponente
const ProduktListe = ({ produkte, selectedProdukt, onSelect, sortBy, onSortChange }) => (
  <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
    <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
      <span className="text-sm font-semibold text-gray-900">Produkte</span>
      <select
        value={sortBy}
        onChange={(e) => onSortChange(e.target.value)}
        className="text-xs text-gray-600 border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none"
      >
        <option value="quote">Nach Quote</option>
        <option value="anzahl">Nach Anzahl</option>
        <option value="verlust">Nach Verlust</option>
      </select>
    </div>
    
    <div className="divide-y divide-gray-100 max-h-[650px] overflow-y-auto">
      {produkte.map((produkt) => (
        <ProduktListItem 
          key={produkt.sku}
          produkt={produkt}
          isSelected={selectedProdukt?.sku === produkt.sku}
          onClick={() => onSelect(produkt)}
        />
      ))}
    </div>
  </div>
);

// Produkt Detail Komponente
const ProduktDetail = ({ produkt }) => (
  <div className="space-y-4">
    {/* Header Card */}
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          {/* Großes Produktbild */}
          <div className="w-16 h-16 rounded-xl border border-gray-200 overflow-hidden flex-shrink-0">
            {produkt.bild ? (
              <img src={produkt.bild} alt={produkt.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gray-50 flex items-center justify-center">
                <Package className="w-7 h-7 text-gray-300" />
              </div>
            )}
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">{produkt.name}</h2>
            <p className="text-sm text-gray-500">{produkt.sku} • {produkt.kategorie}</p>
          </div>
        </div>
        {produkt.stats.trend === 'steigend' && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 border border-red-100 text-red-600 rounded-full text-xs font-medium">
            <TrendingUp className="w-3.5 h-3.5" />
            Steigend
          </span>
        )}
      </div>
      
      <div className="grid grid-cols-4 gap-4">
        <KPIBox 
          label="Retourenquote" 
          value={`${produkt.stats.quote}%`} 
          valueColor={produkt.stats.quote > 15 ? 'text-red-500' : produkt.stats.quote > 10 ? 'text-amber-500' : 'text-violet-600'} 
        />
        <KPIBox 
          label="Retouren" 
          value={produkt.stats.retourniert} 
          sublabel={`von ${produkt.stats.verkauft} verkauft`} 
        />
        <KPIBox 
          label="Wertverlust" 
          value={`${produkt.stats.wertVerlust.toFixed(2)} €`} 
          valueColor="text-red-500" 
        />
        <KPIBox 
          label="Ø Warenwert" 
          value={`${(produkt.stats.wertVerlust / produkt.stats.retourniert).toFixed(2)} €`} 
        />
      </div>
    </div>
    
    {/* Rückgabegründe - ALLE anzeigen */}
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-sm font-bold text-gray-900">Rückgabegründe</h3>
        <span className="text-xs text-gray-400">{produkt.gruende.length} Gründe</span>
      </div>
      <div className="space-y-5">
        {produkt.gruende.map((grund, index) => (
          <GrundZeile key={index} grund={grund} rank={index + 1} />
        ))}
      </div>
    </div>
    
    {/* Problem-Varianten */}
    {produkt.problemVarianten.length > 0 && (
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-sm font-bold text-gray-900 mb-4">Problem-Varianten</h3>
        <div className="grid grid-cols-2 gap-3">
          {produkt.problemVarianten.map((variante, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-amber-50/50 border border-amber-100 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                </div>
                <span className="text-sm font-medium text-gray-900">{variante.variante}</span>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-amber-600">{variante.quote}%</p>
                <p className="text-xs text-gray-400">{variante.anzahl} Ret.</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
);

// Haupt-Komponente
export default function RetourenSheetTab() {
  const [selectedProdukt, setSelectedProdukt] = useState(null);
  const [sortBy, setSortBy] = useState('quote');
  const [searchQuery, setSearchQuery] = useState('');
  const [zeitraum, setZeitraum] = useState('30');
  
  // Sortieren
  const sortedProdukte = [...PRODUKTE_DATA]
    .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.sku.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'quote') return b.stats.quote - a.stats.quote;
      if (sortBy === 'anzahl') return b.stats.retourniert - a.stats.retourniert;
      if (sortBy === 'verlust') return b.stats.wertVerlust - a.stats.wertVerlust;
      return 0;
    });
  
  // Gesamt-Stats
  const gesamtStats = {
    retouren: PRODUKTE_DATA.reduce((sum, p) => sum + p.stats.retourniert, 0),
    volumen: PRODUKTE_DATA.reduce((sum, p) => sum + p.stats.wertVerlust, 0),
    verkauft: PRODUKTE_DATA.reduce((sum, p) => sum + p.stats.verkauft, 0),
  };
  const avgQuote = ((gesamtStats.retouren / gesamtStats.verkauft) * 100).toFixed(1);

  // Auto-select erstes Produkt
  useEffect(() => {
    if (!selectedProdukt && sortedProdukte.length > 0) {
      setSelectedProdukt(sortedProdukte[0]);
    }
  }, []);

  const handleExport = () => {
    const csv = [
      ['SKU', 'Produkt', 'Kategorie', 'Verkauft', 'Retouren', 'Quote', 'Verlust'].join(','),
      ...PRODUKTE_DATA.map(p => [
        p.sku, p.name, p.kategorie, p.stats.verkauft, p.stats.retourniert, `${p.stats.quote}%`, `${p.stats.wertVerlust.toFixed(2)}€`
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'retouren-produkte.csv';
    a.click();
  };

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Produkt suchen..."
              className="pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm w-64 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none transition-colors"
            />
          </div>
          <select 
            value={zeitraum}
            onChange={(e) => setZeitraum(e.target.value)}
            className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none"
          >
            <option value="7">Letzte 7 Tage</option>
            <option value="30">Letzte 30 Tage</option>
            <option value="90">Letzte 90 Tage</option>
          </select>
        </div>
        <button 
          onClick={handleExport}
          className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-medium transition-colors"
        >
          <Download className="w-4 h-4" />
          Exportieren
        </button>
      </div>
      
      {/* Gesamt Stats */}
      <div className="flex items-center gap-6 px-5 py-3 bg-white border border-gray-200 rounded-xl text-sm mb-4">
        <div className="flex items-center gap-2">
          <span className="text-gray-500">Produkte:</span>
          <span className="font-semibold text-gray-900">{PRODUKTE_DATA.length}</span>
        </div>
        <span className="w-px h-4 bg-gray-200" />
        <div className="flex items-center gap-2">
          <span className="text-gray-500">Retouren:</span>
          <span className="font-semibold text-gray-900">{gesamtStats.retouren}</span>
        </div>
        <span className="w-px h-4 bg-gray-200" />
        <div className="flex items-center gap-2">
          <span className="text-gray-500">Volumen:</span>
          <span className="font-semibold text-gray-900">{gesamtStats.volumen.toFixed(2)} €</span>
        </div>
        <span className="w-px h-4 bg-gray-200" />
        <div className="flex items-center gap-2">
          <span className="text-gray-500">Ø Quote:</span>
          <span className={`font-semibold ${parseFloat(avgQuote) > 10 ? 'text-amber-500' : 'text-violet-600'}`}>{avgQuote}%</span>
        </div>
      </div>
      
      {/* Main Content: 2 Spalten */}
      <div className="flex gap-6">
        {/* LEFT: Produkt-Liste */}
        <div className="w-96 flex-shrink-0">
          <ProduktListe 
            produkte={sortedProdukte}
            selectedProdukt={selectedProdukt}
            onSelect={setSelectedProdukt}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />
        </div>
        
        {/* RIGHT: Produkt-Detail */}
        <div className="flex-1">
          {selectedProdukt ? (
            <ProduktDetail produkt={selectedProdukt} />
          ) : (
            <div className="h-full flex items-center justify-center bg-white rounded-2xl border border-gray-200 min-h-[400px]">
              <div className="text-center text-gray-400">
                <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Wähle ein Produkt zur Analyse</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}