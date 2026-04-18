import React, { useState } from 'react';
import {
  Download,
  Columns3,
  Search,
  Package,
  ChevronDown,
  AlertCircle,
  MoreHorizontal,
  TrendingUp,
  TrendingDown,
  Info,
  RotateCcw,
  Euro,
  CheckCircle2,
  Clock,
  HelpCircle,
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// KPI Card — ausdrucksstärker, mit Icon, Trend und Erklärung
const KpiCard = ({ icon: Icon, iconBg, iconColor, label, value, trend, trendDir, hint }) => (
  <div className="group bg-white rounded-xl border border-gray-200 p-5 hover:border-gray-300 hover:shadow-sm transition-all">
    <div className="flex items-start justify-between mb-4">
      <div className={`w-10 h-10 rounded-lg ${iconBg} flex items-center justify-center flex-shrink-0`}>
        <Icon className={`w-5 h-5 ${iconColor}`} />
      </div>
      {trend && (
        <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-md ${
          trendDir === 'up' ? 'text-rose-700 bg-rose-50' :
          trendDir === 'down' ? 'text-emerald-700 bg-emerald-50' :
          'text-gray-600 bg-gray-50'
        }`}>
          {trendDir === 'up' ? <TrendingUp className="w-3 h-3" /> : trendDir === 'down' ? <TrendingDown className="w-3 h-3" /> : null}
          {trend}
        </span>
      )}
    </div>
    <div className="flex items-center gap-1.5 mb-1">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
      {hint && (
        <span title={hint} className="text-gray-300 hover:text-gray-500 cursor-help">
          <HelpCircle className="w-3 h-3" />
        </span>
      )}
    </div>
    <p className="text-2xl font-bold text-gray-900 tabular-nums leading-tight">{value}</p>
  </div>
);

// Grund Item
const GrundItem = ({ grund, prozent, anzahl, color }) => {
  const barColors = {
    violet: 'bg-violet-500',
    red: 'bg-red-500',
    amber: 'bg-amber-500',
    blue: 'bg-blue-500',
    gray: 'bg-gray-400',
  };
  
  return (
    <div className="flex-1 text-center">
      <p className="text-2xl font-bold text-gray-900">{prozent}%</p>
      <p className="text-xs text-gray-600 mb-2">{grund}</p>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full ${barColors[color]} rounded-full`} style={{ width: `${prozent}%` }} />
      </div>
      <p className="text-xs text-gray-400 mt-1">{anzahl} Retouren</p>
    </div>
  );
};

// Top Produkt Item
const TopProduktItem = ({ produkt, rank }) => (
  <div className="flex items-center gap-3">
    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
      rank === 1 ? 'bg-red-100 text-red-600' : 
      rank === 2 ? 'bg-amber-100 text-amber-600' : 
      'bg-gray-100 text-gray-600'
    }`}>
      {rank}
    </span>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-gray-900 truncate">{produkt.name}</p>
      <p className="text-xs text-gray-500">{produkt.gruende[0]?.grund}</p>
    </div>
    <div className="text-right">
      <p className={`text-sm font-bold ${
        produkt.quote > 15 ? 'text-red-600' : 
        produkt.quote > 10 ? 'text-amber-600' : 
        'text-gray-900'
      }`}>
        {produkt.quote}%
      </p>
      <p className="text-xs text-gray-400">{produkt.retouren} Ret.</p>
    </div>
  </div>
);

// Produkt Zeile (Expandierbar)
const ProduktZeile = ({ produkt, expanded, onToggle }) => (
  <div>
    <button 
      onClick={onToggle}
      className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
    >
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
          <Package className="w-5 h-5 text-gray-500" />
        </div>
        <div className="text-left">
          <p className="text-sm font-semibold text-gray-900">{produkt.name}</p>
          <p className="text-xs text-gray-500">{produkt.sku} • {produkt.kategorie}</p>
        </div>
      </div>
      
      <div className="flex items-center gap-8">
        <div className="text-center">
          <p className="text-sm font-bold text-gray-900">{produkt.retouren}</p>
          <p className="text-xs text-gray-400">Retouren</p>
        </div>
        <div className="text-center">
          <p className="text-sm font-bold text-gray-900">{produkt.verkauft}</p>
          <p className="text-xs text-gray-400">Verkauft</p>
        </div>
        <div className="text-center">
          <p className={`text-sm font-bold ${
            produkt.quote > 15 ? 'text-red-600' : 
            produkt.quote > 10 ? 'text-amber-600' : 
            'text-emerald-600'
          }`}>
            {produkt.quote}%
          </p>
          <p className="text-xs text-gray-400">Quote</p>
        </div>
        <div className="text-center w-16">
          <p className={`text-xs font-medium ${
            produkt.trend === 'steigend' ? 'text-red-600' : 'text-gray-500'
          }`}>
            {produkt.trend === 'steigend' ? '↑ Steigend' : '→ Stabil'}
          </p>
        </div>
        <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </div>
    </button>
    
    {expanded && (
      <div className="px-5 pb-5 pt-0">
        <div className="ml-14 grid grid-cols-3 gap-6 p-4 bg-gray-50 rounded-xl">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Rückgabegründe</p>
            <div className="space-y-2">
              {produkt.gruende.map((g, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-violet-500 rounded-full" style={{ width: `${g.prozent}%` }} />
                  </div>
                  <span className="text-xs text-gray-600 truncate">{g.grund}</span>
                  <span className="text-xs text-gray-400 ml-auto">{g.prozent}%</span>
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Problematische Varianten</p>
            <div className="space-y-2">
              {produkt.topVarianten.map((v, i) => (
                <div key={i} className="flex items-center gap-2">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                  <span className="text-xs text-gray-700">{v}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Wertverlust</p>
            <p className="text-xl font-bold text-red-600">{produkt.wertVerlust.toFixed(2)} €</p>
            <p className="text-xs text-gray-500">in den letzten 30 Tagen</p>
          </div>
        </div>
      </div>
    )}
  </div>
);

// Retouren Tabelle
const RetourenTabelle = ({ retouren }) => {
  const statusBadge = (status) => {
    const styles = {
      genehmigt: 'bg-emerald-100 text-emerald-700',
      offen: 'bg-amber-100 text-amber-700',
      abgeschlossen: 'bg-gray-100 text-gray-600',
    };
    const dots = {
      genehmigt: 'bg-emerald-500',
      offen: 'bg-amber-500',
      abgeschlossen: 'bg-gray-400',
    };
    
    return (
      <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium ${styles[status] || styles.offen}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${dots[status] || dots.offen}`} />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };
  
  const entscheidungText = (entscheidung) => {
    if (!entscheidung) return <span className="text-gray-400">—</span>;
    const colors = {
      Erstattung: 'text-violet-600',
      Umtausch: 'text-blue-600',
      Gutschrift: 'text-emerald-600',
      Behalten: 'text-amber-600',
    };
    return <span className={`font-medium ${colors[entscheidung] || 'text-gray-600'}`}>{entscheidung}</span>;
  };
  
  return (
    <table className="w-full">
      <thead>
        <tr className="border-b border-gray-100 bg-gray-50">
          <th className="w-10 px-4 py-3">
            <input type="checkbox" className="w-4 h-4 rounded border-gray-300" />
          </th>
          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">ID</th>
          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Datum</th>
          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Kunde</th>
          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Bestellung</th>
          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Produkt</th>
          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Wert</th>
          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Grund</th>
          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Entscheidung</th>
          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
          <th className="w-10"></th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-50">
        {retouren.map((r) => (
          <tr key={r.id} className="hover:bg-gray-50">
            <td className="px-4 py-3">
              <input type="checkbox" className="w-4 h-4 rounded border-gray-300" />
            </td>
            <td className="px-4 py-3">
              <span className="text-sm text-violet-600 font-medium">{r.id}</span>
            </td>
            <td className="px-4 py-3 text-sm text-gray-600">
              {new Date(r.datum).toLocaleDateString('de-DE')}
            </td>
            <td className="px-4 py-3">
              <p className="text-sm font-medium text-gray-900">{r.kunde.name}</p>
              <p className="text-xs text-gray-500">{r.kunde.email}</p>
            </td>
            <td className="px-4 py-3 text-sm text-gray-600">{r.bestellung}</td>
            <td className="px-4 py-3">
              <p className="text-sm font-medium text-gray-900">{r.produkt.name}</p>
              <p className="text-xs text-gray-500">{r.produkt.variante}</p>
            </td>
            <td className="px-4 py-3 text-sm font-medium text-gray-900">
              {r.wert.toFixed(2)} €
            </td>
            <td className="px-4 py-3 text-sm text-gray-600">{r.grund}</td>
            <td className="px-4 py-3 text-sm">
              {entscheidungText(r.entscheidung)}
            </td>
            <td className="px-4 py-3">
              {statusBadge(r.status)}
            </td>
            <td className="px-4 py-3">
              <button className="p-1.5 hover:bg-gray-100 rounded-lg">
                <MoreHorizontal className="w-4 h-4 text-gray-400" />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default function ReturnsSheetPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('alle');
  const [zeitraumFilter, setZeitraumFilter] = useState('30');
  const [expandedProdukt, setExpandedProdukt] = useState(null);
  
  // Demo Retouren
  const retouren = [
    { id: '#12345', datum: '2026-01-29', kunde: { name: 'Max Müller', email: 'max@email.de' }, bestellung: '#ORD-98765', produkt: { name: 'Basic T-Shirt', variante: 'XL, Schwarz', sku: 'TSH-001' }, wert: 29.99, grund: 'Passt nicht', entscheidung: 'Erstattung', status: 'genehmigt', bearbeitet: 'Auto' },
    { id: '#12344', datum: '2026-01-28', kunde: { name: 'Lisa Schmidt', email: 'lisa@email.de' }, bestellung: '#ORD-98764', produkt: { name: 'Winterjacke Premium', variante: 'M, Navy', sku: 'JAC-002' }, wert: 149.99, grund: 'Defekt', entscheidung: 'Umtausch', status: 'genehmigt', bearbeitet: 'Auto' },
    { id: '#12343', datum: '2026-01-28', kunde: { name: 'Tom Weber', email: 'tom@email.de' }, bestellung: '#ORD-98763', produkt: { name: 'Chino Hose', variante: '32/32, Beige', sku: 'PNT-003' }, wert: 59.99, grund: 'Falscher Artikel', entscheidung: 'Erstattung', status: 'genehmigt', bearbeitet: 'Manuell' },
    { id: '#12342', datum: '2026-01-27', kunde: { name: 'Anna Berg', email: 'anna@email.de' }, bestellung: '#ORD-98762', produkt: { name: 'Sneaker Classic', variante: '40, Weiß', sku: 'SHO-004' }, wert: 89.99, grund: 'Gefällt nicht', entscheidung: null, status: 'offen', bearbeitet: null },
    { id: '#12341', datum: '2026-01-27', kunde: { name: 'Peter Schulz', email: 'peter@email.de' }, bestellung: '#ORD-98761', produkt: { name: 'Pullover Wool', variante: 'L, Grau', sku: 'SWT-005' }, wert: 79.99, grund: 'Qualität', entscheidung: 'Gutschrift', status: 'genehmigt', bearbeitet: 'Auto' },
    { id: '#12340', datum: '2026-01-26', kunde: { name: 'Sarah Klein', email: 'sarah@email.de' }, bestellung: '#ORD-98760', produkt: { name: 'Basic T-Shirt', variante: 'L, Weiß', sku: 'TSH-001' }, wert: 29.99, grund: 'Passt nicht', entscheidung: 'Erstattung', status: 'abgeschlossen', bearbeitet: 'Auto' },
    { id: '#12339', datum: '2026-01-26', kunde: { name: 'Michael Braun', email: 'michael@email.de' }, bestellung: '#ORD-98759', produkt: { name: 'Basic T-Shirt', variante: 'M, Schwarz', sku: 'TSH-001' }, wert: 29.99, grund: 'Farbe anders', entscheidung: 'Behalten', status: 'genehmigt', bearbeitet: 'Auto' },
  ];
  
  // Aggregierte Produkt-Daten
  const produktStats = [
    { 
      sku: 'TSH-001', 
      name: 'Basic T-Shirt', 
      kategorie: 'T-Shirts',
      retouren: 32, 
      verkauft: 245, 
      quote: 13.1,
      trend: 'steigend',
      wertVerlust: 958.68,
      gruende: [
        { grund: 'Passt nicht (zu klein)', anzahl: 18, prozent: 56 },
        { grund: 'Farbe anders als erwartet', anzahl: 8, prozent: 25 },
        { grund: 'Qualität', anzahl: 6, prozent: 19 },
      ],
      topVarianten: ['XL - 24.5%', 'Schwarz - 18.2%'],
    },
    { 
      sku: 'SHO-004', 
      name: 'Sneaker Classic', 
      kategorie: 'Schuhe',
      retouren: 28, 
      verkauft: 156, 
      quote: 17.9,
      trend: 'steigend',
      wertVerlust: 2519.72,
      gruende: [
        { grund: 'Größe passt nicht', anzahl: 15, prozent: 54 },
        { grund: 'Unbequem', anzahl: 8, prozent: 29 },
        { grund: 'Gefällt nicht', anzahl: 5, prozent: 17 },
      ],
      topVarianten: ['Größe 42 - 22.1%', 'Weiß - 19.5%'],
    },
    { 
      sku: 'JAC-002', 
      name: 'Winterjacke Premium', 
      kategorie: 'Jacken',
      retouren: 12, 
      verkauft: 89, 
      quote: 13.5,
      trend: 'stabil',
      wertVerlust: 1799.88,
      gruende: [
        { grund: 'Defekt (Reißverschluss)', anzahl: 5, prozent: 42 },
        { grund: 'Passt nicht', anzahl: 4, prozent: 33 },
        { grund: 'Nicht warm genug', anzahl: 3, prozent: 25 },
      ],
      topVarianten: ['Navy - 18.0%'],
    },
  ];
  
  // Rückgabegründe
  const gruendeStats = [
    { grund: 'Größe/Passform', prozent: 38, anzahl: 156, color: 'violet' },
    { grund: 'Qualität/Defekt', prozent: 24, anzahl: 98, color: 'red' },
    { grund: 'Erwartung', prozent: 18, anzahl: 74, color: 'amber' },
    { grund: 'Versandfehler', prozent: 12, anzahl: 49, color: 'blue' },
    { grund: 'Sonstiges', prozent: 8, anzahl: 33, color: 'gray' },
  ];
  
  // Quick Stats
  const stats = {
    retouren: retouren.length,
    volumen: retouren.reduce((sum, r) => sum + r.wert, 0),
    genehmigt: Math.round((retouren.filter(r => r.status === 'genehmigt').length / retouren.length) * 100),
    bearbeitungszeit: 2.3,
  };

  // Filtered retouren
  const filteredRetouren = retouren.filter(r => {
    const matchesSearch = !searchQuery || 
      r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.kunde.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.produkt.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'alle' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 p-6 max-w-[1400px] mx-auto">

      {/* HEADER — Titel + Zeitraum-Filter + Export */}
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Retouren-Übersicht</h1>
          <p className="text-sm text-gray-500 mt-1 max-w-xl">
            Wie viel wird zurückgeschickt, warum — und welche Produkte verursachen die meisten Retouren. Finde Muster, bevor sie teuer werden.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={zeitraumFilter} onValueChange={setZeitraumFilter}>
            <SelectTrigger className="w-[150px] h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Letzte 7 Tage</SelectItem>
              <SelectItem value="30">Letzte 30 Tage</SelectItem>
              <SelectItem value="90">Letzte 90 Tage</SelectItem>
              <SelectItem value="365">Letzte 365 Tage</SelectItem>
            </SelectContent>
          </Select>
          <button className="inline-flex items-center gap-1.5 h-9 px-3 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
            <Columns3 className="w-4 h-4" /> Spalten
          </button>
          <button className="inline-flex items-center gap-1.5 h-9 px-3 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
            <Download className="w-4 h-4" /> Export
          </button>
        </div>
      </div>

      {/* SECTION 1: KPI-Karten mit Icons, Trends und Erklärungen */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={RotateCcw} iconBg="bg-violet-50" iconColor="text-violet-600"
          label="Retouren"
          value={stats.retouren}
          trend="+12%" trendDir="up"
          hint="Anzahl aller Retouren im gewählten Zeitraum."
        />
        <KpiCard
          icon={Euro} iconBg="bg-rose-50" iconColor="text-rose-600"
          label="Warenwert"
          value={`${stats.volumen.toFixed(2)} €`}
          trend="+8%" trendDir="up"
          hint="Summe der Werte aller retournierten Artikel — inklusive noch nicht erstatteter Positionen."
        />
        <KpiCard
          icon={CheckCircle2} iconBg="bg-emerald-50" iconColor="text-emerald-600"
          label="Genehmigungsrate"
          value={`${stats.genehmigt}%`}
          trend="+3%" trendDir="down"
          hint="Anteil der Retouren, die automatisch oder manuell genehmigt wurden."
        />
        <KpiCard
          icon={Clock} iconBg="bg-amber-50" iconColor="text-amber-600"
          label="Ø Bearbeitungszeit"
          value={`${stats.bearbeitungszeit} Tage`}
          trend="-0.4 T" trendDir="down"
          hint="Mittlere Zeit von Retouren-Anmeldung bis zur Entscheidung."
        />
      </div>

      {/* SECTION 2: Rückgabegründe + Top Produkte */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* Rückgabegründe */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-start justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-gray-900">Warum wird retourniert?</h2>
              <p className="text-sm text-gray-500 mt-0.5">Die wichtigsten Rückgabegründe — sortiert nach Häufigkeit.</p>
            </div>
          </div>
          <div className="flex items-end gap-6">
            {gruendeStats.map((g) => (
              <GrundItem key={g.grund} {...g} />
            ))}
          </div>
        </div>

        {/* Top 3 Retour-Produkte */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-6">
          <div className="mb-5">
            <h2 className="text-base font-bold text-gray-900">Problem-Produkte</h2>
            <p className="text-sm text-gray-500 mt-0.5">Die höchsten Retourenquoten im Sortiment.</p>
          </div>
          <div className="space-y-4">
            {produktStats.slice(0, 3).map((p, i) => (
              <TopProduktItem key={p.sku} produkt={p} rank={i + 1} />
            ))}
          </div>
        </div>

      </div>

      {/* SECTION 3: Produkt-Details (Expandierbar) */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900">Produkte mit den meisten Retouren</h2>
            <p className="text-sm text-gray-500 mt-0.5">Klick auf eine Zeile, um Gründe, problematische Varianten und Wertverlust zu sehen.</p>
          </div>
          <span className="text-xs text-gray-500 bg-gray-50 border border-gray-100 px-2.5 py-1 rounded-md tabular-nums">
            {produktStats.length} Produkte
          </span>
        </div>

        <div className="divide-y divide-gray-100">
          {produktStats.map((produkt) => (
            <ProduktZeile
              key={produkt.sku}
              produkt={produkt}
              expanded={expandedProdukt === produkt.sku}
              onToggle={() => setExpandedProdukt(
                expandedProdukt === produkt.sku ? null : produkt.sku
              )}
            />
          ))}
        </div>
      </div>

      {/* SECTION 4: Retouren Tabelle */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">

        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-base font-bold text-gray-900">Alle Retouren</h2>
              <p className="text-sm text-gray-500 mt-0.5">Detailansicht jeder einzelnen Retoure — durchsuchbar und filterbar.</p>
            </div>
            <div className="text-sm text-gray-600 tabular-nums">
              <strong className="text-gray-900">{filteredRetouren.length}</strong> gefunden ·{' '}
              <strong className="text-gray-900">{filteredRetouren.reduce((s, r) => s + r.wert, 0).toFixed(2)} €</strong> Warenwert
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center gap-3 mt-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Nach ID, Kunde oder Produkt suchen…"
                className="pl-10 pr-4 h-9 border border-gray-200 rounded-lg text-sm w-72 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 outline-none"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px] h-9 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="alle">Alle Status</SelectItem>
                <SelectItem value="offen">Offen</SelectItem>
                <SelectItem value="genehmigt">Genehmigt</SelectItem>
                <SelectItem value="abgeschlossen">Abgeschlossen</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Table */}
        <RetourenTabelle retouren={filteredRetouren} />

      </div>

    </div>
  );
}