import React, { useState } from 'react';
import { RotateCcw, Package, ChevronDown, Truck, Tag, Euro, XCircle } from 'lucide-react';

// Shopify Logo SVG
const ShopifyLogo = () =>
<svg width="20" height="20" viewBox="0 0 109.5 124.5" style={{ flexShrink: 0 }}>
    <path fill="#95BF47" d="M74.7,14.8c0,0-1.4,0.4-3.7,1.1c-0.4-1.3-1-2.8-1.8-4.4c-2.6-5-6.5-7.7-11.1-7.7c0,0,0,0,0,0
      c-0.3,0-0.6,0-1,0.1c-0.1-0.2-0.3-0.3-0.4-0.5c-2-2.2-4.6-3.2-7.7-3.2c-6,0.2-12,4.5-16.8,12.2c-3.4,5.4-6,12.2-6.7,17.5
      c-6.9,2.1-11.7,3.6-11.8,3.7c-3.5,1.1-3.6,1.2-4,4.5c-0.3,2.5-9.5,73.2-9.5,73.2l75.6,13.1V14.6C75.5,14.7,75.1,14.7,74.7,14.8z
       M57.2,20.2c-4,1.2-8.4,2.6-12.7,3.9c1.2-4.7,3.6-9.4,6.4-12.5c1.1-1.1,2.6-2.4,4.3-3.2C56.9,12,57.3,16.9,57.2,20.2z M49.1,4.3
      c1.4,0,2.6,0.3,3.6,0.9c-1.6,0.8-3.2,2.1-4.7,3.6c-3.8,4.1-6.7,10.5-7.9,16.6c-3.6,1.1-7.2,2.2-10.5,3.2
      C31.7,19.1,39.8,4.6,49.1,4.3z M38.9,58c0.4,6.4,17.3,7.8,18.3,22.9c0.7,11.9-6.3,20-16.4,20.6c-12.2,0.8-18.9-6.4-18.9-6.4
      l2.6-11c0,0,6.7,5.1,12.1,4.7c3.5-0.2,4.8-3.1,4.7-5.1c-0.5-8.4-14.3-7.9-15.2-21.7c-0.7-11.6,6.9-23.4,23.7-24.4
      c6.5-0.4,9.8,1.2,9.8,1.2l-3.7,13.7c0,0-4.3-2-9.4-1.6C37.4,51.6,38.8,56.2,38.9,58z" />







    <path fill="#5E8E3E" d="M78.1,14.1c0,0-0.1,0-0.2,0v110.2l31.1-7.8c0,0-13.4-90.4-13.5-91c-0.1-0.6-0.5-1-1-1.1
      c-0.5-0.1-10.6-0.8-10.6-0.8s-4.2-4.2-5.9-5.8" />

  </svg>;


