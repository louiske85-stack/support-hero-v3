import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus,
  Trash2,
  Mail,
  Clock,
  ChevronLeft,
  MoreVertical,
  X,
  Loader2,
  Eye,
  ZoomIn,
  ZoomOut,
  GripVertical,
  Zap,
  Check,
  Settings,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import WaitNodePanel from './WaitNodePanel';
import EmailNodePanel from './EmailNodePanel';
import ConditionNodePanel from './ConditionNodePanel';
import TriggerNodePanel from './TriggerNodePanel';
import EndNodePanel from './EndNodePanel';

// ============ FLOW NODE CARD ============

function FlowNodeCard({ node, isSelected, onClick }) {
  const NODE_WIDTH = 320;
  
  // Selected border is always violet, icons vary by type
  const isEndUnconfigured = node.type === 'end' && !node.data.endType;
  const borderColor = isSelected ? '#7c3aed' : isEndUnconfigured ? '#f59e0b' : '#e5e7eb';
  const borderStyle = isEndUnconfigured && !isSelected ? 'dashed' : 'solid';

  return (
  <div
    onClick={onClick}
    className="cursor-pointer transition-all"
    style={{
      width: `${NODE_WIDTH}px`,
      border: `2px ${borderStyle} ${borderColor}`,
      borderRadius: '12px',
      boxShadow: isSelected ? '0 0 0 3px rgba(124,58,237,0.15)' : '0 2px 8px rgba(0,0,0,0.06)',
      backgroundColor: isEndUnconfigured ? '#fef3c7' : '#fff',
    }}
  >
      <div className="p-4">
        <div className="flex items-center gap-3">
          {/* Icon */}
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
            (node.type === 'trigger' || node.type === 'portal' || node.type === 'condition') ? 'bg-violet-100' : 'bg-gray-100'
          }`}>
            {node.type === 'trigger' && <Zap size={20} className="text-violet-600" />}
            {node.type === 'portal' && <Mail size={20} className="text-violet-600" />}
            {node.type === 'condition' && <Mail size={20} className="text-violet-600" />}
            {node.type === 'email' && <Mail size={20} className="text-gray-500" />}
            {node.type === 'wait' && <Clock size={20} className="text-gray-500" />}
            {node.type === 'end' && !node.data.endType && <Check size={20} className="text-amber-500" />}
            {node.type === 'end' && node.data.endType && <Check size={20} className="text-emerald-500" />}
          </div>
          
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-900 truncate">
              {node.type === 'trigger' && 'Trigger'}
              {node.type === 'portal' && 'Rückgabe-Check'}
              {node.type === 'condition' && 'Rückgabe-Check'}
              {node.type === 'email' && node.data.name}
              {node.type === 'wait' && 'Warten'}
              {node.type === 'end' && 'Ende'}
            
            </p>
            <p className="text-sm text-gray-500 truncate">
              {node.type === 'trigger' && 'Kunde meldet Retoure an'}
              {node.type === 'portal' && 'E-Mail: Vorab-Infos sammeln'}
              {node.type === 'condition' && 'E-Mail: Vorab-Infos sammeln'}
              {node.type === 'email' && `${node.data.prozent}% Erstattung`}
              {node.type === 'wait' && `${node.data.tage} Tage`}
              {node.type === 'end' && !node.data.endType && '⚠️ Konfiguration fehlt'}
              {node.type === 'end' && node.data.endType === 'return_address' && 'Retoure senden'}
              {node.type === 'end' && node.data.endType === 'keep_product' && `Produkt behalten (${node.data.keepRefundPercent ?? 100}%)`}
            </p>
          </div>
          
          {/* Wait node shows Abgelehnt badge */}
          {node.type === 'wait' && (
            <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs font-medium rounded">
              Abgelehnt → weiter
            </span>
          )}
          
          {(node.type === 'email' || node.type === 'wait' || node.type === 'condition' || node.type === 'portal') && (
            <button 
              type="button"
              onClick={(e) => e.stopPropagation()}
              className="p-1 text-gray-400 hover:text-gray-600"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      
      {node.type === 'portal' && (
        <div className="px-4 pb-3 pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-400 mb-1.5">Fragt ab:</p>
          <div className="flex flex-wrap gap-1.5">
            {node.data.requireReason !== false && (
              <span className="px-2 py-0.5 bg-violet-50 text-violet-600 text-xs font-medium rounded">Rückgabegrund</span>
            )}
            {node.data.requirePhoto && (
              <span className="px-2 py-0.5 bg-violet-50 text-violet-600 text-xs font-medium rounded">Foto/Video</span>
            )}
            {node.data.requireDescription && (
              <span className="px-2 py-0.5 bg-violet-50 text-violet-600 text-xs font-medium rounded">Beschreibung</span>
            )}
          </div>
        </div>
      )}
      {node.type === 'condition' && (
        <>
          <div className="px-4 pb-2">
            <p className="text-sm text-gray-400 truncate">
              &quot;{node.data.emailBetreff || 'Ihre Rücksendung – Wir benötigen weitere Informationen'}&quot;
            </p>
          </div>
          <div className="px-4 pb-3 pt-3 border-t border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <Mail size={12} />
              <span>Erste E-Mail</span>
            </div>
            <div className="flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full ${node.data.emailStatus === 'live' ? 'bg-emerald-500' : 'bg-gray-400'}`} />
              <span className={`text-xs font-medium ${node.data.emailStatus === 'live' ? 'text-emerald-600' : 'text-gray-600'}`}>
                {node.data.emailStatus === 'live' ? 'Live' : 'Entwurf'}
              </span>
            </div>
          </div>
        </>
      )}
      {node.type === 'email' && (
        <>
          <div className="px-4 pb-2">
            <p className="text-sm text-gray-400 truncate">
              &quot;{node.data.betreff || 'Alternative zu deiner Rücksendung...'}&quot;
            </p>
          </div>
          <div className="px-4 pb-3 pt-3 border-t border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <Zap size={12} />
              <span>Tag 0</span>
            </div>
            <div className="flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full ${node.data.status === 'live' ? 'bg-emerald-500' : 'bg-gray-400'}`} />
              <span className={`text-xs font-medium ${node.data.status === 'live' ? 'text-emerald-600' : 'text-gray-600'}`}>
                {node.data.status === 'live' ? 'Live' : 'Entwurf'}
              </span>
            </div>
          </div>
        </>
      )}
      {node.type === 'end' && !node.data.endType && (
        <div className="px-4 pb-3 pt-2 border-t border-amber-200">
          <p className="text-xs text-amber-700">Bitte konfigurieren</p>
        </div>
      )}
      {node.type === 'end' && node.data.endType === 'return_address' && (
        <div className="px-4 pb-3 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <span>📍</span>
            <span className="truncate">{node.data.returnAddress?.split('\n')[0] || 'Adresse konfigurieren'}</span>
          </div>
        </div>
      )}
      {node.type === 'end' && node.data.endType === 'keep_product' && (
        <div className="px-4 pb-3 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <span>💰</span>
            <span>{node.data.keepRefundPercent ?? 100}% Rückerstattung</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ============ SIDE EXIT (Angenommen) ============

function SideExit({ prozent, isSelected, onClick }) {
  return (
    <div className="relative w-full flex justify-center" style={{ height: '0px' }}>
      {/* Links: Angenommen (grün) - Exit aus dem Flow */}
      <div 
        className="absolute flex items-center"
        style={{ right: 'calc(50% + 170px)' }}
      >
        <div 
          onClick={onClick}
          className="cursor-pointer bg-white transition-all border border-emerald-200 rounded-lg px-4 py-2 flex items-center gap-2"
          style={{
            boxShadow: isSelected ? '0 0 0 3px rgba(16,185,129,0.2)' : '0 2px 6px rgba(0,0,0,0.05)',
          }}
        >
          <div className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center">
            <Check size={14} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-medium">Fertig</p>
            <p className="text-xs text-gray-500">{prozent}%</p>
          </div>
        </div>
        <div className="w-4 h-px bg-emerald-300" />
        <span className="px-2 py-0.5 bg-emerald-500 text-white text-xs font-medium rounded-full whitespace-nowrap">
          Angenommen
        </span>
        <div className="w-4 h-px bg-emerald-300" />
      </div>
      
      {/* Abzweigpunkt (grün) */}
      <div 
        className="absolute bg-emerald-500 rounded-full"
        style={{ left: 'calc(50% - 4px)', top: '-4px', width: '8px', height: '8px' }}
      />
    </div>
  );
}

// ============ ADD BUTTON ============

function AddButton({ isOpen, onToggle, onSelect, onClose }) {
  React.useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      const handleClick = () => onClose();
      document.addEventListener('click', handleClick);
      return () => document.removeEventListener('click', handleClick);
    }, 10);
    return () => clearTimeout(timer);
  }, [isOpen, onClose]);

  return (
    <div className="relative flex flex-col items-center py-1">
      {/* Top Line */}
      <div className="w-0.5 h-4 bg-gray-300" />
      
      {/* Button - LILA hover */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onToggle(); }}
        className="w-8 h-8 bg-white border border-gray-300 rounded-full flex items-center justify-center text-gray-400 hover:border-violet-500 hover:text-violet-600 hover:bg-violet-50 transition-colors z-10"
      >
        <Plus size={16} />
      </button>
      
      {/* Dropdown */}
      {isOpen && (
        <div 
          className="absolute top-12 left-1/2 -translate-x-1/2 z-50 bg-white rounded-xl shadow-lg border border-gray-200 p-2 min-w-[200px]"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="px-3 py-1.5 text-[11px] font-semibold text-gray-400 uppercase">Aktion hinzufügen</p>
          <AddMenuItem icon="📋" label="Rückgabe-Check" desc="Vorab-Informationen sammeln" color="#7c3aed" onClick={() => onSelect('condition')} />
          <AddMenuItem icon="✉️" label="E-Mail senden" desc="Angebot an Kunde" color="#6b7280" onClick={() => onSelect('email')} />
          <AddMenuItem icon="⏱️" label="Warten" desc="Zeit verzögern" color="#6b7280" onClick={() => onSelect('wait')} />
          <AddMenuItem icon="✓" label="Ende" desc="Flow beenden" color="#6b7280" onClick={() => onSelect('end')} />
        </div>
      )}
      
      {/* Bottom Line */}
      <div className="w-0.5 h-4 bg-gray-300" />
    </div>
  );
}

