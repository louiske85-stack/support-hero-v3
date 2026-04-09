import React, { useState } from 'react';
import { 
  Shield, Check, Package, Info, CheckCircle, Download,
  Ruler, ThumbsDown, Heart, Box, Wrench, HelpCircle,
  ChevronLeft, ChevronDown, ArrowLeft, Globe
} from 'lucide-react';

// Mock Order Data
const ORDER_DATA = {
  orderNumber: '1017',
  date: '28.1.2026',
  total: '199,97 €',
};

// Mock Order Items
const ORDER_ITEMS = [
  { id: 1, name: 'Basic T-Shirt Schwarz', variant: 'Größe M, Farbe: Schwarz', price: '29,99 €' },
  { id: 2, name: 'Slim Fit Jeans Blue', variant: 'Größe 32/34, Farbe: Blau', price: '79,99 €' },
  { id: 3, name: 'Sneaker Classic White', variant: 'Größe 42, Farbe: Weiß', price: '89,99 €' },
];

// Return Reasons (ohne Emojis)
const RETURN_REASONS = [
  { id: 'wrong_size', label: 'Passt nicht / Falsche Größe' },
  { id: 'dont_like', label: 'Gefällt mir nicht' },
  { id: 'quality', label: 'Qualität entspricht nicht' },
  { id: 'wrong_item', label: 'Falscher Artikel geliefert' },
  { id: 'defective', label: 'Artikel ist defekt' },
  { id: 'other', label: 'Anderer Grund' },
];

// Portal Header Component
const PortalHeader = ({ subdomain, onBack, isMobile, showBack = true }) => (
  <div className="flex items-center justify-between mb-4">
    {showBack ? (
      <button onClick={onBack} className="p-1.5 hover:bg-gray-100 rounded-full transition-colors">
        <ChevronLeft className={`text-gray-700 ${isMobile ? 'w-4 h-4' : 'w-5 h-5'}`} />
      </button>
    ) : (
      <div className="w-8" />
    )}
    <h1 className={`font-bold text-gray-900 ${isMobile ? 'text-sm' : 'text-base'}`}>{subdomain}</h1>
    <button className="flex items-center gap-1 px-2 py-1 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
      <Globe className={`text-gray-600 ${isMobile ? 'w-3 h-3' : 'w-3.5 h-3.5'}`} />
      <span className={`font-medium text-gray-700 ${isMobile ? 'text-[9px]' : 'text-[10px]'}`}>DE</span>
      <ChevronDown className={`text-gray-500 ${isMobile ? 'w-2.5 h-2.5' : 'w-3 h-3'}`} />
    </button>
  </div>
);

// Portal Footer Component
const PortalFooter = ({ impressum, datenschutz, widerruf, isMobile }) => (
  (impressum || datenschutz || widerruf) && (
    <div className={`flex items-center justify-center gap-2 text-gray-500 mt-3 ${isMobile ? 'text-[7px]' : 'text-[9px]'}`}>
      {impressum && <span className="underline">Impressum</span>}
      {datenschutz && <span className="underline">Datenschutz</span>}
      {widerruf && <span className="underline">Widerruf</span>}
    </div>
  )
);

