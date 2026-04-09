import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  ArrowLeft,
  Edit3,
  CheckCircle,
  Package,
  CreditCard,
  FileText,
  Clock,
  Plus,
  Circle,
  Truck,
  DollarSign,
  ChevronDown,
  Copy,
  PauseCircle,
  X,
  User,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import ReturnDetailPartialRefund from '@/components/returns/ReturnDetailPartialRefund';

const STRATEGY_STORAGE_KEY = 'returns_strategy';

// ============ MOCK DATA ============
const returnData = {
  id: '1003',
  status: 'approved',
  refundType: 'Erstattung',
  orderNumber: '1015',
  createdAt: '28. Januar 2026 um 18:36',
  currentStep: 2, // 0: Angemeldet, 1: Erhalten, 2: Genehmigt, 3: Erstattet, 4: Details
  
  customer: {
    name: 'Louis Keßler',
    email: 'louiske85@gmail.com',
    initials: 'LK',
  },
  
  order: {
    orderNumber: '1015',
    purchaseDate: '28. Januar 2026',
    processingTime: '+1 Tage',
  },
  
  items: [
    {
      id: 1,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200',
      title: 'Airwell Sinus Light™',
      description: '2 Month Kit: Airwell Sinus Light + 4 Tip Sets + FREE Gift',
      quantity: 1,
      reason: 'sysa',
      wish: 'Rückgabe',
    },
    {
      id: 2,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200',
      title: 'Airwell Sinus Light™',
      description: '4 Month Kit: Airwell Sinus Light + 8 Tip Sets + 2 FREE Gifts',
      quantity: 1,
      reason: 'default_return_reason',
      wish: 'Rückgabe',
    },
  ],
  
  shipping: {
    method: 'Eigener Versand',
    cost: 'Kostenlos',
  },
  
  financial: {
    refundAmount: '€0.00',
    refundStatus: 'RÜCKERSTATTUNG',
    itemCount: 2,
  },
  
  activities: [
    {
      icon: CheckCircle,
      title: 'Retoure genehmigt',
      author: 'elicommerce',
      timestamp: '28.01.2026, 18:36',
      description: 'Retoure wurde genehmigt und ist bereit zur Erstattung',
    },
    {
      icon: Package,
      title: 'Status geändert: Erhalten',
      author: 'elicommerce',
      timestamp: '28.01.2026, 18:36',
      description: 'Status wurde von "Angemeldet" auf "Erhalten" geändert',
    },
    {
      icon: null,
      title: 'Retoure angemeldet',
      author: 'Kunde',
      timestamp: '27.01.2026, 14:22',
      description: 'Kunde hat eine Retoure für 2 Artikel angemeldet',
    },
  ],
};

const steps = [
  { icon: CheckCircle, label: 'Angemeldet' },
  { icon: Package, label: 'Erhalten' },
  { icon: CheckCircle, label: 'Genehmigt' },
  { icon: CreditCard, label: 'Erstattet' },
  { icon: FileText, label: 'Details' },
];

// ============ COMPONENTS ============

function StepperItem({ icon: Icon, label, status }) {
  const styles = {
    completed: 'bg-violet-600 text-white',
    current: 'bg-violet-600 text-white ring-4 ring-violet-100',
    inactive: 'bg-gray-200 text-gray-400',
  };
  
  const textStyles = {
    completed: 'text-gray-900',
    current: 'text-violet-700 font-semibold',
    inactive: 'text-gray-400',
  };
  
  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${styles[status]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <span className={`text-xs sm:text-sm whitespace-nowrap ${textStyles[status]}`}>
        {label}
      </span>
    </div>
  );
}

function StepperLine({ status }) {
  return (
    <div className={`h-0.5 flex-1 mx-2 sm:mx-4 transition-all ${
      status === 'completed' ? 'bg-violet-600' : 'bg-gray-200'
    }`} />
  );
}