export default function CustomerPanel({ ticket }) {
  const [activeTab, setActiveTab] = useState('bestellungen');
  const [showMoreArticles, setShowMoreArticles] = useState(false);

  if (!ticket) return null;

  // Mock order data
  const bestellung = {
    id: '#52425',
    datum: '07.11.2025',
    betrag: 62.80,
    status: ['Bezahlt', 'Versendet'],
    trackingNumber: '10448605314697445641 42',
    artikel: [
    {
      name: '1 Jahr Garantie',
      beschreibung: '1 Jahr Garantie - Rundum-Schutz',
      menge: 1,
      preis: 4.90,
      originalPreis: null,
      icon: '🛡️'
    },
    {
      name: 'Blaulichtfilterbrille - BLAU',
      beschreibung: 'Transparent',
      menge: 1,
      preis: 57.90,
      originalPreis: 57.90,
      icon: '👓'
    }],

    zwischensumme: 120.70,
    rabatt: -57.90,
    versand: 0.00,
    mwst: 10.48
  };

  return (
    <div className="w-full border-l border-gray-200 flex flex-col overflow-hidden bg-gray-50 h-full">
      
      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        
        {/* Kundeninfos Section */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Kundeninfos</h3>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Email</span>
              <span className="text-sm font-medium text-gray-900 truncate max-w-[160px]">{ticket.from_email || 'kunde@example.com'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Lifetime Value</span>
              <span className="text-sm font-medium text-gray-900">62.80 EUR</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Bestellungen</span>
              <span className="text-sm font-medium text-gray-900">1</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Kunde seit</span>
              <span className="text-sm font-medium text-gray-900">07.11.2025</span>
            </div>
          </div>
        </div>
        
        {/* Tabs: Bestellungen / Retouren */}
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('bestellungen')} className="bg-violet-600 text-white px-3 py-2 text-xs font-medium rounded-full flex-1 flex items-center justify-center gap-1.5 transition-all shadow-sm">






            <Package size={12} />
            Bestellungen
            <span className={`min-w-[18px] h-[18px] flex items-center justify-center rounded-full text-[10px] font-semibold ${
            activeTab === 'bestellungen' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`
            }>1</span>
          </button>
          <button
            onClick={() => setActiveTab('retouren')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-full text-xs font-medium transition-all ${
            activeTab === 'retouren' ?
            'bg-blue-600 text-white shadow-sm' :
            'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`
            }>

            <RotateCcw size={12} />
            Retouren
            <span className={`min-w-[18px] h-[18px] flex items-center justify-center rounded-full text-[10px] font-semibold ${
            activeTab === 'retouren' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`
            }>0</span>
          </button>
        </div>
        
        {activeTab === 'bestellungen' ?
        <>
            {/* Bestellungen Header */}
            <h3 className="font-semibold text-gray-900">Bestellungen</h3>
            
            {/* Order Card - Everything in one white card */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              
              {/* Order Header with Shopify Logo */}
              <div className="p-4 flex items-start justify-between border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <ShopifyLogo />
                  <div>
                    <div className="font-semibold text-gray-900">{bestellung.id}</div>
                    <div className="text-xs text-gray-500">{bestellung.datum}</div>
                  </div>
                </div>
                <div className="font-bold text-gray-900">{bestellung.betrag.toFixed(2)} EUR</div>
              </div>
              
              {/* Status Badges */}
              <div className="px-4 py-3 flex gap-2 border-b border-gray-100">
                {bestellung.status.map((s, i) =>
              <span
                key={i}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
                s === 'Bezahlt' ? 'bg-green-50 text-green-700 border border-green-200' :
                s === 'Versendet' ? 'bg-green-50 text-green-700 border border-green-200' :
                'bg-gray-100 text-gray-700'}`
                }>

                    <span className={`w-1.5 h-1.5 rounded-full ${
                s === 'Bezahlt' || s === 'Versendet' ? 'bg-green-500' : 'bg-gray-400'}`
                } />
                    {s}
                  </span>
              )}
              </div>
              
              {/* Action Buttons */}
              <div className="px-4 py-3 flex gap-2 border-b border-gray-100">
                <button className="flex-1 flex items-center justify-center gap-2 py-2 px-3 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                  <Euro size={14} />
                  Refund
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 py-2 px-3 border border-red-200 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50">
                  <XCircle size={14} />
                  Cancel
                </button>
              </div>
              
              {/* Tracking Box */}
              <div className="p-4 border-b border-gray-100">
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Truck size={20} className="text-blue-600" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 text-sm">Sendungsverfolgung</div>
                      <div className="text-xs text-blue-600 font-mono">{bestellung.trackingNumber}</div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Articles Section */}
              <div className="border-b border-gray-100">
                <div className="px-4 py-3 bg-gray-50 flex items-center gap-2 border-b border-gray-100">
                  <Package size={14} className="text-gray-500" />
                  <span className="text-sm font-medium text-gray-700">Artikel ({bestellung.artikel.length})</span>
                </div>
                
                <div className="divide-y divide-gray-100">
                  {bestellung.artikel.map((artikel, i) =>
                <div key={i} className="p-4 flex gap-3">
                      <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-xl flex-shrink-0 border border-gray-200">
                        {artikel.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm text-gray-900">{artikel.name}</div>
                        <div className="text-xs text-gray-500">{artikel.beschreibung}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">{artikel.menge}x</span>
                          {artikel.originalPreis && artikel.originalPreis !== artikel.preis ?
                      <>
                              <span className="text-xs text-gray-400 line-through">{artikel.originalPreis.toFixed(2)} EUR</span>
                              <span className="text-xs font-medium text-green-600">{artikel.preis.toFixed(2)} EUR</span>
                            </> :

                      <span className="text-xs font-medium text-gray-700">{artikel.preis.toFixed(2)} EUR</span>
                      }
                        </div>
                      </div>
                    </div>
                )}
                </div>
                
                {/* Show more */}
                <button
                onClick={() => setShowMoreArticles(!showMoreArticles)}
                className="w-full py-2.5 text-xs text-gray-500 hover:bg-gray-50 flex items-center justify-center gap-1 border-t border-gray-100">

                  <ChevronDown size={12} className={`transition-transform ${showMoreArticles ? 'rotate-180' : ''}`} />
                  +1 weitere
                </button>
              </div>
              
              {/* Order Summary */}
              <div>
                <div className="px-4 py-3 bg-gray-50 flex items-center gap-2 border-b border-gray-100">
                  <Package size={14} className="text-gray-500" />
                  <span className="text-sm font-medium text-gray-700">Bestellübersicht</span>
                </div>
                
                <div className="p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Zwischensumme ({bestellung.artikel.length})</span>
                    <span className="font-medium text-gray-900">{bestellung.zwischensumme.toFixed(2)} EUR</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 flex items-center gap-1">
                      <Tag size={12} />
                      Rabatt
                    </span>
                    <span className="font-medium text-red-500">{bestellung.rabatt.toFixed(2)} EUR</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Versand</span>
                    <span className="font-medium text-gray-900">{bestellung.versand.toFixed(2)} EUR</span>
                  </div>
                  <div className="flex justify-between text-sm pt-2 border-t border-gray-100">
                    <span className="text-gray-600">AT VAT (inbegr.)</span>
                    <span className="font-medium text-gray-900">{bestellung.mwst.toFixed(2)} EUR</span>
                  </div>
                </div>
              </div>
              
            </div>
          </> :

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8 text-center">
            <RotateCcw className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500">Keine Retouren gefunden</p>
          </div>
        }
        
      </div>
      
    </div>);

}