// Step 1: Email & Order
const Step1 = ({ isMobile, subdomain, primaryColor, onNext, impressum, datenschutz, widerruf }) => (
  <>
    <h2 className={`font-bold text-gray-900 text-center mb-1 ${isMobile ? 'text-base' : 'text-lg'}`}>{subdomain}</h2>
    <h3 className={`font-semibold text-gray-900 text-center mb-3 ${isMobile ? 'text-sm' : 'text-base'}`}>Retoure anmelden</h3>
    <p className={`text-gray-600 text-center mb-4 ${isMobile ? 'text-[10px]' : 'text-xs'}`}>Gib deine E-Mail und Bestellnummer ein</p>
    
    <div className="space-y-2 mb-3">
      <div>
        <label className={`font-medium text-gray-700 mb-1 block ${isMobile ? 'text-[10px]' : 'text-xs'}`}>E-Mail-Adresse *</label>
        <input type="email" placeholder="ihre@email.de" className={`w-full px-2 border border-gray-300 rounded-lg bg-gray-50 ${isMobile ? 'py-1.5 text-xs' : 'py-2 text-xs'}`} />
      </div>
      <div>
        <label className={`font-medium text-gray-700 mb-1 block ${isMobile ? 'text-[10px]' : 'text-xs'}`}>Bestellnummer *</label>
        <input type="text" placeholder="#1001" className={`w-full px-2 border border-gray-300 rounded-lg bg-gray-50 ${isMobile ? 'py-1.5 text-xs' : 'py-2 text-xs'}`} />
      </div>
    </div>
    
    <div className="mb-3 p-2 bg-gray-50 rounded-lg">
      <div className="flex items-center gap-2">
        <input type="checkbox" className="w-3 h-3" />
        <span className={`text-gray-700 ${isMobile ? 'text-[10px]' : 'text-xs'}`}>Ich bin kein Roboter</span>
        <Shield className={`ml-auto ${isMobile ? 'w-3 h-3' : 'w-3 h-3'} text-blue-600`} />
      </div>
    </div>
    
    <button onClick={onNext} className={`w-full rounded-lg font-semibold text-white ${isMobile ? 'py-2 text-xs' : 'py-2 text-sm'}`} style={{ backgroundColor: primaryColor }}>
      Starten
    </button>
    
    {(impressum || datenschutz || widerruf) && (
      <div className={`mt-3 flex items-center justify-center gap-2 text-gray-500 ${isMobile ? 'text-[8px]' : 'text-[10px]'}`}>
        {impressum && <span>Impressum</span>}
        {datenschutz && <span>Datenschutz</span>}
        {widerruf && <span>Widerruf</span>}
      </div>
    )}
  </>
);