function ArticleCard({ image, title, description, quantity, reason, wish }) {
  return (
    <div className="flex gap-4 p-4 border border-gray-200 rounded-xl hover:border-gray-300 transition-colors">
      <div className="w-20 h-20 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden">
        {image ? (
          <img src={image} alt={title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-8 h-8 text-gray-300" />
          </div>
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
        <p className="text-sm text-gray-500 mb-3 truncate">{description}</p>
        
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <div>
            <span className="text-gray-500">Menge:</span>
            <span className="ml-1.5 font-medium text-gray-900">{quantity}</span>
          </div>
          <div>
            <span className="text-gray-500">Grund:</span>
            <span className="ml-1.5 font-medium text-gray-900">{reason}</span>
          </div>
          <div>
            <span className="text-gray-500">Wunsch:</span>
            <span className="ml-1.5 font-medium text-green-600">{wish}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ActivityItem({ icon: Icon, title, author, timestamp, description, isLast }) {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
          {Icon ? <Icon className="w-4 h-4 text-gray-500" /> : <Circle className="w-2 h-2 fill-gray-400 text-gray-400" />}
        </div>
        {!isLast && <div className="w-0.5 flex-1 bg-gray-200 mt-2" />}
      </div>
      
      <div className="flex-1 pb-6">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-1">
          <span className="font-medium text-gray-900">{title}</span>
          <span className="text-xs text-gray-400">{author} · {timestamp}</span>
        </div>
        {description && (
          <p className="text-sm text-gray-500">{description}</p>
        )}
      </div>
    </div>
  );
}

// ============ MAIN PAGE ============

export default function ReturnDetail() {
  const navigate = useNavigate();
  const [noteText, setNoteText] = useState('');
  const [strategy, setStrategy] = useState(null);
  
  // Load strategy from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STRATEGY_STORAGE_KEY);
    setStrategy(saved || 'klassisch');
  }, []);
  
  // Get returnId from URL
  const urlParams = new URLSearchParams(window.location.search);
  const returnId = urlParams.get('id') || returnData.id;
  
  const getStepStatus = (index) => {
    if (index < returnData.currentStep) return 'completed';
    if (index === returnData.currentStep) return 'current';
    return 'inactive';
  };
  
  // Render Partial Refund view if strategy is 'partial'
  if (strategy === 'partial') {
    return <ReturnDetailPartialRefund returnData={returnData} />;
  }
  
  // Loading state
  if (!strategy) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-violet-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-4 sm:px-6 py-4">
          {/* Breadcrumb */}
          <button 
            onClick={() => navigate(createPageUrl('Returns'))}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retouren</span>
            <span>/</span>
            <span className="text-gray-900">Retoure #{returnId}</span>
          </button>
          
          {/* Title + Actions */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <h1 className="text-2xl font-semibold text-gray-900">Retoure #{returnId}</h1>
                <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                  Genehmigt
                </span>
                <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-violet-100 text-violet-700">
                  {returnData.refundType}
                </span>
              </div>
              <p className="text-sm text-gray-500">
                {returnData.createdAt} · Bestellung {returnData.orderNumber}
              </p>
            </div>
            
            <Button variant="outline" className="gap-2 self-start">
              <Edit3 className="w-4 h-4" />
              Bearbeiten
            </Button>
          </div>
        </div>
        
        {/* Stepper */}
        <div className="px-4 sm:px-6 py-6 border-t border-gray-100 overflow-x-auto">
          <div className="flex items-center min-w-max">
            {steps.map((step, i) => (
              <React.Fragment key={step.label}>
                <StepperItem 
                  icon={step.icon} 
                  label={step.label} 
                  status={getStepStatus(i)} 
                />
                {i < steps.length - 1 && (
                  <StepperLine status={i < returnData.currentStep ? 'completed' : 'inactive'} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
      
      {/* Main Layout */}
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Content - 2/3 */}
          <div className="lg:col-span-2 space-y-6">
            {/* Angemeldete Artikel */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Package className="w-5 h-5 text-gray-400" />
                <h2 className="text-lg font-semibold text-gray-900">
                  Angemeldete Artikel ({returnData.items.length})
                </h2>
              </div>
              
              <div className="space-y-4">
                {returnData.items.map((item) => (
                  <ArticleCard key={item.id} {...item} />
                ))}
              </div>
              
              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 mt-6 pt-6 border-t border-gray-100">
                <Button variant="outline" className="gap-2">
                  <PauseCircle className="w-4 h-4" />
                  Hold
                </Button>
                <Button variant="outline" className="gap-2 border-red-300 bg-red-50 text-red-700 hover:bg-red-100 hover:text-red-800">
                  <X className="w-4 h-4" />
                  Ablehnen
                </Button>
              </div>
            </div>
            
            {/* Aktivitätsverlauf */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-gray-400" />
                <h2 className="text-lg font-semibold text-gray-900">Aktivitätsverlauf</h2>
              </div>
              
              {/* Add Note */}
              <div className="flex items-start gap-3 pb-6 border-b border-gray-100">
                <button className="w-8 h-8 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:border-violet-500 hover:text-violet-500 transition-colors flex-shrink-0">
                  <Plus className="w-4 h-4" />
                </button>
                <input 
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Notiz hinzufügen..."
                  className="flex-1 px-3 py-2 border-0 focus:ring-0 text-sm text-gray-600 placeholder-gray-400 bg-transparent"
                />
              </div>
              
              {/* Timeline */}
              <div className="mt-6">
                {returnData.activities.map((activity, i) => (
                  <ActivityItem 
                    key={i} 
                    {...activity} 
                    isLast={i === returnData.activities.length - 1} 
                  />
                ))}
              </div>
            </div>
          </div>
          
          {/* Sidebar - 1/3 */}
          <div className="space-y-4">
            {/* Retourendetails */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-4 h-4 text-gray-400" />
                <h3 className="font-semibold text-gray-900">Retourendetails</h3>
              </div>
              
              {/* Customer Info */}
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white font-medium text-sm">
                  {returnData.customer.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900">{returnData.customer.name}</div>
                  <div className="text-sm text-gray-500 truncate">{returnData.customer.email}</div>
                </div>
              </div>
              
              {/* Order Details */}
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Bestellnummer</span>
                  <button className="flex items-center gap-1 text-violet-600 hover:text-violet-700 font-medium">
                    <span>#{returnData.order.orderNumber}</span>
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Kaufdatum</span>
                  <span className="text-gray-900">{returnData.order.purchaseDate}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Bearbeitungszeit</span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                    {returnData.order.processingTime}
                  </span>
                </div>
              </div>
            </div>
            
            {/* Versandmethode */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-2 mb-4">
                <Truck className="w-4 h-4 text-gray-400" />
                <h3 className="font-semibold text-gray-900">Versandmethode</h3>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                  <Package className="w-5 h-5 text-orange-600" />
                </div>
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{returnData.shipping.method}</div>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                    {returnData.shipping.cost}
                  </span>
                </div>
              </div>
            </div>
            
            {/* Finanzübersicht */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-2 mb-4">
                <DollarSign className="w-4 h-4 text-gray-400" />
                <h3 className="font-semibold text-gray-900">Finanzübersicht</h3>
              </div>
              
              {/* Refund Status */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Erstattung</span>
                  <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-green-600 text-white tracking-wide">
                    {returnData.financial.refundStatus}
                  </span>
                </div>
                <div className="text-2xl font-bold text-gray-900">{returnData.financial.refundAmount}</div>
              </div>
              
              {/* Items Summary */}
              <div className="flex items-center gap-2 pt-4 border-t border-gray-100">
                <div className="flex -space-x-2">
                  {returnData.items.slice(0, 2).map((item, i) => (
                    <div 
                      key={i}
                      className="w-8 h-8 rounded-lg bg-gray-200 border-2 border-white overflow-hidden"
                    >
                      {item.image && (
                        <img src={item.image} alt="" className="w-full h-full object-cover" />
                      )}
                    </div>
                  ))}
                </div>
                <span className="text-sm text-gray-600">{returnData.financial.itemCount} Artikel</span>
                <button className="ml-auto flex items-center gap-1 text-sm text-violet-600 hover:text-violet-700 font-medium">
                  Details
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}