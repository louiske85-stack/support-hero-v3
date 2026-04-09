import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  ShoppingBag,
  Package,
  Truck,
  ChevronRight,
  ArrowUpRight
} from 'lucide-react';

export default function CustomerContextPanel({ email }) {
  if (!email) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <ShoppingBag className="w-6 h-6 text-slate-400" />
          </div>
          <p className="text-sm text-slate-500">Wählen Sie eine E-Mail aus</p>
        </div>
      </div>
    );
  }

  const orderContext = email.order_context || {};
  const customerEmail = email.from_email;
  const customerName = email.from_name || customerEmail.split('@')[0];

  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-3">
        {/* Kundeninfos Header */}
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600 px-1">Kundeninfos</h3>

        {/* Customer Card */}
        <div className="bg-white rounded-lg p-3 border border-slate-200">
          <div className="flex items-start gap-2.5 mb-3">
            <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {customerName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-slate-900 text-xs">{customerName}</h4>
              <p className="text-xs text-slate-600 truncate">{customerEmail}</p>
              {orderContext.customer_since && (
                <p className="text-xs text-slate-500 mt-1">Kunde seit {orderContext.customer_since}</p>
              )}
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-slate-600">Lifetime Value</span>
              <span className="font-bold text-slate-900 text-sm">{orderContext.lifetime_value || '€0'}</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-slate-600">Bestellungen</span>
              <span className="font-bold text-slate-900 text-sm">{orderContext.total_orders || '0'}</span>
            </div>
          </div>
        </div>

        {/* Bestellungen */}
        {(email.order_id || orderContext.order_number) && (
          <div>
            <div className="flex items-center justify-between px-1 mb-2">
              <h5 className="text-xs font-bold uppercase tracking-wide text-slate-600">Bestellungen</h5>
            </div>
            
            <div className="bg-white rounded-lg border border-slate-200 p-3 hover:border-slate-300 transition-colors duration-200">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1 min-w-0">
                  <p className="font-mono text-sm font-bold text-slate-900">#{orderContext.order_number || email.order_id}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {orderContext.order_date || new Date().toLocaleDateString('de-DE')}
                  </p>
                </div>
                <p className="font-bold text-slate-900 text-sm flex-shrink-0">{orderContext.total_price || '€0'}</p>
              </div>
              <div className="flex gap-1.5 flex-wrap">
                {orderContext.order_status && (
                  <Badge variant="outline" className="text-xs px-2 py-0.5">{orderContext.order_status}</Badge>
                )}
                {orderContext.fulfillment_status && (
                  <Badge variant="secondary" className="text-xs px-2 py-0.5">{orderContext.fulfillment_status}</Badge>
                )}
                {orderContext.financial_status && (
                  <Badge className="text-xs px-2 py-0.5 bg-green-100 text-green-700">{orderContext.financial_status}</Badge>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Versandinfo */}
        {orderContext.tracking_info?.number && (
          <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <Truck className="w-4 h-4 text-blue-600" />
              <span className="text-xs font-semibold text-blue-900">Tracking</span>
            </div>
            <p className="text-xs font-mono text-blue-900 mb-2 break-all">{orderContext.tracking_info.number}</p>
            {orderContext.tracking_info.url && (
              <a 
                href={orderContext.tracking_info.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-blue-600 hover:underline font-medium"
              >
                Tracking verfolgen →
              </a>
            )}
          </div>
        )}

        {/* Aktions-Buttons */}
        <div className="pt-2 space-y-2">
          <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-xs h-8 font-medium">
            <Package className="w-3.5 h-3.5 mr-2" />
            Bestellungen anzeigen
          </Button>
          <Button variant="outline" className="w-full text-xs h-8 font-medium">
            <ArrowUpRight className="w-3.5 h-3.5 mr-2" />
            Rücksendung
          </Button>
        </div>
      </div>
    </ScrollArea>
  );
}