function AddMenuItem({ icon, label, desc, color, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3 w-full p-2.5 rounded-lg hover:bg-gray-50 text-left"
    >
      <div 
        className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
        style={{ backgroundColor: `${color}15` }}
      >
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-gray-900">{label}</p>
        <p className="text-xs text-gray-500">{desc}</p>
      </div>
    </button>
  );
}

// ============ VERTICAL CONNECTOR ============

function VerticalConnector({ short }) {
  return <div className={`w-0.5 bg-gray-300 ${short ? 'h-4' : 'h-6'}`} />;
}

// ============ NODE DETAILS SIDEBAR ============

function NodeDetailsSidebar({ node, onUpdate, onClose, onDelete, width, onResizeStart }) {
  return (
    <div 
      className="bg-white border-r border-gray-200 flex flex-col h-full relative"
      style={{ width: `${width}px`, minWidth: '280px', maxWidth: '500px' }}
    >
      {/* Resize Handle - LILA */}
      <div 
        className="absolute top-0 right-0 w-1 h-full cursor-ew-resize hover:bg-violet-400 transition-colors group z-10"
        onMouseDown={onResizeStart}
      >
        <div className="absolute top-1/2 -translate-y-1/2 right-0 translate-x-1/2 w-4 h-8 bg-gray-200 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <GripVertical className="w-3 h-3 text-gray-500" />
        </div>
      </div>
      
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xl">
            {node.type === 'email' && '✉️'}
            {node.type === 'wait' && '⏱️'}
            {node.type === 'split' && '◇'}
            {node.type === 'trigger' && '⚡'}
            {node.type === 'portal' && '📧'}
            {node.type === 'end' && '✓'}
          </span>
          <h2 className="text-base font-semibold">
            {node.type === 'email' && 'E-Mail Details'}
            {node.type === 'wait' && 'Wartezeit'}
            {node.type === 'split' && 'Bedingung'}
            {node.type === 'trigger' && 'Trigger'}
            {node.type === 'portal' && 'Rückgabe-Check'}
            {node.type === 'end' && 'Ende'}
          </h2>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          <X className="w-5 h-5" />
        </button>
      </div>
      
      {/* Content */}
      <div className="flex-1 overflow-auto p-5 space-y-5">
        
        {node.type === 'email' && (
          <>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <Label className="text-xs text-gray-500 mb-1.5 block">E-Mail Name</Label>
                <Input value={node.data.name} onChange={(e) => onUpdate({ name: e.target.value })} />
              </div>
              <div>
                <Label className="text-xs text-gray-500 mb-1.5 block">Status</Label>
                <Select value={node.data.status} onValueChange={(v) => onUpdate({ status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Entwurf</SelectItem>
                    <SelectItem value="live">Live</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <Label className="text-xs text-gray-500 mb-1.5 block">Erstattung</Label>
              <div className="flex items-center gap-2">
                <Input type="number" value={node.data.prozent} onChange={(e) => onUpdate({ prozent: parseInt(e.target.value) || 0 })} className="w-24" />
                <span className="text-gray-500">%</span>
              </div>
            </div>
            
            <hr className="border-gray-100" />
            
            <div>
              <p className="font-semibold text-sm mb-3">Betreff & Absender</p>
              <div className="space-y-3">
                <div>
                  <Label className="text-xs text-gray-500 mb-1.5 block">Betreffzeile *</Label>
                  <Input value={node.data.betreff} onChange={(e) => onUpdate({ betreff: e.target.value })} placeholder="z.B. Ihr persönliches Angebot" />
                </div>
              </div>
            </div>
            
            <hr className="border-gray-100" />
            
            <div className="flex-1 flex flex-col min-h-0">
              <Label className="text-xs text-gray-500 mb-1.5 block">E-Mail Inhalt</Label>
              <Textarea 
                value={node.data.inhalt} 
                onChange={(e) => onUpdate({ inhalt: e.target.value })} 
                className="flex-1 min-h-[200px] resize-none"
              />
              <p className="text-xs text-gray-400 mt-1.5">Variablen: {'{kunde_name}'}, {'{betrag}'}, {'{prozent}'}</p>
            </div>
          </>
        )}
        
        {node.type === 'wait' && (
          <>
            <div>
              <Label className="text-xs text-gray-500 mb-1.5 block">Wartezeit</Label>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Input type="number" value={node.data.tage} onChange={(e) => onUpdate({ tage: parseInt(e.target.value) || 0 })} className="w-20" />
                  <span className="text-sm text-gray-500">Tage</span>
                </div>
              </div>
            </div>
            <div className="p-4 bg-amber-50 rounded-xl">
              <p className="text-sm text-amber-800">⏱️ Der Flow wartet {node.data.tage} Tage bevor der nächste Schritt ausgeführt wird.</p>
            </div>
            <div className="p-4 bg-emerald-50 rounded-xl">
              <p className="text-sm text-emerald-800">✓ Wenn der Kunde annimmt, erhält er {node.data.exitProzent || 0}% Erstattung und der Flow endet.</p>
            </div>
          </>
        )}
        
        {node.type === 'trigger' && (
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-sm text-gray-600">⚡ Der Flow wird ausgelöst, wenn ein Kunde eine Retoure anmeldet.</p>
          </div>
        )}
        
        {node.type === 'portal' && (
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-sm text-gray-600">📧 Rückgabe-Check – klicke den Node im Flow an, um die Sidebar zu öffnen.</p>
          </div>
        )}
        
        {node.type === 'end' && (
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-sm text-gray-600">🏁 Der Flow endet hier. Der Kunde muss die Retoure zurücksenden.</p>
          </div>
        )}
        
      </div>
      
      {/* Footer - Speichern Button LILA */}
      <div className="px-5 py-4 border-t border-gray-200 flex gap-3">
        {node.type !== 'trigger' && node.type !== 'portal' && (
          <button 
            onClick={onDelete}
            className="flex items-center gap-1 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
          >
            <Trash2 size={16} />
            <span className="text-sm">Löschen</span>
          </button>
        )}
        <button 
          onClick={onClose}
          className="flex-1 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-lg"
        >
          Speichern
        </button>
      </div>
    </div>
  );
}

// ============ MAIN COMPONENT ============

export default function PartialRefundFlowBuilder({ flow, onBack }) {
  // Tree-based node structure with parentId and branch
  const [nodes, setNodes] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [showAddMenu, setShowAddMenu] = useState(null);
  const [zoom, setZoom] = useState(100);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [flowName, setFlowName] = useState(flow?.name || 'Partial Refund Flow');
  const [sidebarWidth, setSidebarWidth] = useState(360);
  const [hasChanges, setHasChanges] = useState(false);
  const isResizing = useRef(false);

  // Handle sidebar resize
  const handleResizeStart = (e) => {
    e.preventDefault();
    isResizing.current = true;
    document.addEventListener('mousemove', handleResize);
    document.addEventListener('mouseup', handleResizeEnd);
  };

  const handleResize = (e) => {
    if (!isResizing.current) return;
    setSidebarWidth(Math.min(Math.max(e.clientX, 280), 500));
  };

  const handleResizeEnd = () => {
    isResizing.current = false;
    document.removeEventListener('mousemove', handleResize);
    document.removeEventListener('mouseup', handleResizeEnd);
  };

  // Build nodes from stufen array
  const buildNodesFromStufen = (stufen) => {
    const linear = [
      { id: 'trigger', type: 'trigger', data: {} },
      { id: 'portal', type: 'portal', data: { requireReason: true, requirePhoto: false, requireDescription: false } },
      { id: 'condition-default', type: 'condition', data: { emailName: 'Rückgabe-Check', emailStatus: 'live', emailBetreff: 'Ihre Rücksendung – Weitere Informationen benötigt', emailInhalt: 'Hallo {{kunde_name}},\n\nvielen Dank für Ihre Nachricht zu Bestellung {{bestellnummer}}. Bevor wir Ihre Rücksendung bearbeiten können, benötigen wir noch folgende Informationen:\n\n• Warum möchten Sie das Produkt zurückgeben?\n• Bitte senden Sie uns ein Foto oder Video des Produkts\n• Beschreiben Sie bitte, was passiert ist\n\nBitte antworten Sie auf diese E-Mail mit den Informationen.\n\nBeste Grüße,\nIhr Kundenservice-Team', emailAbsender: '' } },
    ];
    
    stufen.forEach((stufe, i) => {
      linear.push({
        id: `email-${i}`,
        type: 'email',
        data: {
          name: stufe.name || `Angebot ${i + 1}`,
          prozent: stufe.prozent || stufe.percentage || 20,
          betreff: stufe.emailSubject || stufe.betreff || '',
          inhalt: stufe.emailBody || stufe.inhalt || '',
          status: stufe.status || 'live',
        },
      });
      
      if (i < stufen.length - 1) {
        linear.push({
          id: `wait-${i}`,
          type: 'wait',
          data: { tage: stufe.tage || stufe.waitDays || 2, exitProzent: stufe.prozent || stufe.percentage || 20 },
        });
      }
    });
    
    linear.push({
      id: 'end',
      type: 'end',
      data: { aktion: 'retoure_senden' },
    });
    
    return linear;
  };

  // Load settings and build tree
  useEffect(() => {
    // If the flow object has stufen from the CreateFlowModal, use those directly
    if (flow?.stufen?.length > 0) {
      setNodes(buildNodesFromStufen(flow.stufen));
      setLoading(false);
      return;
    }

    const loadSettings = async () => {
      try {
        const allSettings = await base44.entities.GlobalSettings.list();
        if (allSettings.length > 0 && allSettings[0].partial_refund_settings?.tiers?.length > 0) {
          const prs = allSettings[0].partial_refund_settings;
          const tiers = prs.tiers.map(t => ({
            name: t.name,
            prozent: t.percentage,
            tage: t.waitDays,
            emailSubject: t.emailSubject,
            emailBody: t.emailBody,
          }));
          setNodes(buildNodesFromStufen(tiers));
        } else {
          setNodes(buildNodesFromStufen([
            { prozent: 20, tage: 2, name: 'Angebot 1', betreff: 'Ihr persönliches Angebot - 20%' },
            { prozent: 30, tage: 3, name: 'Angebot 2', betreff: 'Verbessertes Angebot - 30%' },
            { prozent: 50, tage: 3, name: 'Angebot 3', betreff: 'Letztes Angebot - 50%' },
          ]));
        }
      } catch (error) {
        console.error('Error loading:', error);
        setNodes(buildNodesFromStufen([
          { prozent: 20, tage: 2, name: 'Angebot 1' },
          { prozent: 30, tage: 3, name: 'Angebot 2' },
          { prozent: 50, tage: 3, name: 'Angebot 3' },
        ]));
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, [flow]);

  const updateNode = (nodeId, updates) => {
    setNodes(nodes.map(n => n.id === nodeId ? { ...n, data: { ...n.data, ...updates } } : n));
    if (selectedNode?.id === nodeId) {
      setSelectedNode({ ...selectedNode, data: { ...selectedNode.data, ...updates } });
    }
    setHasChanges(true);
  };

  const addNodeAfter = (afterIndex, type) => {
    const newId = `${type}-${Date.now()}`;
    const defaultData = {
      email: { name: 'Neues Angebot', prozent: 40, betreff: '', inhalt: '', status: 'draft' },
      wait: { tage: 2, exitProzent: 40 },
      condition: { emailName: 'Rückgabe-Check', emailStatus: 'live', emailBetreff: 'Ihre Rücksendung – Weitere Informationen benötigt', emailInhalt: 'Hallo {{kunde_name}},\n\nvielen Dank für Ihre Nachricht zu Bestellung {{bestellnummer}}. Bevor wir Ihre Rücksendung bearbeiten können, benötigen wir noch folgende Informationen:\n\n• Warum möchten Sie das Produkt zurückgeben?\n• Bitte senden Sie uns ein Foto oder Video des Produkts\n• Beschreiben Sie bitte, was passiert ist\n\nBitte antworten Sie auf diese E-Mail mit den Informationen.\n\nBeste Grüße,\nIhr Kundenservice-Team', emailAbsender: '' },
      end: { aktion: 'retoure_senden' },
    };
    const newNode = {
      id: newId,
      type,
      data: defaultData[type] || { aktion: 'retoure_senden' },
    };
    
    const newNodes = [...nodes];
    newNodes.splice(afterIndex + 1, 0, newNode);
    setNodes(newNodes);
    setShowAddMenu(null);
    setSelectedNode(newNode);
    setHasChanges(true);
  };

  const deleteNode = (nodeId) => {
    if (nodeId === 'trigger' || nodeId === 'portal' || nodeId === 'end') return;
    setNodes(nodes.filter(n => n.id !== nodeId));
    setSelectedNode(null);
    setHasChanges(true);
  };

  const endNodeConfigured = nodes.find(n => n.type === 'end')?.data?.endType;

  const handleSave = async () => {
    // Validate end node
    const endNode = nodes.find(n => n.type === 'end');
    if (endNode && !endNode.data.endType) {
      toast.error('Bitte konfiguriere den End-Node (Rücksenderadresse oder Produkt behalten)');
      setSelectedNode(endNode);
      return;
    }
    setSaving(true);
    try {
      const allSettings = await base44.entities.GlobalSettings.list();
      
      // Convert tree to tiers (simplified)
      const emailNodes = nodes.filter(n => n.type === 'email');
      const tiers = emailNodes.map((email, i) => {
        const waitNode = nodes.find(n => n.parentId === email.id && n.type === 'wait');
        return {
          name: email.data.name,
          percentage: email.data.prozent,
          waitDays: i === 0 ? 0 : (waitNode?.data.tage || 2),
          active: true,
          emailActive: true,
          emailSubject: email.data.betreff,
          emailBody: email.data.inhalt,
        };
      });
      
      // Save portal node config
      const portalNode = nodes.find(n => n.type === 'portal');
      const portalConfig = portalNode ? portalNode.data : null;

      // Save condition node config
      const conditionNode = nodes.find(n => n.type === 'condition');
      const conditionConfig = conditionNode ? conditionNode.data : null;

      // Save end node config
      const endNode = nodes.find(n => n.type === 'end');
      const endConfig = endNode ? endNode.data : null;

      const partialRefundSettings = {
        enabled: true,
        auto_escalation: true,
        fallback_option: 'address',
        tiers,
        portal_config: portalConfig,
        condition_config: conditionConfig,
        end_config: endConfig,
      };

      if (allSettings.length > 0) {
        await base44.entities.GlobalSettings.update(allSettings[0].id, { partial_refund_settings: partialRefundSettings });
      } else {
        await base44.entities.GlobalSettings.create({ partial_refund_settings: partialRefundSettings });
      }
      
      setHasChanges(false);
      toast.success('Flow gespeichert!');
    } catch (error) {
      console.error('Error saving:', error);
      toast.error('Fehler beim Speichern');
    } finally {
      setSaving(false);
    }
  };

  // Render linear flow with side exits
  const renderLinearFlow = () => {
    return nodes.map((node, index) => (
      <React.Fragment key={node.id}>
        {/* Connector from previous (except first) */}
        {index > 0 && <VerticalConnector short={nodes[index - 1]?.type === 'wait'} />}
        
        {/* Side Exit after wait nodes */}
        {node.type === 'wait' && (
          <SideExit 
            prozent={node.data.exitProzent || nodes[index - 1]?.data?.prozent || 0}
            isSelected={false}
            onClick={() => {}}
          />
        )}
        
        {/* Main Node */}
        <FlowNodeCard 
          node={node}
          isSelected={selectedNode?.id === node.id}
          onClick={() => setSelectedNode(node)}
        />
        
        {/* Add Button (not after end node) */}
        {node.type !== 'end' && (
          <AddButton 
            isOpen={showAddMenu === index}
            onToggle={() => setShowAddMenu(showAddMenu === index ? null : index)}
            onSelect={(type) => addNodeAfter(index, type)}
            onClose={() => setShowAddMenu(null)}
          />
        )}
      </React.Fragment>
    ));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  const selectedNodeData = selectedNode ? nodes.find(n => n.id === selectedNode.id) : null;

  return (
    <div className="flex h-full bg-gray-50 overflow-hidden">
      
      {/* Left Sidebar */}
      {selectedNodeData && selectedNodeData.type === 'portal' ? (
        <TriggerNodePanel
          node={selectedNodeData}
          onUpdate={(updates) => updateNode(selectedNodeData.id, updates)}
          onClose={() => setSelectedNode(null)}
          width={sidebarWidth}
          onResizeStart={handleResizeStart}
        />
      ) : selectedNodeData && selectedNodeData.type === 'condition' ? (
        <ConditionNodePanel
          node={selectedNodeData}
          onUpdate={(updates) => updateNode(selectedNodeData.id, updates)}
          onClose={() => setSelectedNode(null)}
          onDelete={() => deleteNode(selectedNodeData.id)}
          width={sidebarWidth}
          onResizeStart={handleResizeStart}
        />
      ) : selectedNodeData && selectedNodeData.type === 'wait' ? (
        <WaitNodePanel
          node={selectedNodeData}
          onUpdate={(updates) => updateNode(selectedNodeData.id, updates)}
          onClose={() => setSelectedNode(null)}
          onDelete={() => deleteNode(selectedNodeData.id)}
          width={sidebarWidth}
          onResizeStart={handleResizeStart}
        />
      ) : selectedNodeData && selectedNodeData.type === 'email' ? (
        <EmailNodePanel
          node={selectedNodeData}
          onUpdate={(updates) => updateNode(selectedNodeData.id, updates)}
          onClose={() => setSelectedNode(null)}
          onDelete={() => deleteNode(selectedNodeData.id)}
          width={sidebarWidth}
          onResizeStart={handleResizeStart}
        />
      ) : selectedNodeData && selectedNodeData.type === 'end' ? (
        <EndNodePanel
          node={selectedNodeData}
          onUpdate={(updates) => updateNode(selectedNodeData.id, updates)}
          onClose={() => setSelectedNode(null)}
          onDelete={() => deleteNode(selectedNodeData.id)}
          width={sidebarWidth}
          onResizeStart={handleResizeStart}
        />
      ) : selectedNodeData ? (
        <NodeDetailsSidebar 
          node={selectedNodeData}
          onUpdate={(updates) => updateNode(selectedNodeData.id, updates)}
          onClose={() => setSelectedNode(null)}
          onDelete={() => deleteNode(selectedNodeData.id)}
          width={sidebarWidth}
          onResizeStart={handleResizeStart}
        />
      ) : null}
      
      {/* Main Canvas */}
      <div className="flex-1 flex flex-col">
        
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-lg font-semibold">{flowName}</h1>
              <p className="text-xs text-gray-500">{nodes.filter(n => n.type === 'email').length} E-Mails</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Unsaved changes indicator */}
            {hasChanges && (
              <span className="px-3 py-1 bg-amber-50 border border-amber-200 text-amber-700 text-xs font-medium rounded-full flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                Nicht gespeichert
              </span>
            )}
            {!hasChanges && (
              <span className="px-3 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium rounded-full flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                Gespeichert
              </span>
            )}
            
            <button className="flex items-center gap-1.5 px-3 py-1.5 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Eye size={16} />
              <span className="text-sm">Vorschau</span>
            </button>
            
            {/* Speichern - LILA or Orange warning */}
            <button 
              onClick={handleSave} 
              disabled={saving || !hasChanges}
              className="px-4 py-1.5 text-white text-sm font-medium rounded-lg disabled:opacity-50 transition-colors"
              style={{ backgroundColor: !endNodeConfigured && hasChanges ? '#f59e0b' : '#7c3aed' }}
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin inline" />}
              {!endNodeConfigured && hasChanges ? '⚠️ Speichern' : 'Speichern'}
            </button>
          </div>
        </div>
        
        {/* Canvas */}
        <div 
          className="flex-1 overflow-auto relative"
          style={{ backgroundImage: 'radial-gradient(#e5e7eb 1px, transparent 1px)', backgroundSize: '20px 20px' }}
        >
          {/* Zoom Controls */}
          <div className="fixed bottom-6 right-[220px] flex flex-col gap-2 z-10">
            <Button variant="outline" size="icon" onClick={() => setZoom(Math.min(zoom + 10, 150))}><ZoomIn className="w-4 h-4" /></Button>
            <div className="px-2 py-1 bg-white border border-gray-200 rounded-lg text-xs text-center">{zoom}%</div>
            <Button variant="outline" size="icon" onClick={() => setZoom(Math.max(zoom - 10, 50))}><ZoomOut className="w-4 h-4" /></Button>
          </div>
          
          {/* Flow Tree */}
          <div 
            className="flex flex-col items-center py-10 min-h-full"
            style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
          >
            {renderLinearFlow()}
          </div>
        </div>
      </div>
      
    </div>
  );
}