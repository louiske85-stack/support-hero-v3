import React from 'react';
import { CheckCircle, AlertTriangle, Clock, ShoppingBag, User } from 'lucide-react';

function statusBadge(status) {
  switch (status) {
    case 'auto':
      return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700"><span className="w-1.5 h-1.5 rounded-full bg-green-500" />Auto-gesendet</span>;
    case 'draft':
      return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-violet-100 text-violet-700"><span className="w-1.5 h-1.5 rounded-full bg-violet-600" />Entwurf</span>;
    case 'escalated':
      return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700"><span className="w-1.5 h-1.5 rounded-full bg-red-500" />Eskaliert</span>;
    case 'no-sop':
      return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-500"><span className="w-1.5 h-1.5 rounded-full bg-gray-400" />Kein SOP</span>;
    default:
      return null;
  }
}

function confidenceColor(conf) {
  if (conf >= 90) return 'text-green-600 font-semibold';
  if (conf >= 70) return 'text-amber-600 font-semibold';
  return 'text-red-600 font-semibold';
}

function MetaRow({ label, value, valueClass }) {
  return (
    <div className="flex items-start gap-4 py-2.5 border-b border-gray-50 last:border-0">
      <span className="w-36 flex-shrink-0 text-xs text-gray-400 pt-0.5">{label}</span>
      <span className={`text-sm text-gray-800 ${valueClass || ''}`}>{value}</span>
    </div>
  );
}

export default function DecisionDetail({ decision }) {
  if (!decision) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white text-gray-400 text-sm">
        Wähle eine Entscheidung aus
      </div>
    );
  }

  return (
    <div className="flex-1 flex overflow-hidden bg-white">
      {/* Main content */}
      <div className="flex-1 overflow-y-auto">
        {/* Top bar */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-gray-900 mb-0.5">{decision.subject}</h2>
            <p className="text-xs text-gray-400">{decision.ticketId} · {decision.customerEmail}</p>
          </div>
          {statusBadge(decision.status)}
        </div>

        <div className="px-6 py-5 space-y-6">

          {/* AI ENTSCHEIDUNG */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-px flex-1 bg-gray-100" />
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-2">AI ENTSCHEIDUNG</span>
              <div className="h-px flex-1 bg-gray-100" />
            </div>
            <div className="bg-gray-50 rounded-xl p-4 space-y-0">
              <MetaRow label="SOP verwendet" value={decision.sop || '—'} />
              <MetaRow label="Aktion" value={decision.actionDetail || '—'} />
              <MetaRow
                label="Konfidenz"
                value={decision.confidence != null ? `${decision.confidence}%` : '—'}
                valueClass={decision.confidence != null ? confidenceColor(decision.confidence) : ''}
              />
              <MetaRow
                label="Ausführung"
                value={decision.status === 'auto' ? 'Auto-gesendet ✓' : decision.status === 'draft' ? 'Entwurf erstellt' : decision.status === 'escalated' ? 'Eskaliert' : 'Kein SOP — übersprungen'}
              />
              <MetaRow label="Bearbeitungszeit" value={`${decision.executionTime} Sekunden`} />
            </div>
          </section>

          {/* GENERIERTE ANTWORT */}
          {decision.aiResponse && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <div className="h-px flex-1 bg-gray-100" />
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-2">GENERIERTE ANTWORT</span>
                <div className="h-px flex-1 bg-gray-100" />
              </div>
              <div className="bg-violet-50 rounded-xl px-5 py-4">
                <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-line">{decision.aiResponse}</p>
              </div>
            </section>
          )}

          {decision.status === 'escalated' && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <div className="h-px flex-1 bg-gray-100" />
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-2">ESKALATIONSGRUND</span>
                <div className="h-px flex-1 bg-gray-100" />
              </div>
              <div className="flex items-start gap-3 p-4 bg-red-50 rounded-xl border border-red-100">
                <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">Konfidenz zu niedrig für automatische Bearbeitung. Manueller Eingriff erforderlich.</p>
              </div>
            </section>
          )}

          {decision.status === 'no-sop' && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <div className="h-px flex-1 bg-gray-100" />
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-2">HINWEIS</span>
                <div className="h-px flex-1 bg-gray-100" />
              </div>
              <div className="flex items-start gap-3 p-4 bg-amber-50 rounded-xl border border-amber-100">
                <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-amber-700">Kein passender SOP gefunden. Erstelle einen neuen SOP für diesen Anfragetyp, um ihn künftig zu automatisieren.</p>
              </div>
            </section>
          )}

        </div>
      </div>

      {/* Right sidebar — customer data */}
      <div className="w-64 flex-shrink-0 border-l border-gray-100 overflow-y-auto">
        <div className="px-4 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-3">
            <User className="w-4 h-4 text-gray-400" />
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Kundendaten</span>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Lifetime Value</span>
              <span className="font-semibold text-gray-900">€{decision.customerLTV?.toFixed(2) ?? '—'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Bestellungen</span>
              <span className="font-semibold text-gray-900">{decision.customerOrders ?? '—'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Kunde seit</span>
              <span className="font-semibold text-gray-900">{decision.customerSince ?? '—'}</span>
            </div>
          </div>
        </div>

        {decision.orderId && (
          <div className="px-4 py-4">
            <div className="flex items-center gap-2 mb-3">
              <ShoppingBag className="w-4 h-4 text-gray-400" />
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Bestellung</span>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Bestell-ID</span>
                <span className="font-medium text-gray-800 font-mono text-xs">{decision.orderId}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Bestellwert</span>
                <span className="font-semibold text-gray-900">€{decision.orderValue?.toFixed(2)}</span>
              </div>
              {decision.refundAmount && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Erstattung</span>
                  <span className="font-semibold text-green-700">€{decision.refundAmount?.toFixed(2)}</span>
                </div>
              )}
            </div>
            {decision.refundAmount && (
              <div className="mt-3 flex items-center gap-2 text-xs text-green-600 bg-green-50 rounded-lg px-3 py-2">
                <CheckCircle className="w-3.5 h-3.5" />
                Erstattung veranlasst
              </div>
            )}
          </div>
        )}

        {/* Processing time pill */}
        <div className="px-4 pb-4">
          <div className="flex items-center gap-2 text-xs text-gray-400 bg-gray-50 rounded-lg px-3 py-2">
            <Clock className="w-3.5 h-3.5" />
            Bearbeitet in {decision.executionTime}s
          </div>
        </div>
      </div>
    </div>
  );
}