// Step 2: Select Items (Screenshot Design)
const Step2 = ({ isMobile, selectedItems, onToggle, primaryColor, onNext, onBack, subdomain, impressum, datenschutz, widerruf }) => (
  <div className="flex flex-col h-full">
    <PortalHeader subdomain={subdomain} onBack={onBack} isMobile={isMobile} />
    
    {/* Title */}
    <h2 className={`font-bold text-gray-900 mb-1 ${isMobile ? 'text-sm' : 'text-base'}`}>Artikel auswählen</h2>
    <p className={`text-gray-600 mb-3 ${isMobile ? 'text-[9px]' : 'text-[10px]'}`}>Wähle die Artikel für deine Retoure</p>
    
    {/* Order Info Box */}
    <div className="mb-3 p-2 bg-gray-50 rounded-lg border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <div className={`font-bold text-gray-900 ${isMobile ? 'text-[10px]' : 'text-xs'}`}>Bestellung #{ORDER_DATA.orderNumber}</div>
          <div className={`text-gray-500 ${isMobile ? 'text-[8px]' : 'text-[9px]'}`}>{ORDER_DATA.date} · {ORDER_DATA.total}</div>
        </div>
        <div className="px-2 py-0.5 bg-white rounded border border-gray-200">
          <span className={`font-medium text-gray-700 ${isMobile ? 'text-[8px]' : 'text-[9px]'}`}>{ORDER_ITEMS.length} Artikel</span>
        </div>
      </div>
    </div>
    
    {/* Items Header */}
    <div className={`font-semibold text-gray-900 mb-2 ${isMobile ? 'text-[10px]' : 'text-xs'}`}>
      Artikel auswählen ({selectedItems.length})
    </div>
    
    {/* Items List */}
    <div className="space-y-2 mb-3 flex-1 overflow-y-auto max-h-32">
      {ORDER_ITEMS.map((item) => {
        const isSelected = selectedItems.includes(item.id);
        return (
          <div key={item.id} className={`p-2 rounded-lg border transition-all ${isSelected ? 'border-gray-900 bg-gray-50' : 'border-gray-200 bg-white'}`}>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded bg-gray-100 flex items-center justify-center flex-shrink-0">
                <Package className={`text-gray-400 ${isMobile ? 'w-4 h-4' : 'w-5 h-5'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className={`font-semibold text-gray-900 truncate ${isMobile ? 'text-[9px]' : 'text-[10px]'}`}>{item.name}</div>
                <div className={`text-gray-500 truncate ${isMobile ? 'text-[7px]' : 'text-[8px]'}`}>{item.variant}</div>
                <div className={`font-semibold text-gray-900 ${isMobile ? 'text-[9px]' : 'text-[10px]'}`}>{item.price}</div>
              </div>
              <button
                onClick={() => onToggle(item.id)}
                className={`px-2 py-1 rounded font-medium transition-colors flex-shrink-0 ${
                  isSelected ? 'bg-gray-200 text-gray-700' : 'bg-gray-900 text-white'
                } ${isMobile ? 'text-[7px]' : 'text-[8px]'}`}
              >
                {isSelected ? 'Entfernen' : 'Hinzufügen'}
              </button>
            </div>
          </div>
        );
      })}
    </div>
    
    {/* Navigation */}
    <div className="grid grid-cols-2 gap-2 mt-auto">
      <button onClick={onBack} className={`flex items-center justify-center gap-1 rounded-lg font-medium border border-gray-300 text-gray-700 hover:bg-gray-50 ${isMobile ? 'py-1.5 text-[9px]' : 'py-2 text-[10px]'}`}>
        <ArrowLeft className={`${isMobile ? 'w-2.5 h-2.5' : 'w-3 h-3'}`} />
        Zurück
      </button>
      <button onClick={onNext} disabled={selectedItems.length === 0} className={`rounded-lg font-medium text-white ${isMobile ? 'py-1.5 text-[9px]' : 'py-2 text-[10px]'} ${selectedItems.length === 0 ? 'bg-gray-400' : ''}`} style={selectedItems.length > 0 ? { backgroundColor: primaryColor } : {}}>
        Weiter
      </button>
    </div>
    
    <PortalFooter impressum={impressum} datenschutz={datenschutz} widerruf={widerruf} isMobile={isMobile} />
  </div>
);

// Step 3: Select Reasons (Screenshot Design)
const Step3 = ({ isMobile, selectedItems, selectedReasons, onReasonSelect, primaryColor, onNext, onBack, subdomain, impressum, datenschutz, widerruf }) => {
  const items = ORDER_ITEMS.filter(item => selectedItems.includes(item.id));
  const allReasonsSelected = items.every(item => selectedReasons[item.id]);
  
  return (
    <div className="flex flex-col h-full">
      <PortalHeader subdomain={subdomain} onBack={onBack} isMobile={isMobile} />
      
      {/* Title */}
      <h2 className={`font-bold text-gray-900 mb-1 ${isMobile ? 'text-sm' : 'text-base'}`}>Retourengrund</h2>
      <p className={`text-gray-600 mb-3 ${isMobile ? 'text-[9px]' : 'text-[10px]'}`}>Warum möchtest du retournieren?</p>
      
      {/* Items with Reasons */}
      <div className="space-y-3 mb-3 flex-1 overflow-y-auto max-h-44">
        {items.map((item) => (
          <div key={item.id} className="pb-3 border-b border-gray-100 last:border-0">
            {/* Item Header */}
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center">
                <Package className={`text-gray-400 ${isMobile ? 'w-3.5 h-3.5' : 'w-4 h-4'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className={`font-semibold text-gray-900 truncate ${isMobile ? 'text-[9px]' : 'text-[10px]'}`}>{item.name}</div>
                <div className={`text-gray-500 truncate ${isMobile ? 'text-[7px]' : 'text-[8px]'}`}>{item.variant}</div>
              </div>
            </div>
            
            {/* Reason Buttons */}
            <div className="space-y-1">
              {RETURN_REASONS.map((reason) => (
                <button
                  key={reason.id}
                  onClick={() => onReasonSelect(item.id, reason.id)}
                  className={`w-full p-1.5 rounded-lg border text-left transition-all ${
                    selectedReasons[item.id] === reason.id ? 'border-gray-900 bg-gray-50' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className={`font-medium text-gray-900 ${isMobile ? 'text-[8px]' : 'text-[9px]'}`}>{reason.label}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      
      {/* Navigation */}
      <div className="grid grid-cols-2 gap-2 mt-auto">
        <button onClick={onBack} className={`flex items-center justify-center gap-1 rounded-lg font-medium border border-gray-300 text-gray-700 hover:bg-gray-50 ${isMobile ? 'py-1.5 text-[9px]' : 'py-2 text-[10px]'}`}>
          <ArrowLeft className={`${isMobile ? 'w-2.5 h-2.5' : 'w-3 h-3'}`} />
          Zurück
        </button>
        <button onClick={onNext} disabled={!allReasonsSelected} className={`rounded-lg font-medium text-white ${isMobile ? 'py-1.5 text-[9px]' : 'py-2 text-[10px]'} ${!allReasonsSelected ? 'bg-gray-400' : ''}`} style={allReasonsSelected ? { backgroundColor: primaryColor } : {}}>
          Weiter
        </button>
      </div>
      
      <PortalFooter impressum={impressum} datenschutz={datenschutz} widerruf={widerruf} isMobile={isMobile} />
    </div>
  );
};

// Step 4: Summary (Screenshot Design)
const Step4 = ({ isMobile, selectedItems, selectedReasons, primaryColor, onNext, onBack, subdomain, impressum, datenschutz, widerruf }) => {
  const items = ORDER_ITEMS.filter(item => selectedItems.includes(item.id));
  
  return (
    <div className="flex flex-col h-full">
      <PortalHeader subdomain={subdomain} onBack={onBack} isMobile={isMobile} />
      
      {/* Title */}
      <h2 className={`font-bold text-gray-900 mb-1 ${isMobile ? 'text-sm' : 'text-base'}`}>Zusammenfassung</h2>
      <p className={`text-gray-600 mb-3 ${isMobile ? 'text-[9px]' : 'text-[10px]'}`}>Überprüfe deine Retoure</p>
      
      {/* Summary Card */}
      <div className="mb-3 p-2 bg-gray-50 rounded-lg border border-gray-200">
        <div className="space-y-2">
          {items.map((item) => {
            const reason = RETURN_REASONS.find(r => r.id === selectedReasons[item.id]);
            return (
              <div key={item.id} className="flex items-center gap-2">
                <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <Package className={`text-gray-400 ${isMobile ? 'w-3.5 h-3.5' : 'w-4 h-4'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`font-semibold text-gray-900 truncate ${isMobile ? 'text-[9px]' : 'text-[10px]'}`}>{item.name}</div>
                  <div className={`text-gray-500 ${isMobile ? 'text-[7px]' : 'text-[8px]'}`}>{reason?.label}</div>
                  <div className={`font-semibold text-gray-900 ${isMobile ? 'text-[9px]' : 'text-[10px]'}`}>{item.price}</div>
                </div>
              </div>
            );
          })}
        </div>
        
        {/* Total */}
        <div className="mt-2 pt-2 border-t border-gray-200 flex justify-between items-center">
          <span className={`font-medium text-gray-700 ${isMobile ? 'text-[9px]' : 'text-[10px]'}`}>Erstattungsbetrag</span>
          <span className={`font-bold text-gray-900 ${isMobile ? 'text-sm' : 'text-base'}`}>{ORDER_DATA.total}</span>
        </div>
      </div>
      
      {/* Info Box */}
      <div className="mb-3 p-2 bg-blue-50 rounded-lg border border-blue-100 flex items-start gap-1.5">
        <Info className={`flex-shrink-0 text-blue-600 mt-0.5 ${isMobile ? 'w-3 h-3' : 'w-3.5 h-3.5'}`} />
        <p className={`text-blue-800 ${isMobile ? 'text-[8px]' : 'text-[9px]'}`}>Nach dem Absenden erhältst du ein Retourenlabel per E-Mail.</p>
      </div>
      
      {/* Navigation */}
      <div className="grid grid-cols-2 gap-2 mt-auto">
        <button onClick={onBack} className={`flex items-center justify-center gap-1 rounded-lg font-medium border border-gray-300 text-gray-700 hover:bg-gray-50 ${isMobile ? 'py-1.5 text-[9px]' : 'py-2 text-[10px]'}`}>
          <ArrowLeft className={`${isMobile ? 'w-2.5 h-2.5' : 'w-3 h-3'}`} />
          Zurück
        </button>
        <button onClick={onNext} className={`rounded-lg font-medium text-white ${isMobile ? 'py-1.5 text-[9px]' : 'py-2 text-[10px]'}`} style={{ backgroundColor: primaryColor }}>
          Retoure absenden
        </button>
      </div>
      
      <PortalFooter impressum={impressum} datenschutz={datenschutz} widerruf={widerruf} isMobile={isMobile} />
    </div>
  );
};

// Step 5: Success (Screenshot Design)
const Step5 = ({ isMobile, subdomain, primaryColor, onReset, impressum, datenschutz, widerruf }) => (
  <div className="flex flex-col h-full">
    <PortalHeader subdomain={subdomain} onBack={onReset} isMobile={isMobile} showBack={false} />
    
    <div className="flex-1 flex flex-col items-center justify-center text-center">
      {/* Success Icon */}
      <div className="mb-4">
        <div className={`rounded-full bg-green-100 flex items-center justify-center mx-auto ${isMobile ? 'w-14 h-14' : 'w-16 h-16'}`}>
          <CheckCircle className={`text-green-600 ${isMobile ? 'w-8 h-8' : 'w-9 h-9'}`} />
        </div>
      </div>
      
      <h2 className={`font-bold text-gray-900 mb-1 ${isMobile ? 'text-base' : 'text-lg'}`}>Retoure erfolgreich!</h2>
      <p className={`text-gray-600 mb-4 ${isMobile ? 'text-[10px]' : 'text-xs'}`}>Wir haben dir eine E-Mail mit dem Retourenlabel gesendet.</p>
      
      {/* Next Steps */}
      <div className="w-full mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200 text-left">
        <h4 className={`font-semibold text-gray-900 mb-2 ${isMobile ? 'text-[10px]' : 'text-xs'}`}>Nächste Schritte:</h4>
        <ol className={`space-y-1.5 text-gray-700 ${isMobile ? 'text-[9px]' : 'text-[10px]'}`}>
          <li className="flex items-start gap-2">
            <span className="font-bold w-4 flex-shrink-0" style={{ color: primaryColor }}>1.</span>
            <span>Label herunterladen und ausdrucken</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-bold w-4 flex-shrink-0" style={{ color: primaryColor }}>2.</span>
            <span>Paket sicher verpacken</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-bold w-4 flex-shrink-0" style={{ color: primaryColor }}>3.</span>
            <span>Bei der Post/DHL abgeben</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-bold w-4 flex-shrink-0" style={{ color: primaryColor }}>4.</span>
            <span>Erstattung nach Wareneingang</span>
          </li>
        </ol>
      </div>
      
      {/* Actions */}
      <button className={`w-full rounded-lg font-medium text-white flex items-center justify-center gap-1.5 ${isMobile ? 'py-2 text-[10px]' : 'py-2.5 text-xs'}`} style={{ backgroundColor: primaryColor }}>
        <Download className={`${isMobile ? 'w-3 h-3' : 'w-3.5 h-3.5'}`} />
        Retourenlabel herunterladen
      </button>
      
      <button onClick={onReset} className={`w-full mt-2 rounded-lg font-medium border border-gray-300 text-gray-700 hover:bg-gray-50 ${isMobile ? 'py-2 text-[10px]' : 'py-2.5 text-xs'}`}>
        Neue Retoure anmelden
      </button>
    </div>
    
    <PortalFooter impressum={impressum} datenschutz={datenschutz} widerruf={widerruf} isMobile={isMobile} />
  </div>
);

// Progress Indicator
const ProgressIndicator = ({ currentStep, primaryColor, isMobile }) => (
  <div className="mb-4">
    <div className="flex items-center justify-between mb-1">
      {[2, 3, 4, 5].map((step, index) => (
        <div key={step} className="flex items-center flex-1">
          <div className={`rounded-full flex items-center justify-center font-bold ${isMobile ? 'w-5 h-5 text-[8px]' : 'w-6 h-6 text-[10px]'} ${currentStep >= step ? 'text-white' : 'bg-gray-200 text-gray-500'}`} style={currentStep >= step ? { backgroundColor: primaryColor } : {}}>
            {currentStep > step ? <Check className="w-3 h-3" /> : index + 1}
          </div>
          {index < 3 && <div className={`flex-1 h-0.5 mx-1 ${currentStep > step ? '' : 'bg-gray-200'}`} style={currentStep > step ? { backgroundColor: primaryColor } : {}} />}
        </div>
      ))}
    </div>
    <div className={`text-center text-gray-600 ${isMobile ? 'text-[8px]' : 'text-[10px]'}`}>Schritt {currentStep - 1} von 4</div>
  </div>
);

// Main Component
export default function PortalPreviewContent({ 
  logoPreview, 
  subdomain, 
  primaryColor, 
  backgroundStyle, 
  customBackground, 
  impressum, 
  datenschutz, 
  widerruf, 
  isMobile 
}) {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedReasons, setSelectedReasons] = useState({});

  const handleItemToggle = (itemId) => {
    setSelectedItems(prev => prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId]);
  };

  const handleReasonSelect = (itemId, reasonId) => {
    setSelectedReasons(prev => ({ ...prev, [itemId]: reasonId }));
  };

  const handleReset = () => {
    setCurrentStep(1);
    setSelectedItems([]);
    setSelectedReasons({});
  };

  // Background rendering
  const renderBackground = () => {
    if (backgroundStyle === 'minimal') return <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-gray-100" />;
    if (backgroundStyle === 'beach') return <img src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80" alt="Beach" className="absolute inset-0 w-full h-full object-cover" />;
    if (backgroundStyle === 'forest') return <img src="https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80" alt="Forest" className="absolute inset-0 w-full h-full object-cover" />;
    if (backgroundStyle === 'abstract') return <img src="https://images.unsplash.com/photo-1557683316-973673baf926?w=800&q=80" alt="Abstract" className="absolute inset-0 w-full h-full object-cover" />;
    if (backgroundStyle === 'custom' && customBackground) return <img src={customBackground} alt="Background" className="absolute inset-0 w-full h-full object-cover" />;
    return <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-gray-100" />;
  };

  return (
    <div className="w-full h-full relative overflow-auto">
      {renderBackground()}
      
      <div className={`absolute inset-0 flex items-center justify-center ${isMobile ? 'p-3' : 'p-4'}`}>
        <div className={`w-full bg-white rounded-xl shadow-2xl ${isMobile ? 'max-w-[240px] p-4' : 'max-w-xs p-5'}`}>
          
          {/* Logo */}
          {logoPreview && (
            <div className="flex justify-center mb-3">
              <img src={logoPreview} alt="Logo" className={`object-contain ${isMobile ? 'h-6' : 'h-8'}`} />
            </div>
          )}
          
          {/* Progress (only for steps 2-4) */}
          {currentStep > 1 && currentStep < 5 && (
            <ProgressIndicator currentStep={currentStep} primaryColor={primaryColor} isMobile={isMobile} />
          )}
          
          {/* Steps */}
          {currentStep === 1 && (
            <Step1 
              isMobile={isMobile} 
              subdomain={subdomain} 
              primaryColor={primaryColor} 
              onNext={() => setCurrentStep(2)} 
              impressum={impressum} 
              datenschutz={datenschutz} 
              widerruf={widerruf} 
            />
          )}
          {currentStep === 2 && (
            <Step2 
              isMobile={isMobile} 
              selectedItems={selectedItems} 
              onToggle={handleItemToggle} 
              primaryColor={primaryColor} 
              onNext={() => setCurrentStep(3)} 
              onBack={() => setCurrentStep(1)}
              subdomain={subdomain}
              impressum={impressum}
              datenschutz={datenschutz}
              widerruf={widerruf}
            />
          )}
          {currentStep === 3 && (
            <Step3 
              isMobile={isMobile} 
              selectedItems={selectedItems} 
              selectedReasons={selectedReasons} 
              onReasonSelect={handleReasonSelect} 
              primaryColor={primaryColor} 
              onNext={() => setCurrentStep(4)} 
              onBack={() => setCurrentStep(2)}
              subdomain={subdomain}
              impressum={impressum}
              datenschutz={datenschutz}
              widerruf={widerruf}
            />
          )}
          {currentStep === 4 && (
            <Step4 
              isMobile={isMobile} 
              selectedItems={selectedItems} 
              selectedReasons={selectedReasons} 
              primaryColor={primaryColor} 
              onNext={() => setCurrentStep(5)} 
              onBack={() => setCurrentStep(3)}
              subdomain={subdomain}
              impressum={impressum}
              datenschutz={datenschutz}
              widerruf={widerruf}
            />
          )}
          {currentStep === 5 && (
            <Step5 
              isMobile={isMobile} 
              subdomain={subdomain} 
              primaryColor={primaryColor} 
              onReset={handleReset}
              impressum={impressum}
              datenschutz={datenschutz}
              widerruf={widerruf}
            />
          )}
          
        </div>
      </div>
    </div>
  );
}