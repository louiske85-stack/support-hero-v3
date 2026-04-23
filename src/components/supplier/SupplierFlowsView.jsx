import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Workflow, Plus, Play, Pause, X, Check, ChevronDown, ChevronLeft, ChevronRight, Minus, Maximize2, Undo2, Redo2, MoreHorizontal, Edit3, BarChart3, Search, Trash2, Move, Star, ArrowRight, Sparkles, FileText, Filter as FilterIcon, Truck, AlertTriangle, User, Building2, Zap, Activity, ArrowUpDown, BellRing, Clock, UserCheck, Wand2, Mail, MessageCircle, MousePointer2, Hand, Copy, Flag, Power, PenSquare, GitBranch, Send, TrendingUp, TrendingDown, Expand, Minimize2, RotateCcw, Calendar } from 'lucide-react';
import { useSupplier } from './supplierContext';
import { TRIGGERS, CONDITIONS, ACTIONS, NODE_META, nodeLabel, TRIGGER_CONFIG_SCHEMAS } from './flowsLibrary';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Area, AreaChart } from 'recharts';
import { FLOW_TEMPLATES, FLOW_CATEGORIES } from './flowsTemplates';
import { KLAVIYO_TEMPLATES, KLAVIYO_CATEGORIES, VARIABLE_AUTO_MAPPING, fillTemplateVars } from './flowsKlaviyoTemplates';

// ─── DEFAULT FLOWS ───────────────────────────────────────────────────────────
// Brand sieht nur Brand-Flows. Dropship sieht zusätzlich Supplier-Push-Flows.
// Mail-/WhatsApp-Nodes werden NACH dem Template-Import (siehe useTemplate-Logik) pre-filled.
// Hier definieren wir die Default-Flows direkt mit dem Mail-Inhalt aus den Templates.
const _msg = (subject, body) => ({ subject, body });
const DEFAULT_FLOWS = [
  {
    id: 'f1', name: 'Versand-Bestätigung', active: true, runs: 142, lastRun: 'vor 2h',
    personas: ['brand', 'dropship'],
    nodes: [
      { id: 'n1', type: 'order_fulfilled', config: {} },
      { id: 'n2', type: 'klaviyo_mail',    config: _msg(
        'Dein Paket #{{order}} ist unterwegs 🚚',
        'Hi {{customer}},\n\ndein Paket ist heute losgeschickt mit {{carrier}}.\n\nTracking-Nr: {{tracking}}\nVoraussichtliche Zustellung: {{eta}}\n\nLive verfolgen:\n→ tracking-link.de/{{tracking}}\n\n{{shop}}'
      )},
      { id: 'n3', type: 'end' },
    ],
  },
  {
    id: 'f2', name: 'Pickup-Reminder', active: true, runs: 47, lastRun: 'vor 5h',
    personas: ['brand', 'dropship'],
    nodes: [
      { id: 'n1', type: 'usecase_detected', config: { useCase: 'pickup_required' } },
      { id: 'n2', type: 'wait',             config: { duration: '24h' } },
      { id: 'n3', type: 'klaviyo_mail',     config: _msg(
        'Reminder: Paket #{{order}} wartet noch',
        'Hi {{customer}},\n\nnur ein freundlicher Reminder — dein Paket wartet noch in der Packstation auf dich.\n\nFrist: {{eta}}\n\nFalls die Packstation nicht passt, sag uns Bescheid — wir können auch eine andere Adresse organisieren.\n\n{{shop}}'
      )},
      { id: 'n4', type: 'wait',             config: { duration: '24h' } },
      { id: 'n5', type: 'klaviyo_mail',     config: _msg(
        'Letzte Erinnerung: Paket #{{order}} läuft ab',
        'Hi {{customer}},\n\nletzte Erinnerung: dein Paket geht morgen zurück, wenn du es nicht abholst.\n\nWenn das nicht klappt, antworte einfach — wir finden eine Lösung.\n\n{{shop}}'
      )},
      { id: 'n6', type: 'end' },
    ],
  },
  {
    id: 'f3', name: 'Adresse korrigieren', active: true, runs: 12, lastRun: 'vor 5h',
    personas: ['brand', 'dropship'],
    nodes: [
      { id: 'n1', type: 'usecase_detected', config: { useCase: 'address_issue' } },
      { id: 'n2', type: 'klaviyo_mail',     config: _msg(
        'Wir brauchen deine Lieferadresse für #{{order}}',
        'Hi {{customer}},\n\nleider konnte dein Paket nicht zugestellt werden — die Adresse scheint nicht korrekt zu sein.\n\nBitte antworte einfach kurz auf diese Mail mit der vollständigen Lieferadresse, dann schicken wir das Paket sofort erneut los.\n\nDanke!\n{{shop}}'
      )},
      { id: 'n3', type: 'end' },
    ],
  },
  {
    id: 'f4', name: 'Zustellung-Welcome', active: true, runs: 89, lastRun: 'vor 1h',
    personas: ['brand', 'dropship'],
    nodes: [
      { id: 'n1', type: 'tracking_event', config: { event_types: ['delivered'] } },
      { id: 'n2', type: 'wait',           config: { duration: '2h' } },
      { id: 'n3', type: 'klaviyo_mail',   config: _msg(
        'Dein Paket ist da — viel Spaß! 🎁',
        'Hi {{customer}},\n\ndein Paket #{{order}} wurde erfolgreich zugestellt.\n\nFalls etwas nicht stimmt, das Produkt nicht funktioniert, oder du eine Anleitung brauchst — schreib uns einfach kurz, wir lösen das schnell.\n\n💚 Viel Freude!\nDein {{shop}}-Team'
      )},
      { id: 'n4', type: 'end' },
    ],
  },
  // ─── Dropship-only ────────────────────────────────────────────────────────
  {
    id: 'f5', name: 'Defekt → Supplier-Push', active: true, runs: 8, lastRun: 'vor 1 T',
    personas: ['dropship'],
    nodes: [
      { id: 'n1', type: 'usecase_detected',  config: { useCase: 'damaged_product' } },
      { id: 'n2', type: 'has_photo',         config: {} },
      { id: 'n3', type: 'whatsapp_supplier', config: _msg(null,
        '🔴 Defekt #{{order}} — {{customer}}\n\nProdukt: {{product}}\nWert: €{{value}}\nFoto: → image.link/abc\n\nReaktion?\n👍 = Ersatz freigeben (Draft Order auto)\n💰 = Refund\n❌ = Ablehnen + Notiz'
      )},
      { id: 'n4', type: 'wait',              config: { duration: '12h' } },
      { id: 'n5', type: 'shopify_draft',     config: {} },
      { id: 'n6', type: 'klaviyo_mail',      config: _msg(
        'Dein Ersatz für #{{order}} ist unterwegs',
        'Hi {{customer}},\n\nentschuldige bitte den Defekt — dein Ersatz ist heute rausgegangen.\n\nNeue Tracking-Nr: {{tracking}}\nVoraussichtlich am {{eta}} bei dir.\n\n{{shop}}'
      )},
      { id: 'n7', type: 'end' },
    ],
  },
  {
    id: 'f6', name: 'SLA-Eskalation Supplier', active: false, runs: 0, lastRun: '—',
    personas: ['dropship'],
    nodes: [
      { id: 'n1', type: 'sla_breach',        config: {} },
      { id: 'n2', type: 'whatsapp_supplier', config: _msg(null,
        'Hi @{{supplier}}, Sendung {{tracking}} hat SLA verletzt (jetzt {{days}} Tage über Plan). Bitte heute Status-Update geben.'
      )},
      { id: 'n3', type: 'wait',              config: { duration: '24h' } },
      { id: 'n4', type: 'notify_operator',   config: {} },
      { id: 'n5', type: 'end' },
    ],
  },
];

// ─── NODE BOX ────────────────────────────────────────────────────────────────
function AnalyzePill({ stats }) {
  const dropOff = stats.dropOff;
  const color = dropOff > 30 ? '#B91C1C' : dropOff > 15 ? '#B45309' : '#645CFF';
  const bg = dropOff > 30 ? '#FEE2E2' : dropOff > 15 ? '#FEF3C7' : '#EEF0FF';
  return (
    <div style={{
      marginTop: 6, display: 'inline-flex', alignItems: 'center', gap: 4,
      background: bg, color, fontSize: 10.5, fontWeight: 600,
      padding: '2px 7px', borderRadius: 999,
    }}>
      {dropOff > 15 ? <TrendingDown size={10} strokeWidth={2.2} /> : <TrendingUp size={10} strokeWidth={2.2} />}
      {stats.runs} · {100 - dropOff}%
    </div>
  );
}

// Deterministic pseudo-stats pro Node (kein Re-Random bei jedem Render)
function mockStatsFor(nodeId, type) {
  let h = 0;
  for (let i = 0; i < nodeId.length; i++) h = ((h << 5) - h + nodeId.charCodeAt(i)) | 0;
  const runs = 20 + Math.abs(h % 80);
  const dropOff = Math.abs((h >> 3) % (type === 'klaviyo_mail' ? 40 : type === 'whatsapp_customer' ? 25 : 12));
  return { runs, dropOff };
}

function NodeBox({ node, selected, onClick, mode, runStats }) {
  const meta = NODE_META[node.type] || NODE_META.wait;
  const isTrigger = meta.kind === 'trigger';
  const isEnd = node.type === 'end';
  const isCond = meta.kind === 'cond';

  if (isEnd) {
    return (
      <div onClick={onClick} style={{
        width: 36, height: 36, borderRadius: '50%',
        background: '#FFFFFF', border: selected ? '2px solid #0F172A' : '1.5px solid #CBD5E1',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
      }}>
        <Check size={16} color="#94A3B8" strokeWidth={2} />
      </div>
    );
  }

  // Trigger = colored circle with icon, label below
  if (isTrigger) {
    return (
      <div onClick={onClick} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}>
        <div style={{
          width: 56, height: 56, borderRadius: '50%',
          background: '#0F172A',
          border: selected ? '3px solid #645CFF' : '3px solid transparent',
          boxShadow: selected ? '0 0 0 3px rgba(100,92,255,0.15)' : '0 4px 10px -2px rgba(15,23,42,0.18)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'box-shadow 150ms, border-color 150ms',
        }}>
          <meta.Icon size={24} color="#FFFFFF" strokeWidth={1.8} />
        </div>
        <div style={{ marginTop: 6, fontSize: 11.5, fontWeight: 500, color: '#0F172A', maxWidth: 110, textAlign: 'center', lineHeight: 1.3 }}>
          {nodeLabel(node.type)}
        </div>
      </div>
    );
  }

  // Condition = small yellow square
  if (isCond) {
    return (
      <div onClick={onClick} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}>
        <div style={{
          width: 44, height: 44, borderRadius: 10,
          background: '#FEF3C7',
          border: selected ? '2px solid #B45309' : '1px solid #FDE68A',
          boxShadow: selected ? '0 0 0 3px rgba(180,83,9,0.15)' : '0 1px 3px rgba(0,0,0,0.04)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <meta.Icon size={20} color="#B45309" strokeWidth={1.8} />
        </div>
        <div style={{ marginTop: 6, fontSize: 11.5, fontWeight: 500, color: '#0F172A', maxWidth: 130, textAlign: 'center', lineHeight: 1.3 }}>
          {nodeLabel(node.type)}
        </div>
        {mode === 'analyze' && runStats && <AnalyzePill stats={runStats} />}
      </div>
    );
  }

  // Action = white square with icon (or logo), label below
  return (
    <div onClick={onClick} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}>
      <div style={{
        width: 48, height: 48, borderRadius: 10,
        background: '#FFFFFF',
        border: selected ? '2px solid #0F172A' : '1px solid #E2E8F0',
        boxShadow: selected ? '0 0 0 3px rgba(15,23,42,0.08), 0 4px 10px -2px rgba(15,23,42,0.10)' : '0 1px 3px rgba(0,0,0,0.04)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 150ms',
      }}>
        {meta.logo ? (
          <img src={meta.logo} alt="" style={{ width: 22, height: 22, objectFit: 'contain' }} />
        ) : (
          <meta.Icon size={22} color={meta.color} strokeWidth={1.8} />
        )}
      </div>
      <div style={{ marginTop: 6, fontSize: 11.5, fontWeight: 500, color: '#0F172A', maxWidth: 140, textAlign: 'center', lineHeight: 1.3 }}>
        {nodeLabel(node.type)}
      </div>
      {mode === 'analyze' && runStats && <AnalyzePill stats={runStats} />}
    </div>
  );
}

function Connector({ label, tone, onAdd, big, isDropTarget, onDragOver, onDragLeave, onDrop }) {
  const [hov, setHov] = useState(false);
  const baseColor = tone === 'ok' ? '#645CFF' : tone === 'err' ? '#EF4444' : '#B5BDCC';
  const accent = isDropTarget ? '#645CFF' : (hov && !tone ? '#645CFF' : baseColor);
  const lineWidth = isDropTarget ? 2 : (hov || tone ? 2 : 1.5);
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', height: isDropTarget ? 72 : (big ? 48 : 36), transition: 'height 150ms' }}>
      <span style={{ width: lineWidth, height: '100%', background: accent, transition: 'all 150ms', borderRadius: 1 }} />
      {label && (
        <span style={{
          position: 'absolute', top: '50%', left: 'calc(100% + 10px)', transform: 'translateY(-50%)',
          fontSize: 10.5, fontWeight: 600, color: accent, whiteSpace: 'nowrap',
          display: 'inline-flex', alignItems: 'center', gap: 4,
          background: tone === 'ok' ? '#EEF0FF' : 'transparent',
          padding: tone === 'ok' ? '2px 7px' : 0,
          borderRadius: 999,
        }}>
          {tone === 'ok' && <Check size={10} strokeWidth={2.5} />}
          {tone === 'err' && <X size={10} strokeWidth={2.5} />}
          {label}
        </span>
      )}
      {onAdd && !isDropTarget && (
        <button type="button" onClick={onAdd}
          style={{
            position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
            width: 22, height: 22, borderRadius: '50%',
            background: hov ? '#645CFF' : '#FFFFFF',
            boxShadow: hov ? '0 0 0 3px rgba(100,92,255,0.15)' : '0 0 0 1px rgba(226,232,240,0.9)',
            border: 'none',
            color: hov ? '#FFFFFF' : '#94A3B8',
            cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 120ms',
            opacity: hov ? 1 : 0.7,
          }}>
          <Plus size={12} strokeWidth={2.25} />
        </button>
      )}
      {isDropTarget && (
        <div style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          fontSize: 11, fontWeight: 600, color: '#645CFF', whiteSpace: 'nowrap',
          background: '#FFFFFF', padding: '6px 12px', borderRadius: 999,
          boxShadow: '0 0 0 2px #645CFF, 0 4px 12px rgba(100,92,255,0.2)',
        }}>
          Hier ablegen
        </div>
      )}
    </div>
  );
}

function BranchAddButton({ branch, onClick }) {
  const [hov, setHov] = useState(false);
  const isYes = branch === 'yes';
  const accent = isYes ? '#16A34A' : '#DC2626';
  const accentBg = isYes ? '#F0FDF4' : '#FEF2F2';
  return (
    <button type="button" onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        height: 30, padding: '0 12px 0 8px', borderRadius: 999,
        border: 'none', background: hov ? accent : '#FFFFFF',
        color: hov ? '#FFFFFF' : accent, cursor: 'pointer',
        fontSize: 11.5, fontWeight: 600, fontFamily: 'inherit',
        boxShadow: hov
          ? `0 4px 12px ${accent}33, 0 0 0 3px ${accent}1A`
          : `0 0 0 1.5px ${accent}, 0 1px 3px ${accent}1A`,
        transition: 'all 150ms', transform: hov ? 'translateY(-1px)' : 'translateY(0)',
      }}>
      <span style={{
        width: 16, height: 16, borderRadius: '50%',
        background: hov ? 'rgba(255,255,255,0.2)' : accentBg,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Plus size={10} strokeWidth={2.5} />
      </span>
      Schritt
    </button>
  );
}

function BranchColumn({ branch, nodeIds, allNodes, renderChain, onAddFirst }) {
  const isYes = branch === 'yes';
  const accent = isYes ? '#16A34A' : '#DC2626';
  const accentBg = isYes ? '#F0FDF4' : '#FEF2F2';
  const label = isYes ? 'Ja' : 'Nein';
  const hasNodes = nodeIds.length > 0;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 200, position: 'relative' }}>
      {/* Branch label pill at top */}
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        padding: '4px 10px', borderRadius: 999,
        background: accentBg, color: accent,
        fontSize: 10.5, fontWeight: 700, letterSpacing: '0.02em',
        boxShadow: `0 0 0 1px ${accent}40`,
        marginBottom: 8,
      }}>
        <span style={{ width: 5, height: 5, borderRadius: '50%', background: accent }} />
        {label}
      </div>
      {/* Vertical line down to first node or to add-button */}
      <span style={{ width: 1.5, height: 16, background: accent, borderRadius: 1, opacity: 0.55 }} />
      {hasNodes ? renderChain(nodeIds, branch) : null}
      {/* Add button at bottom of branch */}
      <div style={{ marginTop: hasNodes ? 4 : 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {hasNodes && <span style={{ width: 1.5, height: 14, background: accent, borderRadius: 1, opacity: 0.4, marginBottom: 4 }} />}
        <BranchAddButton branch={branch} onClick={onAddFirst} />
      </div>
    </div>
  );
}

function BranchSplit({ condNode, allNodes, renderChain, onAddToBranch }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', marginTop: 8 }}>
      {/* SVG fork from above to two branches */}
      <svg width="280" height="36" style={{ display: 'block' }}>
        <path d="M 140 0 L 140 12" stroke="#94A3B8" strokeWidth="1.5" fill="none" />
        <path d="M 140 12 Q 140 24, 56 24 L 56 36" stroke="#16A34A" strokeWidth="1.5" fill="none" />
        <path d="M 140 12 Q 140 24, 224 24 L 224 36" stroke="#DC2626" strokeWidth="1.5" fill="none" />
      </svg>
      <div style={{ display: 'flex', gap: 32, alignItems: 'flex-start' }}>
        <BranchColumn
          branch="yes"
          nodeIds={condNode.branches?.yes || []}
          allNodes={allNodes}
          renderChain={renderChain}
          onAddFirst={() => onAddToBranch(condNode.id, 'yes')}
        />
        <BranchColumn
          branch="no"
          nodeIds={condNode.branches?.no || []}
          allNodes={allNodes}
          renderChain={renderChain}
          onAddFirst={() => onAddToBranch(condNode.id, 'no')}
        />
      </div>
    </div>
  );
}

function TailConnector({ isDropTarget, onDragOver, onDragLeave, onDrop, onAdd, onEnd }) {
  const [hov, setHov] = useState(false);
  const accent = isDropTarget ? '#645CFF' : '#B5BDCC';
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', paddingTop: 4 }}>
      {/* Dashed Line — signalisiert: hier kommt noch was */}
      <span style={{
        width: isDropTarget ? 2 : 1.5, height: 32,
        backgroundImage: `linear-gradient(to bottom, ${accent} 60%, transparent 40%)`,
        backgroundSize: `1px 6px`, backgroundRepeat: 'repeat-y',
        transition: 'all 150ms', borderRadius: 1,
      }} />
      {isDropTarget ? (
        <div style={{
          marginTop: 4, fontSize: 11, fontWeight: 600, color: '#FFFFFF',
          background: '#645CFF', padding: '8px 14px', borderRadius: 999,
          boxShadow: '0 4px 12px rgba(100,92,255,0.3)',
        }}>
          Hier ablegen
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, marginTop: 4 }}>
          <button type="button" onClick={onAdd}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 7,
              height: 36, padding: '0 14px 0 10px', borderRadius: 999,
              border: 'none', background: hov ? '#645CFF' : '#FFFFFF',
              color: hov ? '#FFFFFF' : '#645CFF', cursor: 'pointer',
              fontSize: 12, fontWeight: 600, fontFamily: 'inherit',
              boxShadow: hov
                ? '0 6px 16px rgba(100,92,255,0.3), 0 0 0 4px rgba(100,92,255,0.12)'
                : '0 0 0 1.5px #645CFF, 0 2px 6px rgba(100,92,255,0.15)',
              transition: 'all 150ms',
              transform: hov ? 'translateY(-1px)' : 'translateY(0)',
            }}>
            <span style={{
              width: 18, height: 18, borderRadius: '50%',
              background: hov ? 'rgba(255,255,255,0.2)' : '#EEF0FF',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Plus size={11} strokeWidth={2.5} />
            </span>
            Nächsten Schritt hinzufügen
          </button>
          <button type="button" onClick={onEnd}
            style={{
              fontSize: 10.5, fontWeight: 500, color: '#94A3B8',
              background: 'transparent', border: 'none', cursor: 'pointer',
              fontFamily: 'inherit', padding: '2px 8px', borderRadius: 6,
              transition: 'color 120ms',
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#475569'}
            onMouseLeave={e => e.currentTarget.style.color = '#94A3B8'}>
            oder Flow hier beenden
          </button>
        </div>
      )}
    </div>
  );
}

function DropZone({ active, onDragOver, onDragLeave, onDrop }) {
  return (
    <div onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}
      style={{
        width: 280, height: active ? 60 : 8, borderRadius: 10,
        background: active ? '#FFFFFF' : 'transparent',
        boxShadow: active ? '0 0 0 2px #645CFF, 0 4px 12px rgba(100,92,255,0.15)' : 'none',
        transition: 'all 150ms',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 11, fontWeight: 600, color: '#645CFF',
        marginBottom: active ? 8 : 0,
      }}>
      {active && 'Hier als ersten Schritt ablegen'}
    </div>
  );
}

function QuickAddButton({ kind, label, onClick }) {
  const [hov, setHov] = useState(false);
  const variants = {
    trigger:   { bg: '#645CFF', fg: '#FFFFFF', Icon: Zap,          glow: 'rgba(100,92,255,0.4)' },
    condition: { bg: '#FFFFFF', fg: '#475569', Icon: GitBranch,    glow: 'rgba(100,116,139,0.25)', border: '1px solid rgba(226,232,240,0.9)' },
    action:    { bg: '#645CFF', fg: '#FFFFFF', Icon: Sparkles,     glow: 'rgba(100,92,255,0.4)' },
  };
  const v = variants[kind];
  return (
    <button type="button" onClick={onClick} title={label}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        position: 'relative',
        width: 42, height: 42, borderRadius: '50%',
        border: v.border || 'none', background: v.bg, cursor: 'pointer',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: hov
          ? `0 6px 18px ${v.glow}, 0 0 0 5px ${v.glow.replace('0.4','0.12').replace('0.25','0.08')}`
          : `0 2px 8px ${v.glow.replace('0.4','0.25').replace('0.25','0.1')}`,
        transform: hov ? 'scale(1.05)' : 'scale(1)',
        transition: 'all 150ms', fontFamily: 'inherit',
      }}>
      <v.Icon size={17} color={v.fg} strokeWidth={2} />
      {hov && (
        <span style={{
          position: 'absolute', right: 'calc(100% + 12px)', top: '50%', transform: 'translateY(-50%)',
          background: '#0F172A', color: '#FFFFFF', fontSize: 11.5, fontWeight: 500,
          padding: '6px 11px', borderRadius: 6, whiteSpace: 'nowrap',
          boxShadow: '0 4px 12px rgba(15,23,42,0.25)', pointerEvents: 'none',
        }}>
          {label}
          <span style={{ position: 'absolute', left: '100%', top: '50%', transform: 'translateY(-50%)', width: 0, height: 0, borderTop: '5px solid transparent', borderBottom: '5px solid transparent', borderLeft: '5px solid #0F172A' }} />
        </span>
      )}
    </button>
  );
}

const headerIconBtn = {
  width: 32, height: 32, borderRadius: 8,
  border: 'none', background: 'transparent', cursor: 'pointer',
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  transition: 'all 200ms cubic-bezier(0.34, 1.56, 0.64, 1)',
};

// ─── NODE LIBRARY (right panel — Triggers/Conditions/Actions tabs) ───────────
function NodeLibrary({ onAdd, onClose, initialTab = 'actions', onDragStart }) {
  const [tab, setTab] = useState(initialTab);
  const [search, setSearch] = useState('');
  useEffect(() => { setTab(initialTab); }, [initialTab]);
  const cat = tab === 'triggers' ? TRIGGERS : tab === 'conditions' ? CONDITIONS : ACTIONS;

  const filtered = cat.groups.map(g => ({
    ...g,
    items: g.items.filter(i => !search || i.label.toLowerCase().includes(search.toLowerCase())),
  })).filter(g => g.items.length > 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#FFFFFF' }}>
      {/* Header 52px */}
      <div style={{ height: 52, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 18px', borderBottom: '1px solid rgba(226,232,240,0.7)', flexShrink: 0 }}>
        <span style={{ fontSize: 13.5, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.005em' }}>Schritt hinzufügen</span>
        <button onClick={onClose} style={{ width: 28, height: 28, border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B', borderRadius: 6, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <X size={14} strokeWidth={1.75} />
        </button>
      </div>
      {/* Tabs — Tidio-Stil: Underline, lila aktiv */}
      <div style={{ display: 'flex', gap: 22, padding: '0 18px', borderBottom: '1px solid rgba(226,232,240,0.7)', flexShrink: 0 }}>
        {[
          { k: 'triggers', l: 'Auslöser' },
          { k: 'conditions', l: 'Bedingungen' },
          { k: 'actions', l: 'Aktionen' },
        ].map(t => {
          const active = tab === t.k;
          return (
            <button key={t.k} type="button" onClick={() => setTab(t.k)}
              style={{
                position: 'relative', height: 40, padding: '0 2px',
                border: 'none', background: 'transparent',
                cursor: 'pointer', fontSize: 12.5, fontWeight: active ? 600 : 500,
                color: active ? '#0F172A' : '#64748B', fontFamily: 'inherit',
              }}>
              {t.l}
              {active && <span style={{ position: 'absolute', left: 0, right: 0, bottom: -1, height: 2, background: '#645CFF', borderRadius: 2 }} />}
            </button>
          );
        })}
      </div>
      {/* Search */}
      <div style={{ padding: '12px 14px 8px', flexShrink: 0 }}>
        <div style={{ position: 'relative' }}>
          <Search size={12} color="#94A3B8" strokeWidth={1.8} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Suchen…"
            style={{ width: '100%', height: 30, fontSize: 12, border: '1px solid rgba(226,232,240,0.7)', borderRadius: 6, padding: '0 10px 0 28px', color: '#334155', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', background: '#FFFFFF' }} />
        </div>
      </div>
      {/* Liste — 2-Spalten-Grid wie Tidio */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 14px 14px' }}>
        {filtered.map(g => (
          <div key={g.label} style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 10.5, fontWeight: 600, color: '#64748B', padding: '8px 0 8px 4px', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#645CFF' }} />
              {g.label}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {g.items.map(item => {
                const meta = NODE_META[item.key] || NODE_META.wait;
                return (
                  <div key={item.key}
                    draggable
                    onDragStart={e => {
                      e.dataTransfer.setData('text/plain', item.key);
                      e.dataTransfer.effectAllowed = 'copy';
                      onDragStart?.(item.key);
                    }}
                    onClick={() => onAdd(item.key)}
                    title={item.desc}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '10px 10px', borderRadius: 8, cursor: 'grab',
                      background: '#FFFFFF',
                      boxShadow: '0 0 0 1px rgba(226,232,240,0.7)',
                      transition: 'all 120ms',
                      minHeight: 56,
                    }}
                    onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 0 0 1px rgba(100,92,255,0.35), 0 2px 6px rgba(100,92,255,0.08)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 0 0 1px rgba(226,232,240,0.7)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                    <span style={{
                      width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                      background: meta.kind === 'trigger' ? '#EEF0FF' : meta.kind === 'cond' ? '#FEF3C7' : '#F8F7FC',
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
                    }}>
                      {meta.logo ? (
                        <img src={meta.logo} alt="" style={{ width: 18, height: 18, objectFit: 'contain' }} />
                      ) : (
                        <item.Icon size={15} color={meta.kind === 'trigger' ? '#645CFF' : meta.kind === 'cond' ? '#B45309' : (meta.color || '#475569')} strokeWidth={1.7} />
                      )}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 11.5, fontWeight: 600, color: '#0F172A', lineHeight: 1.25, letterSpacing: '-0.005em' }}>{item.label}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── NODE CONFIG (right panel when node selected) ────────────────────────────
function NodeConfig({ node, onClose, onDelete }) {
  if (!node) return null;
  const meta = NODE_META[node.type] || NODE_META.wait;
  const kindLabel = meta.kind === 'trigger' ? 'Auslöser' : meta.kind === 'cond' ? 'Bedingung' : meta.kind === 'action' ? 'Aktion' : 'Warten';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header 52px */}
      <div style={{ height: 52, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 18px', borderBottom: '1px solid rgba(226,232,240,0.7)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <span style={{
            width: 30, height: 30, borderRadius: 8, flexShrink: 0,
            background: meta.kind === 'trigger' ? '#EEF0FF' : meta.kind === 'cond' ? '#FEF3C7' : '#F8F7FC',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
          }}>
            {meta.logo
              ? <img src={meta.logo} alt="" style={{ width: 16, height: 16, objectFit: 'contain' }} />
              : <meta.Icon size={14} color={meta.kind === 'trigger' ? '#645CFF' : meta.kind === 'cond' ? '#B45309' : (meta.color || '#475569')} strokeWidth={1.8} />}
          </span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 10, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 1 }}>{kindLabel}</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.005em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nodeLabel(node.type)}</div>
          </div>
        </div>
        <button onClick={onClose} style={{ width: 28, height: 28, border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B', borderRadius: 6, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <X size={14} strokeWidth={1.75} />
        </button>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px' }}>
        {/* Wait */}
        {node.type === 'wait' && (
          <Field label="Wartezeit">
            <select defaultValue={node.config?.duration || '24h'} style={selectStyle}>
              <option>1h</option><option>6h</option><option>12h</option><option>24h</option><option>48h</option><option>72h</option><option>1 Woche</option>
            </select>
          </Field>
        )}
        {/* Klaviyo / WhatsApp / Mail — In-App-Editor mit Variablen-Picker + Live-Preview */}
        {node.type === 'klaviyo_mail' && (
          <MailEditor node={node} channel="mail" sendVia="klaviyo" />
        )}
        {node.type === 'gmail_send' && (
          <MailEditor node={node} channel="mail" sendVia="gmail" />
        )}
        {node.type === 'whatsapp_customer' && (
          <MailEditor node={node} channel="whatsapp" sendVia="whatsapp" />
        )}
        {node.type === 'whatsapp_supplier' && (
          <MailEditor node={node} channel="whatsapp" sendVia="whatsapp" />
        )}
        {/* Trigger config — dynamisch aus TRIGGER_CONFIG_SCHEMAS */}
        {meta.kind === 'trigger' && TRIGGER_CONFIG_SCHEMAS[node.type] && (
          <>
            <div style={{ fontSize: 10.5, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 8 }}>
              Trigger-Kriterien
            </div>
            {TRIGGER_CONFIG_SCHEMAS[node.type].map(schema => (
              <SchemaField key={schema.key} schema={schema} value={node.config?.[schema.key]} />
            ))}
          </>
        )}
        {/* Condition config */}
        {meta.kind === 'cond' && (
          <>
            <Field label="Bedingung">
              <select defaultValue="check" style={selectStyle}>
                <option>Vorhanden / Wahr</option>
                <option>Nicht vorhanden / Falsch</option>
                <option>Größer als…</option>
                <option>Kleiner als…</option>
                <option>Enthält…</option>
              </select>
            </Field>
          </>
        )}
        {/* Shopify */}
        {node.type.startsWith('shopify_') && (
          <Field label="Wirkung">
            <select defaultValue="auto" style={selectStyle}>
              <option value="auto">Mit allen Artikeln aus Order</option>
              <option value="select">Nur bestimmte Artikel</option>
              <option value="custom">Custom Inhalte</option>
            </select>
          </Field>
        )}
        {/* notify_operator */}
        {node.type === 'notify_operator' && (
          <Field label="Wer wird benachrichtigt?">
            <select defaultValue="all" style={selectStyle}>
              <option value="all">Alle Operator</option>
              <option value="assigned">Zugewiesener Operator</option>
              <option value="custom">Bestimmte Person</option>
            </select>
          </Field>
        )}
      </div>
      <div style={{ display: 'flex', gap: 8, padding: '12px 18px', borderTop: '1px solid rgba(226,232,240,0.7)' }}>
        <button type="button" style={{ height: 34, padding: '0 14px', border: 'none', borderRadius: 8, background: '#645CFF', color: '#FFFFFF', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', flex: 1, boxShadow: '0 1px 2px rgba(100,92,255,0.3)' }}>
          Speichern
        </button>
        <button type="button" onClick={onDelete} title="Schritt löschen" style={{ width: 34, height: 34, borderRadius: 8, border: '1px solid rgba(226,232,240,0.7)', background: '#FFFFFF', color: '#94A3B8', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'inherit' }}
          onMouseEnter={e => { e.currentTarget.style.color = '#B91C1C'; e.currentTarget.style.background = '#FEF2F2'; e.currentTarget.style.borderColor = '#FECACA'; }}
          onMouseLeave={e => { e.currentTarget.style.color = '#94A3B8'; e.currentTarget.style.background = '#FFFFFF'; e.currentTarget.style.borderColor = 'rgba(226,232,240,0.7)'; }}>
          <Trash2 size={13} strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}

// ─── KLAVIYO TEMPLATE RENDERING ───────────────────────────────────────────────
// Echte HTML-Email-Templates werden in <iframe srcDoc> gerendert.
// Email-Client-safe HTML → identisch mit Production (gleiches HTML wird via Klaviyo-API verschickt).
// Card-Thumbnail: iframe natürlich gerendert (600px wide), via transform:scale auf Card-Größe gequetscht.

function KlaviyoIframePreview({ template, scale = 1, height = 'auto', withVars = true }) {
  if (!template?.html) return null;
  const html = withVars ? fillTemplateVars(template.html) : template.html;
  // Natürliche Email-Breite ist 600px + 32px outer-padding = ~664px. Wir lassen iframe auto-height messen.
  const iframeRef = useRef(null);
  const [contentHeight, setContentHeight] = useState(900);
  useEffect(() => {
    const f = iframeRef.current;
    if (!f) return;
    const resize = () => {
      try {
        const h = f.contentDocument?.body?.scrollHeight;
        if (h && h > 200) setContentHeight(h);
      } catch (_) {}
    };
    f.addEventListener('load', resize);
    const t = setInterval(resize, 500);
    return () => { f.removeEventListener('load', resize); clearInterval(t); };
  }, [html]);

  const naturalWidth = 700; // px container für 600er email + padding
  const wrapperHeight = height === 'auto' ? contentHeight * scale : height;
  return (
    <div style={{
      width: naturalWidth * scale,
      height: wrapperHeight,
      overflow: 'hidden',
      position: 'relative',
      pointerEvents: scale < 1 ? 'none' : 'auto',
    }}>
      <iframe
        ref={iframeRef}
        srcDoc={html}
        title={template.name}
        sandbox="allow-same-origin"
        scrolling="no"
        style={{
          width: naturalWidth, height: contentHeight,
          border: 'none', display: 'block',
          transform: `scale(${scale})`, transformOrigin: 'top left',
          background: '#F1F5F9',
        }}
      />
    </div>
  );
}

// Stub belassen für Backwards-Compat — alte block-basierte Templates werden nicht mehr verwendet.
function KlaviyoBlock_DEPRECATED({ block, accent, accentSoft, scale = 1, withVars = true }) {
  const s = (n) => Math.max(1, n * scale);
  const text = withVars ? fillVars(block.text) : block.text;

  if (block.type === 'logo') {
    return (
      <div style={{ textAlign: 'center', padding: `${s(20)}px ${s(24)}px ${s(8)}px` }}>
        <span style={{
          fontSize: s(20), fontWeight: 700,
          fontFamily: block.style === 'serif' ? 'Georgia, serif' : 'inherit',
          letterSpacing: '-0.02em', color: '#0F172A',
        }}>{block.text}</span>
      </div>
    );
  }
  if (block.type === 'hero') {
    const grad = block.gradient || ['#645CFF', '#8B84FF'];
    return (
      <div style={{
        height: s(block.height || 90),
        background: `linear-gradient(135deg, ${grad[0]} 0%, ${grad[1]} 100%)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: s(40), margin: `${s(8)}px ${s(24)}px`, borderRadius: s(8),
      }}>
        {block.emoji}
      </div>
    );
  }
  if (block.type === 'heading') {
    return (
      <h1 style={{
        fontSize: s(22), fontWeight: 700, color: '#0F172A',
        letterSpacing: '-0.018em', lineHeight: 1.25,
        margin: `${s(12)}px ${s(24)}px ${s(8)}px`,
      }}>{text}</h1>
    );
  }
  if (block.type === 'text') {
    return (
      <p style={{
        fontSize: s(13), lineHeight: 1.6,
        color: block.muted ? '#64748B' : '#334155',
        margin: `${s(8)}px ${s(24)}px`, whiteSpace: 'pre-wrap',
      }}>{text}</p>
    );
  }
  if (block.type === 'cta') {
    return (
      <div style={{ textAlign: 'center', padding: `${s(12)}px ${s(24)}px` }}>
        <span style={{
          display: 'inline-block', padding: `${s(11)}px ${s(22)}px`,
          background: accent, color: '#FFFFFF', borderRadius: s(8),
          fontSize: s(13), fontWeight: 600, letterSpacing: '-0.005em',
          boxShadow: `0 ${s(2)}px ${s(6)}px ${accent}33`,
        }}>{text}</span>
      </div>
    );
  }
  if (block.type === 'secondary-cta') {
    return (
      <div style={{ textAlign: 'center', padding: `${s(4)}px ${s(24)}px ${s(12)}px` }}>
        <span style={{
          display: 'inline-block', padding: `${s(10)}px ${s(20)}px`,
          background: '#FFFFFF', color: accent, borderRadius: s(8),
          fontSize: s(12.5), fontWeight: 500,
          boxShadow: `0 0 0 ${s(1)}px ${accent}40`,
        }}>{text}</span>
      </div>
    );
  }
  if (block.type === 'divider') {
    return <div style={{ height: 1, background: 'rgba(226,232,240,0.9)', margin: `${s(12)}px ${s(24)}px` }} />;
  }
  if (block.type === 'info-box') {
    const box_bg = block.urgent ? '#FEE2E2' : accentSoft;
    const box_color = block.urgent ? '#B91C1C' : accent;
    return (
      <div style={{
        margin: `${s(8)}px ${s(24)}px`, padding: `${s(11)}px ${s(13)}px`,
        background: box_bg, borderRadius: s(8),
        display: 'flex', alignItems: 'flex-start', gap: s(10),
      }}>
        <span style={{ fontSize: s(16), lineHeight: 1, flexShrink: 0, marginTop: s(1) }}>{block.icon}</span>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: s(11), fontWeight: 600, color: box_color, textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: s(2) }}>{block.title}</div>
          <div style={{ fontSize: s(12.5), color: '#0F172A', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{withVars ? fillVars(block.text) : block.text}</div>
        </div>
      </div>
    );
  }
  if (block.type === 'product') {
    return (
      <div style={{
        margin: `${s(12)}px ${s(24)}px`, padding: s(12),
        background: '#FFFFFF', borderRadius: s(10),
        display: 'flex', alignItems: 'center', gap: s(12),
        boxShadow: '0 0 0 1px rgba(226,232,240,0.7)',
      }}>
        <div style={{
          width: s(56), height: s(56), borderRadius: s(8),
          background: 'linear-gradient(135deg, #F1F5F9 0%, #E2E8F0 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          fontSize: s(24),
        }}>📦</div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: s(13), fontWeight: 600, color: '#0F172A', marginBottom: s(2) }}>{withVars ? fillVars(block.name) : block.name}</div>
          <div style={{ fontSize: s(12.5), color: accent, fontWeight: 600 }}>{withVars ? fillVars(block.price) : block.price}</div>
        </div>
      </div>
    );
  }
  if (block.type === 'options') {
    return (
      <div style={{ margin: `${s(8)}px ${s(24)}px`, display: 'flex', flexDirection: 'column', gap: s(6) }}>
        {block.items.map((opt, i) => (
          <div key={i} style={{
            padding: `${s(10)}px ${s(13)}px`, background: '#FFFFFF', borderRadius: s(8),
            boxShadow: `0 0 0 1px ${accent}33`,
            display: 'flex', alignItems: 'center', gap: s(10),
          }}>
            <span style={{
              width: s(20), height: s(20), borderRadius: '50%', background: accentSoft, color: accent,
              fontSize: s(11), fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>{i + 1}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: s(12.5), fontWeight: 600, color: '#0F172A' }}>{opt.label}</div>
              <div style={{ fontSize: s(11.5), color: '#64748B', marginTop: s(1) }}>{opt.desc}</div>
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (block.type === 'footer') {
    return (
      <div style={{
        padding: `${s(20)}px ${s(24)}px ${s(24)}px`, textAlign: 'center',
        borderTop: '1px solid rgba(226,232,240,0.7)',
      }}>
        <div style={{ fontSize: s(11.5), color: '#94A3B8', marginBottom: block.social ? s(10) : 0 }}>{withVars ? fillVars(block.text) : block.text}</div>
        {block.social && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: s(10) }}>
            {['IG','FB','X'].map(ic => (
              <span key={ic} style={{
                width: s(22), height: s(22), borderRadius: '50%', background: '#F1F5F9',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                fontSize: s(9), fontWeight: 700, color: '#64748B',
              }}>{ic}</span>
            ))}
          </div>
        )}
      </div>
    );
  }
  return null;
}

// KlaviyoEmailPreview: forward zu iframe-renderer (legacy callsites bleiben kompatibel)
function KlaviyoEmailPreview({ template, scale = 1, withVars = true }) {
  return <KlaviyoIframePreview template={template} scale={scale} withVars={withVars} />;
}

// ─── KLAVIYO TEMPLATE CARD (Thumbnail) ────────────────────────────────────────
function KlaviyoTemplateCard({ template, selected, onSelect, onPreview, suggested }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      onClick={onSelect}
      style={{
        position: 'relative', cursor: 'pointer',
        background: '#FFFFFF', borderRadius: 12,
        boxShadow: selected
          ? '0 0 0 2px #645CFF, 0 8px 24px rgba(100,92,255,0.18)'
          : hov
            ? '0 0 0 1px rgba(100,92,255,0.4), 0 6px 20px rgba(15,23,42,0.08)'
            : '0 0 0 1px rgba(226,232,240,0.7), 0 1px 3px rgba(15,23,42,0.04)',
        transition: 'all 150ms',
        transform: hov && !selected ? 'translateY(-2px)' : 'translateY(0)',
        overflow: 'hidden', display: 'flex', flexDirection: 'column',
      }}>
      {/* Suggested badge */}
      {suggested && (
        <div style={{
          position: 'absolute', top: 10, right: 10, zIndex: 2,
          display: 'inline-flex', alignItems: 'center', gap: 4,
          padding: '3px 8px', borderRadius: 999,
          background: '#FFFFFF', color: '#645CFF',
          fontSize: 9.5, fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase',
          boxShadow: '0 0 0 1px rgba(100,92,255,0.4), 0 2px 6px rgba(100,92,255,0.15)',
        }}>
          <Sparkles size={9} strokeWidth={2.2} /> Empfohlen
        </div>
      )}
      {/* Selected check */}
      {selected && (
        <div style={{
          position: 'absolute', top: 10, left: 10, zIndex: 2,
          width: 22, height: 22, borderRadius: '50%',
          background: '#645CFF', color: '#FFFFFF',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 2px 6px rgba(100,92,255,0.3)',
        }}>
          <Check size={12} strokeWidth={2.5} />
        </div>
      )}
      {/* Email preview — iframe rendered at 0.34 scale, fixed thumbnail viewport */}
      <div style={{
        background: 'linear-gradient(180deg, #F8FAFC 0%, #F1F5F9 100%)',
        padding: '12px 0 0', overflow: 'hidden', position: 'relative',
        height: 240, display: 'flex', justifyContent: 'center',
      }}>
        <div style={{
          width: 238, height: 228, overflow: 'hidden',
          borderRadius: 5,
          boxShadow: '0 6px 14px rgba(15,23,42,0.08), 0 0 0 1px rgba(226,232,240,0.7)',
          background: '#FFFFFF', position: 'relative',
        }}>
          <KlaviyoIframePreview template={template} scale={0.34} height={228} />
        </div>
      </div>
      {/* Meta footer */}
      <div style={{ padding: '12px 14px 14px', borderTop: '1px solid rgba(226,232,240,0.5)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.01em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{template.name}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{
              fontSize: 9.5, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '.05em',
              padding: '2px 6px', background: '#F1F5F9', borderRadius: 4,
            }}>{template.type === 'universal_content' ? 'Universal' : 'HTML'}</span>
            <span style={{ fontSize: 10.5, color: '#94A3B8' }}>aktualisiert {template.updated.slice(5)}</span>
          </div>
          <button type="button"
            onClick={(e) => { e.stopPropagation(); onPreview?.(template); }}
            style={{
              fontSize: 10.5, fontWeight: 500, color: '#645CFF',
              background: 'transparent', border: 'none', cursor: 'pointer',
              padding: 0, fontFamily: 'inherit',
              display: 'inline-flex', alignItems: 'center', gap: 3,
            }}>
            <Expand size={10} strokeWidth={2} /> Vorschau
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── KLAVIYO TEMPLATE PICKER (Grid + Filter) ──────────────────────────────────
function KlaviyoTemplatePicker({ selectedId, suggestedFor, onSelect, onPreview, onClose }) {
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('all');

  const filtered = useMemo(() => {
    return KLAVIYO_TEMPLATES.filter(t => {
      if (cat !== 'all' && t.category !== cat) return false;
      if (search && !t.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    }).sort((a, b) => b.updated.localeCompare(a.updated));
  }, [search, cat, suggestedFor]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#FAFBFC' }}>
      {/* Header — Connected to Klaviyo */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 18px', background: '#FFFFFF', borderBottom: '1px solid rgba(226,232,240,0.7)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{
            width: 30, height: 30, borderRadius: 8, background: '#0F172A',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
          }}>
            <img src="/logos/integrations/klaviyo.png" alt="" style={{ width: 18, height: 18, objectFit: 'contain' }} />
          </span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              Klaviyo verbunden
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#16A34A', boxShadow: '0 0 0 3px rgba(22,163,74,0.18)' }} />
            </div>
            <div style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>{filtered.length} Templates · klair@klaviyo.com</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <a href="https://www.klaviyo.com/email-templates" target="_blank" rel="noreferrer"
            style={{
              fontSize: 11.5, fontWeight: 500, color: '#475569',
              padding: '7px 11px', borderRadius: 7, background: '#F1F5F9',
              textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 5,
            }}>
            <Plus size={11} strokeWidth={2} /> Neues Template in Klaviyo
            <ArrowRight size={9} strokeWidth={2} />
          </a>
          {onClose && (
            <button type="button" onClick={onClose}
              style={{ width: 30, height: 30, borderRadius: 7, border: 'none', background: '#F1F5F9', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#64748B' }}>
              <X size={14} strokeWidth={1.8} />
            </button>
          )}
        </div>
      </div>

      {/* Search + categories */}
      <div style={{ padding: '12px 18px 0', background: '#FFFFFF' }}>
        <div style={{ position: 'relative', marginBottom: 10 }}>
          <Search size={13} color="#94A3B8" strokeWidth={1.8} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Templates durchsuchen…"
            style={{
              width: '100%', height: 34, fontSize: 12.5,
              padding: '0 12px 0 32px', borderRadius: 8,
              border: '1px solid rgba(226,232,240,0.8)', background: '#FAFBFC',
              outline: 'none', fontFamily: 'inherit', color: '#334155', boxSizing: 'border-box',
            }} />
        </div>
        <div style={{ display: 'flex', gap: 6, paddingBottom: 12, overflowX: 'auto' }}>
          {KLAVIYO_CATEGORIES.map(c => {
            const active = cat === c.key;
            return (
              <button key={c.key} type="button" onClick={() => setCat(c.key)}
                style={{
                  padding: '6px 12px', borderRadius: 999,
                  border: 'none', cursor: 'pointer', fontFamily: 'inherit',
                  fontSize: 11.5, fontWeight: active ? 600 : 500,
                  background: active ? '#645CFF' : '#F1F5F9',
                  color: active ? '#FFFFFF' : '#64748B',
                  whiteSpace: 'nowrap',
                  boxShadow: active ? '0 1px 3px rgba(100,92,255,0.25)' : 'none',
                  transition: 'all 120ms',
                }}>{c.label}</button>
            );
          })}
        </div>
      </div>

      {/* Info-Banner: Templates kommen aus Klaviyo-Account */}
      <div style={{
        margin: '12px 18px 0', padding: '10px 14px',
        background: '#F8F7FC', borderRadius: 8,
        boxShadow: '0 0 0 1px rgba(100,92,255,0.18)',
        display: 'flex', alignItems: 'flex-start', gap: 10,
      }}>
        <Sparkles size={13} color="#645CFF" strokeWidth={2} style={{ marginTop: 2, flexShrink: 0 }} />
        <div style={{ fontSize: 11.5, color: '#475569', lineHeight: 1.5 }}>
          Templates werden live aus deinem Klaviyo-Account gepullt (<code style={{ fontSize: 10.5, padding: '1px 5px', background: '#FFFFFF', borderRadius: 3, color: '#475569' }}>GET /api/templates/</code>). Beim Versand schickt der Flow ein Klaviyo-Event mit Template-ID + Variablen — Klaviyo rendert + sendet.
        </div>
      </div>

      {/* Grid */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 18px 22px' }}>
        {filtered.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '60px 20px',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
          }}>
            <span style={{
              width: 56, height: 56, borderRadius: '50%',
              background: 'linear-gradient(135deg, #F1F5F9 0%, #E2E8F0 100%)',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Mail size={22} color="#94A3B8" strokeWidth={1.6} />
            </span>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 4 }}>
                {search ? 'Keine Templates gefunden' : 'Du hast noch keine Klaviyo-Templates'}
              </div>
              <div style={{ fontSize: 12.5, color: '#64748B', maxWidth: 320, lineHeight: 1.5 }}>
                {search
                  ? 'Versuch eine andere Suche oder wähle eine andere Kategorie.'
                  : 'Erstelle dein erstes Template in Klaviyo — mit echten Brand-Assets, Fonts und Bildern. Es taucht hier automatisch auf.'}
              </div>
            </div>
            {!search && (
              <a href="https://www.klaviyo.com/email-templates" target="_blank" rel="noreferrer"
                style={{
                  marginTop: 4, display: 'inline-flex', alignItems: 'center', gap: 6,
                  height: 36, padding: '0 16px', borderRadius: 8,
                  background: '#645CFF', color: '#FFFFFF', textDecoration: 'none',
                  fontSize: 12.5, fontWeight: 600,
                  boxShadow: '0 2px 6px rgba(100,92,255,0.25)',
                }}>
                <Plus size={12} strokeWidth={2.2} /> Template in Klaviyo erstellen
                <ArrowRight size={11} strokeWidth={2} />
              </a>
            )}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(238px, 1fr))', gap: 14 }}>
            {filtered.map(t => (
              <KlaviyoTemplateCard
                key={t.id}
                template={t}
                selected={selectedId === t.id}
                suggested={false}
                onSelect={() => onSelect(t)}
                onPreview={onPreview}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── KLAVIYO TEMPLATE PREVIEW MODAL (Fullscreen) ──────────────────────────────
function KlaviyoTemplatePreviewModal({ template, onClose, onUse }) {
  const [device, setDevice] = useState('desktop');
  if (!template) return null;
  const widthMap = { desktop: 600, mobile: 360 };
  return (
    <div onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', zIndex: 200,
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
      }}>
      <div onClick={e => e.stopPropagation()}
        style={{
          width: 'min(820px, 100%)', maxHeight: '90vh',
          background: '#FFFFFF', borderRadius: 14,
          boxShadow: '0 24px 64px rgba(15,23,42,0.3)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
        }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 20px', borderBottom: '1px solid rgba(226,232,240,0.7)',
        }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 10.5, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 3 }}>Klaviyo Template-Vorschau</div>
            <div style={{ fontSize: 16, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.015em' }}>{template.name}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {/* Device toggle */}
            <div style={{ display: 'inline-flex', gap: 2, padding: 3, background: '#F1F5F9', borderRadius: 8 }}>
              {['desktop', 'mobile'].map(d => {
                const active = device === d;
                return (
                  <button key={d} type="button" onClick={() => setDevice(d)}
                    style={{
                      height: 28, padding: '0 11px', borderRadius: 6, border: 'none', cursor: 'pointer',
                      fontSize: 11.5, fontWeight: active ? 600 : 500, fontFamily: 'inherit',
                      background: active ? '#FFFFFF' : 'transparent',
                      color: active ? '#0F172A' : '#64748B',
                      boxShadow: active ? '0 1px 2px rgba(15,23,42,0.06)' : 'none',
                    }}>{d === 'desktop' ? 'Desktop' : 'Mobile'}</button>
                );
              })}
            </div>
            <button type="button" onClick={onClose}
              style={{ width: 30, height: 30, borderRadius: 7, border: 'none', background: '#F1F5F9', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#64748B' }}>
              <X size={14} strokeWidth={1.8} />
            </button>
          </div>
        </div>

        {/* Preview viewport */}
        <div style={{
          flex: 1, overflowY: 'auto', padding: 24,
          background: 'linear-gradient(180deg, #F8FAFC 0%, #F1F5F9 100%)',
          display: 'flex', justifyContent: 'center', alignItems: 'flex-start',
        }}>
          <div style={{
            width: widthMap[device], maxWidth: '100%',
            borderRadius: 10, overflow: 'hidden',
            boxShadow: '0 16px 32px rgba(15,23,42,0.12), 0 0 0 1px rgba(226,232,240,0.6)',
            transition: 'width 200ms', background: '#FFFFFF',
          }}>
            <KlaviyoIframePreview template={template} scale={device === 'desktop' ? 1 : 0.6} />
          </div>
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '14px 20px', borderTop: '1px solid rgba(226,232,240,0.7)', gap: 12,
        }}>
          <div style={{ fontSize: 11.5, color: '#64748B' }}>
            Variablen mit Sample-Daten ersetzt. Live-Versand nutzt echte Order-Daten.
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <a href="https://www.klaviyo.com/email-templates" target="_blank" rel="noreferrer"
              style={{
                height: 34, padding: '0 12px', borderRadius: 8,
                border: '1px solid rgba(226,232,240,0.8)', background: '#FFFFFF',
                color: '#475569', fontSize: 12, fontWeight: 500,
                textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 5,
              }}>
              In Klaviyo bearbeiten <ArrowRight size={11} strokeWidth={1.9} />
            </a>
            {onUse && (
              <button type="button" onClick={() => { onUse(template); onClose(); }}
                style={{
                  height: 34, padding: '0 16px', borderRadius: 8, border: 'none',
                  background: '#645CFF', color: '#FFFFFF', fontSize: 12, fontWeight: 600,
                  cursor: 'pointer', fontFamily: 'inherit',
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  boxShadow: '0 1px 3px rgba(100,92,255,0.3)',
                }}>
                <Check size={12} strokeWidth={2} /> Dieses Template verwenden
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── VARIABLE MAPPING PANEL ───────────────────────────────────────────────────
function VariableMappingPanel({ mapping, onChange }) {
  const flowVars = ['customer', 'order', 'tracking', 'eta', 'carrier', 'shop', 'product', 'value'];
  return (
    <div style={{
      padding: 12, borderRadius: 8, background: '#FAFBFC',
      boxShadow: '0 0 0 1px rgba(226,232,240,0.6)',
    }}>
      <div style={{ fontSize: 10.5, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 10 }}>
        Variablen-Mapping
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {flowVars.map(v => (
          <div key={v} style={{ display: 'grid', gridTemplateColumns: '1fr 14px 1.2fr', gap: 8, alignItems: 'center' }}>
            <code style={{
              fontSize: 11, padding: '5px 8px', borderRadius: 5,
              background: '#FFFFFF', color: '#475569',
              boxShadow: '0 0 0 1px rgba(226,232,240,0.7)',
              fontFamily: 'ui-monospace, SFMono-Regular, monospace', textAlign: 'center',
            }}>{`{{${v}}}`}</code>
            <ArrowRight size={12} color="#94A3B8" strokeWidth={1.9} />
            <input type="text"
              value={mapping[v] ?? VARIABLE_AUTO_MAPPING[v] ?? ''}
              onChange={e => onChange({ ...mapping, [v]: e.target.value })}
              style={{
                fontSize: 11.5, padding: '6px 9px', borderRadius: 5,
                border: '1px solid rgba(226,232,240,0.8)', background: '#FFFFFF',
                color: '#334155', outline: 'none', fontFamily: 'ui-monospace, SFMono-Regular, monospace',
              }} />
          </div>
        ))}
      </div>
      <div style={{ fontSize: 10.5, color: '#94A3B8', marginTop: 10, lineHeight: 1.5 }}>
        Diese Variablen werden beim Versand als Klaviyo Event-Properties übergeben.
      </div>
    </div>
  );
}

// ─── MAIL/MESSAGE EDITOR ──────────────────────────────────────────────────────
const FLOW_VARIABLES = [
  { key: 'customer', label: 'Kunde', sample: 'Sophie Richter' },
  { key: 'order',    label: 'Order-Nr',    sample: '1428' },
  { key: 'tracking', label: 'Tracking-Nr', sample: 'DHL-12345-67890' },
  { key: 'eta',      label: 'ETA',         sample: '17.04.2026' },
  { key: 'carrier',  label: 'Carrier',     sample: 'DHL' },
  { key: 'shop',     label: 'Shop',        sample: 'Klair Shop' },
  { key: 'product',  label: 'Produkt',     sample: 'klair Filter Duschkopf' },
  { key: 'value',    label: 'Wert (€)',    sample: '39.99' },
];

function MailEditor({ node, channel = 'mail', sendVia = 'klaviyo', suggestedFor }) {
  const initialSubject = node.config?.subject || '';
  const initialBody = node.config?.body || '';
  const [subject, setSubject] = useState(initialSubject);
  const [body, setBody] = useState(initialBody);
  const [recipient, setRecipient] = useState(node.config?.recipient || (channel === 'whatsapp' ? 'customer' : 'customer'));
  const [showPreview, setShowPreview] = useState(false);
  const bodyRef = useRef(null);

  // Klaviyo-Template-Mode (nur für Mail mit sendVia=klaviyo verfügbar)
  const klaviyoCapable = channel === 'mail' && sendVia === 'klaviyo';
  const [mode, setMode] = useState(node.config?.klaviyoTemplateId ? 'klaviyo' : 'inline'); // 'inline' | 'klaviyo'
  const [klaviyoTemplateId, setKlaviyoTemplateId] = useState(node.config?.klaviyoTemplateId || null);
  const [varMapping, setVarMapping] = useState(node.config?.variableMapping || {});
  const [pickerOpen, setPickerOpen] = useState(false);
  const [previewTpl, setPreviewTpl] = useState(null);
  const selectedKlaviyoTpl = klaviyoTemplateId ? KLAVIYO_TEMPLATES.find(t => t.id === klaviyoTemplateId) : null;

  // Reset when switching nodes
  useEffect(() => {
    setSubject(node.config?.subject || '');
    setBody(node.config?.body || '');
    setKlaviyoTemplateId(node.config?.klaviyoTemplateId || null);
    setVarMapping(node.config?.variableMapping || {});
    setMode(node.config?.klaviyoTemplateId ? 'klaviyo' : 'inline');
  }, [node.id]);

  const insertVariable = (key) => {
    const ta = bodyRef.current;
    if (!ta) { setBody(b => b + ` {{${key}}}`); return; }
    const start = ta.selectionStart, end = ta.selectionEnd;
    const next = body.slice(0, start) + `{{${key}}}` + body.slice(end);
    setBody(next);
    requestAnimationFrame(() => {
      ta.focus();
      const pos = start + key.length + 4;
      ta.setSelectionRange(pos, pos);
    });
  };

  // Live-Preview: Variablen mit Sample-Werten ersetzen
  const renderPreview = (text) => text.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    const v = FLOW_VARIABLES.find(x => x.key === k);
    return v ? v.sample : `{{${k}}}`;
  });

  const channelLabel = channel === 'whatsapp' ? 'WhatsApp-Nachricht' : 'E-Mail';
  const sendViaLabel = sendVia === 'klaviyo' ? 'Klaviyo API' : sendVia === 'gmail' ? 'Gmail-API' : sendVia === 'whatsapp' ? 'WhatsApp Cloud-API' : sendVia;
  const recipientOptions = channel === 'whatsapp'
    ? [{ v: 'customer', l: 'Kunde (Mobile aus Order)' }, { v: 'supplier', l: 'Supplier-Gruppe' }]
    : [{ v: 'customer', l: 'Kunde (Mail aus Order)' }, { v: 'supplier', l: 'Supplier (intern)' }, { v: 'custom', l: 'Manuell' }];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Channel-Badge */}
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 8,
        padding: '8px 12px', borderRadius: 8, background: '#F8F7FC',
        boxShadow: '0 0 0 1px rgba(226,232,240,0.6)',
      }}>
        <span style={{
          width: 20, height: 20, borderRadius: 5, background: '#FFFFFF',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 0 1px rgba(226,232,240,0.6)',
        }}>
          {channel === 'whatsapp' ? <MessageCircle size={11} color="#25D366" strokeWidth={2} /> : <Mail size={11} color="#645CFF" strokeWidth={2} />}
        </span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: '#0F172A' }}>{channelLabel}</span>
          <span style={{ fontSize: 10, color: '#64748B' }}>via {sendViaLabel}</span>
        </div>
      </div>

      {/* Mode-Toggle: Inline vs Klaviyo-Template (nur für Mail mit Klaviyo verfügbar) */}
      {klaviyoCapable && (
        <div style={{ display: 'inline-flex', gap: 4, padding: 4, background: '#F1F5F9', borderRadius: 10 }}>
          {[
            { v: 'inline',  label: 'Inline-Inhalt',     Icon: Edit3 },
            { v: 'klaviyo', label: 'Klaviyo-Template',  Icon: Sparkles },
          ].map(opt => {
            const active = mode === opt.v;
            return (
              <button key={opt.v} type="button" onClick={() => setMode(opt.v)}
                style={{
                  flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  height: 32, padding: '0 12px', borderRadius: 7,
                  border: 'none', cursor: 'pointer', fontFamily: 'inherit',
                  fontSize: 12, fontWeight: active ? 600 : 500,
                  background: active ? '#FFFFFF' : 'transparent',
                  color: active ? '#0F172A' : '#64748B',
                  boxShadow: active ? '0 1px 3px rgba(15,23,42,0.08), 0 0 0 1px rgba(226,232,240,0.6)' : 'none',
                  transition: 'all 120ms',
                }}>
                <opt.Icon size={11} strokeWidth={1.9} color={active ? '#645CFF' : '#94A3B8'} />
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Empfänger */}
      <Field label="Empfänger">
        <select value={recipient} onChange={e => setRecipient(e.target.value)} style={selectStyle}>
          {recipientOptions.map(r => <option key={r.v} value={r.v}>{r.l}</option>)}
        </select>
      </Field>

      {/* === KLAVIYO-TEMPLATE-MODE === */}
      {klaviyoCapable && mode === 'klaviyo' && (
        <>
          {selectedKlaviyoTpl ? (
            <>
              {/* Selected Template Card */}
              <div style={{
                background: '#FFFFFF', borderRadius: 10,
                boxShadow: '0 0 0 1px rgba(100,92,255,0.3), 0 4px 12px rgba(100,92,255,0.08)',
                overflow: 'hidden',
              }}>
                <div style={{
                  background: 'linear-gradient(180deg, #F8FAFC 0%, #F1F5F9 100%)',
                  padding: '12px 0 0', height: 200, overflow: 'hidden',
                  display: 'flex', justifyContent: 'center',
                }}>
                  <div style={{
                    width: 220, height: 188, overflow: 'hidden',
                    borderRadius: 5,
                    boxShadow: '0 4px 12px rgba(15,23,42,0.08), 0 0 0 1px rgba(226,232,240,0.7)',
                    background: '#FFFFFF',
                  }}>
                    <KlaviyoIframePreview template={selectedKlaviyoTpl} scale={0.31} height={188} />
                  </div>
                </div>
                <div style={{ padding: '11px 13px', borderTop: '1px solid rgba(226,232,240,0.5)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 5 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 600, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{selectedKlaviyoTpl.name}</div>
                    <span style={{ fontSize: 9.5, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '.05em', padding: '2px 6px', background: '#F1F5F9', borderRadius: 4, flexShrink: 0 }}>
                      {selectedKlaviyoTpl.type === 'universal_content' ? 'Universal' : 'HTML'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" onClick={() => setPreviewTpl(selectedKlaviyoTpl)}
                      style={{
                        flex: 1, height: 28, padding: '0 10px', borderRadius: 6,
                        border: '1px solid rgba(226,232,240,0.8)', background: '#FFFFFF',
                        color: '#475569', fontSize: 11, fontWeight: 500, cursor: 'pointer',
                        fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                      }}>
                      <Expand size={10} strokeWidth={2} /> Vorschau
                    </button>
                    <button type="button" onClick={() => setPickerOpen(true)}
                      style={{
                        flex: 1, height: 28, padding: '0 10px', borderRadius: 6,
                        border: '1px solid rgba(226,232,240,0.8)', background: '#FFFFFF',
                        color: '#475569', fontSize: 11, fontWeight: 500, cursor: 'pointer',
                        fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                      }}>
                      <RotateCcw size={10} strokeWidth={2} /> Wechseln
                    </button>
                  </div>
                </div>
              </div>

              {/* Variable Mapping */}
              <VariableMappingPanel mapping={varMapping} onChange={setVarMapping} />

              {/* Klaviyo-Edit-Link */}
              <a href="https://www.klaviyo.com/email-templates" target="_blank" rel="noreferrer"
                style={{
                  height: 32, padding: '0 12px', borderRadius: 8,
                  border: '1px solid rgba(226,232,240,0.8)', background: '#FFFFFF',
                  color: '#475569', fontSize: 11.5, fontWeight: 500, textDecoration: 'none',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                }}>
                <ArrowRight size={11} strokeWidth={1.9} /> Template in Klaviyo bearbeiten
              </a>
            </>
          ) : (
            /* Empty state — kein Template gewählt */
            <button type="button" onClick={() => setPickerOpen(true)}
              style={{
                width: '100%', padding: '24px 16px', borderRadius: 10,
                background: '#FAFBFC', border: '1px dashed rgba(100,92,255,0.4)',
                cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                fontFamily: 'inherit', transition: 'all 120ms',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#F8F7FC'; e.currentTarget.style.borderColor = '#645CFF'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#FAFBFC'; e.currentTarget.style.borderColor = 'rgba(100,92,255,0.4)'; }}>
              <span style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'linear-gradient(135deg, #645CFF, #8B84FF)',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(100,92,255,0.25)',
              }}>
                <Sparkles size={15} color="#FFFFFF" strokeWidth={1.9} />
              </span>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>Klaviyo-Template wählen</div>
              <div style={{ fontSize: 11.5, color: '#64748B', textAlign: 'center', lineHeight: 1.45, maxWidth: 280 }}>
                Greife auf alle deine designten Templates aus Klaviyo zu — Bilder, Brand-Styling, Buttons, Footer.
              </div>
            </button>
          )}

          {/* Picker Modal — full-width Overlay */}
          {pickerOpen && (
            <div onClick={() => setPickerOpen(false)}
              style={{
                position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', zIndex: 150,
                display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
              }}>
              <div onClick={e => e.stopPropagation()}
                style={{
                  width: 'min(960px, 100%)', height: 'min(720px, 90vh)',
                  background: '#FFFFFF', borderRadius: 14,
                  boxShadow: '0 24px 64px rgba(15,23,42,0.3)',
                  overflow: 'hidden', display: 'flex', flexDirection: 'column',
                }}>
                <KlaviyoTemplatePicker
                  selectedId={klaviyoTemplateId}
                  suggestedFor={suggestedFor}
                  onSelect={(tpl) => {
                    setKlaviyoTemplateId(tpl.id);
                    // Auto-fill mapping from defaults
                    setVarMapping(prev => ({ ...VARIABLE_AUTO_MAPPING, ...prev }));
                    setPickerOpen(false);
                  }}
                  onPreview={(tpl) => setPreviewTpl(tpl)}
                  onClose={() => setPickerOpen(false)}
                />
              </div>
            </div>
          )}

          {/* Preview Modal */}
          {previewTpl && (
            <KlaviyoTemplatePreviewModal
              template={previewTpl}
              onClose={() => setPreviewTpl(null)}
              onUse={(tpl) => {
                setKlaviyoTemplateId(tpl.id);
                setVarMapping(prev => ({ ...VARIABLE_AUTO_MAPPING, ...prev }));
                setPickerOpen(false);
              }}
            />
          )}
        </>
      )}

      {/* === INLINE-INHALT-MODE === */}
      {(!klaviyoCapable || mode === 'inline') && (
      <>
      {/* Subject (only for mail) */}
      {channel === 'mail' && (
        <Field label="Betreff">
          <input type="text" value={subject} onChange={e => setSubject(e.target.value)}
            placeholder="z.B. Dein Paket #{{order}} ist unterwegs"
            style={inputStyle} />
        </Field>
      )}

      {/* Body */}
      <div style={{ marginBottom: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
          <span style={{ fontSize: 11.5, fontWeight: 500, color: '#64748B' }}>{channel === 'whatsapp' ? 'Nachricht' : 'Inhalt'}</span>
          <button type="button" onClick={() => setShowPreview(p => !p)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 10.5, fontWeight: 500, color: '#645CFF', background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}>
            {showPreview ? <Edit3 size={11} strokeWidth={1.9} /> : <Wand2 size={11} strokeWidth={1.9} />}
            {showPreview ? 'Bearbeiten' : 'Vorschau'}
          </button>
        </div>
        {showPreview ? (
          <div style={{
            border: '1px solid rgba(226,232,240,0.8)', borderRadius: 8, background: '#FAFBFC',
            padding: 12, fontSize: 12, color: '#0F172A', lineHeight: 1.55, whiteSpace: 'pre-wrap',
            minHeight: 200,
          }}>
            {channel === 'mail' && subject && (
              <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 10, paddingBottom: 8, borderBottom: '1px solid rgba(226,232,240,0.8)' }}>
                {renderPreview(subject)}
              </div>
            )}
            {renderPreview(body) || <span style={{ color: '#94A3B8', fontStyle: 'italic' }}>Noch kein Inhalt</span>}
          </div>
        ) : (
          <textarea ref={bodyRef} value={body} onChange={e => setBody(e.target.value)}
            placeholder={channel === 'whatsapp' ? 'Hi {{customer}}! Dein Paket {{tracking}}…' : 'Hi {{customer}},\n\n…'}
            rows={9}
            style={{
              width: '100%', fontSize: 12, lineHeight: 1.55,
              border: '1px solid rgba(226,232,240,0.8)', borderRadius: 8,
              padding: 10, color: '#334155', outline: 'none',
              fontFamily: 'inherit', boxSizing: 'border-box', background: '#FFFFFF',
              resize: 'vertical',
            }} />
        )}
      </div>

      {/* Variable-Picker */}
      {!showPreview && (
        <div>
          <div style={{ fontSize: 10, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 6 }}>
            Variablen einfügen
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {FLOW_VARIABLES.map(v => (
              <button key={v.key} type="button" onClick={() => insertVariable(v.key)}
                title={`Beispiel: ${v.sample}`}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 3,
                  padding: '4px 8px', borderRadius: 6, fontSize: 10.5, fontWeight: 500,
                  border: '1px solid rgba(226,232,240,0.9)', background: '#FFFFFF',
                  color: '#475569', cursor: 'pointer', fontFamily: 'inherit',
                  transition: 'all 100ms',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#EEF0FF'; e.currentTarget.style.color = '#645CFF'; e.currentTarget.style.borderColor = 'rgba(100,92,255,0.3)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = '#FFFFFF'; e.currentTarget.style.color = '#475569'; e.currentTarget.style.borderColor = 'rgba(226,232,240,0.9)'; }}>
                <Plus size={9} strokeWidth={2.2} /> {v.label}
              </button>
            ))}
          </div>
        </div>
      )}
      </>
      )}

      {/* Test-Button (in beiden Modes) */}
      <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
        <button type="button" style={testBtnStyle}>
          <Send size={11} strokeWidth={1.9} /> Test an mich
        </button>
      </div>
    </div>
  );
}

function Field({ label, children, help }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontSize: 11.5, fontWeight: 500, color: '#64748B', marginBottom: 5 }}>{label}</div>
      {children}
      {help && <div style={{ fontSize: 10.5, color: '#94A3B8', marginTop: 4, lineHeight: 1.4 }}>{help}</div>}
    </div>
  );
}

function MultiSelectPills({ options, value = [], onChange }) {
  const isSelected = v => value.includes(v);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {options.map(opt => {
        const sel = isSelected(opt.value);
        return (
          <button key={opt.value} type="button"
            onClick={() => onChange(sel ? value.filter(v => v !== opt.value) : [...value, opt.value])}
            style={{
              fontSize: 11, fontWeight: 500, fontFamily: 'inherit',
              padding: '5px 10px', borderRadius: 999, cursor: 'pointer',
              background: sel ? '#645CFF' : '#FFFFFF',
              color: sel ? '#FFFFFF' : '#475569',
              border: sel ? 'none' : '1px solid rgba(226,232,240,0.9)',
              boxShadow: sel ? '0 1px 3px rgba(100,92,255,0.25)' : 'none',
              transition: 'all 120ms',
            }}>
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function TagsInput({ value = [], onChange, placeholder }) {
  const [input, setInput] = useState('');
  const commit = () => {
    const trimmed = input.trim();
    if (trimmed && !value.includes(trimmed)) { onChange([...value, trimmed]); }
    setInput('');
  };
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, padding: 6, borderRadius: 8, border: '1px solid rgba(226,232,240,0.8)', background: '#FFFFFF', minHeight: 34 }}>
      {value.map(t => (
        <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 500, color: '#475569', background: '#F1F5F9', padding: '3px 4px 3px 8px', borderRadius: 6 }}>
          {t}
          <button type="button" onClick={() => onChange(value.filter(x => x !== t))}
            style={{ width: 16, height: 16, border: 'none', background: 'transparent', color: '#94A3B8', cursor: 'pointer', borderRadius: 4, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'inherit' }}>
            <X size={10} strokeWidth={2} />
          </button>
        </span>
      ))}
      <input type="text" value={input} onChange={e => setInput(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commit(); } }}
        onBlur={commit}
        placeholder={value.length === 0 ? placeholder : ''}
        style={{ flex: 1, minWidth: 80, border: 'none', outline: 'none', fontSize: 12, fontFamily: 'inherit', color: '#334155', background: 'transparent' }} />
    </div>
  );
}

function Toggle({ value, onChange }) {
  return (
    <button type="button" role="switch" aria-checked={!!value}
      onClick={() => onChange(!value)}
      style={{
        width: 36, height: 20, borderRadius: 999, border: 'none', cursor: 'pointer',
        background: value ? '#645CFF' : '#E2E8F0',
        position: 'relative', transition: 'background 150ms', padding: 0,
      }}>
      <span style={{
        position: 'absolute', top: 2, left: value ? 18 : 2,
        width: 16, height: 16, borderRadius: '50%', background: '#FFFFFF',
        transition: 'left 150ms', boxShadow: '0 1px 2px rgba(15,23,42,0.2)',
      }} />
    </button>
  );
}

function SchemaField({ schema, value }) {
  const [local, setLocal] = useState(value ?? (schema.type === 'multiselect' || schema.type === 'tags' ? [] : schema.type === 'toggle' ? false : ''));
  const content = (() => {
    switch (schema.type) {
      case 'select':
        return (
          <select value={local} onChange={e => setLocal(e.target.value)} style={selectStyle}>
            {schema.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        );
      case 'multiselect':
        return <MultiSelectPills options={schema.options} value={local} onChange={setLocal} />;
      case 'tags':
        return <TagsInput value={local} onChange={setLocal} placeholder={schema.placeholder} />;
      case 'text':
        return <input type="text" value={local} onChange={e => setLocal(e.target.value)} placeholder={schema.placeholder} style={inputStyle} />;
      case 'number':
        return <input type="number" value={local} onChange={e => setLocal(e.target.value)} placeholder={schema.placeholder} style={inputStyle} />;
      case 'toggle':
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 34 }}>
            <Toggle value={local} onChange={setLocal} />
            <span style={{ fontSize: 12, color: '#64748B' }}>{local ? 'aktiv' : 'aus'}</span>
          </div>
        );
      default: return null;
    }
  })();
  if (schema.type === 'toggle') {
    return (
      <div style={{ marginBottom: 12, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 11.5, fontWeight: 500, color: '#64748B' }}>{schema.label}</div>
          {schema.help && <div style={{ fontSize: 10.5, color: '#94A3B8', marginTop: 3, lineHeight: 1.4 }}>{schema.help}</div>}
        </div>
        {content}
      </div>
    );
  }
  return <Field label={schema.label} help={schema.help}>{content}</Field>;
}

const inputStyle = { width: '100%', height: 34, fontSize: 12.5, border: '1px solid rgba(226,232,240,0.8)', borderRadius: 8, padding: '0 10px', color: '#334155', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', background: '#FFFFFF' };
const selectStyle = { ...inputStyle, cursor: 'pointer' };
const testBtnStyle = { marginTop: 8, height: 30, padding: '0 12px', borderRadius: 8, border: '1px solid rgba(226,232,240,0.8)', background: '#FFFFFF', color: '#645CFF', fontSize: 11.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 5 };

// ─── FLOW LIST (left sidebar) ────────────────────────────────────────────────
function FlowItem({ flow, active, onSelect, onToggle }) {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={onSelect} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 12px',
        background: active ? '#F8F8FF' : (hov ? '#F8FAFC' : '#FFFFFF'),
        border: active ? '1px solid rgba(15,23,42,0.18)' : '1px solid transparent',
        borderRadius: 8, marginBottom: 4, cursor: 'pointer',
      }}>
      <button type="button" onClick={(e) => { e.stopPropagation(); onToggle(); }}
        style={{
          width: 28, height: 16, borderRadius: 8, border: 'none', cursor: 'pointer', flexShrink: 0,
          background: flow.active ? '#0F172A' : '#CBD5E1',
          position: 'relative', marginTop: 2,
        }}>
        <span style={{
          position: 'absolute', top: 2, left: flow.active ? 14 : 2,
          width: 12, height: 12, borderRadius: '50%', background: '#FFFFFF', boxShadow: '0 1px 2px rgba(0,0,0,0.15)',
        }} />
      </button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12.5, fontWeight: 600, color: flow.active ? '#0F172A' : '#94A3B8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{flow.name}</div>
        <div style={{ fontSize: 10.5, color: '#94A3B8', marginTop: 2 }}>{flow.runs} Läufe · {flow.lastRun}</div>
      </div>
    </div>
  );
}

// ─── CANVAS TOOLBAR (bottom) ─────────────────────────────────────────────────
function CanvasToolbar({ mode, setMode, zoom, setZoom, onRecenter, onUndo, onRedo, panMode, setPanMode, canUndo, canRedo, onResetAll, onFullscreen, isFullscreen }) {
  const pillShadow = '0 0 0 1px rgba(226,232,240,0.7), 0 1px 2px rgba(15,23,42,0.04)';
  return (
    <>
      {/* Bottom-left Tool-Pill */}
      <div style={{ position: 'absolute', bottom: 16, left: 16, display: 'flex', alignItems: 'center', gap: 8, zIndex: 5 }}>
        {/* Select/Pan */}
        <div style={{ display: 'flex', alignItems: 'center', background: '#FFFFFF', boxShadow: pillShadow, borderRadius: 10, padding: 3 }}>
          <button type="button" onClick={() => setPanMode(false)} title="Auswählen"
            style={iconToggleStyle(!panMode)}>
            <MousePointer2 size={13} color={!panMode ? '#645CFF' : '#94A3B8'} strokeWidth={1.9} />
          </button>
          <button type="button" onClick={() => setPanMode(true)} title="Verschieben (Hand)"
            style={iconToggleStyle(panMode)}>
            <Hand size={13} color={panMode ? '#645CFF' : '#94A3B8'} strokeWidth={1.9} />
          </button>
        </div>
        {/* Zoom */}
        <div style={{ display: 'flex', alignItems: 'center', background: '#FFFFFF', boxShadow: pillShadow, borderRadius: 10, padding: 3 }}>
          <button type="button" onClick={() => setZoom(z => Math.max(0.4, Math.round((z - 0.1) * 100) / 100))} style={iconBtnStyle} title="Raus">
            <Minus size={13} color="#64748B" strokeWidth={2} />
          </button>
          <span style={{ fontSize: 11.5, color: '#334155', minWidth: 40, textAlign: 'center', fontWeight: 500 }}>
            {Math.round(zoom * 100)}%
          </span>
          <button type="button" onClick={() => setZoom(z => Math.min(2, Math.round((z + 0.1) * 100) / 100))} style={iconBtnStyle} title="Rein">
            <Plus size={13} color="#64748B" strokeWidth={2} />
          </button>
        </div>
        {/* Edit/Analyze — Lila-Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#FFFFFF', boxShadow: pillShadow, borderRadius: 10, padding: '4px 10px 4px 8px' }}>
          <Edit3 size={12} color={mode === 'edit' ? '#645CFF' : '#94A3B8'} strokeWidth={1.9} />
          <span style={{ fontSize: 11.5, color: mode === 'edit' ? '#0F172A' : '#94A3B8', fontWeight: mode === 'edit' ? 600 : 500 }}>Edit</span>
          <span onClick={() => setMode(m => m === 'edit' ? 'analyze' : 'edit')}
            style={{
              width: 28, height: 16, borderRadius: 999, background: mode === 'analyze' ? '#645CFF' : '#CBD5E1',
              position: 'relative', cursor: 'pointer', flexShrink: 0, transition: 'background 150ms',
            }}>
            <span style={{
              position: 'absolute', top: 2, left: mode === 'analyze' ? 14 : 2,
              width: 12, height: 12, borderRadius: '50%', background: '#FFFFFF',
              boxShadow: '0 1px 2px rgba(15,23,42,0.15)', transition: 'left 150ms',
            }} />
          </span>
          <span style={{ fontSize: 11.5, color: mode === 'analyze' ? '#0F172A' : '#94A3B8', fontWeight: mode === 'analyze' ? 600 : 500, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <BarChart3 size={12} strokeWidth={1.9} color={mode === 'analyze' ? '#645CFF' : '#94A3B8'} /> Analyze
          </span>
        </div>
      </div>
      {/* Bottom-right Fullscreen + Recenter + Undo/Redo + Reset */}
      <div style={{ position: 'absolute', bottom: 16, right: 16, display: 'flex', alignItems: 'center', gap: 8, zIndex: 5 }}>
        <div style={{ display: 'flex', alignItems: 'center', background: '#FFFFFF', boxShadow: pillShadow, borderRadius: 10, padding: 3 }}>
          <button type="button" onClick={onRecenter} title="Auf Anfang zentrieren" style={iconBtnStyle}>
            <Maximize2 size={13} color="#64748B" strokeWidth={1.9} />
          </button>
          <button type="button" onClick={onFullscreen} title={isFullscreen ? 'Vollbild verlassen' : 'Vollbild'} style={iconBtnStyle}>
            {isFullscreen
              ? <Minimize2 size={13} color="#64748B" strokeWidth={1.9} />
              : <Expand size={13} color="#64748B" strokeWidth={1.9} />}
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', background: '#FFFFFF', boxShadow: pillShadow, borderRadius: 10, padding: 3 }}>
          <button type="button" onClick={onUndo} disabled={!canUndo} title="Schritt zurück (Ctrl+Z)" style={{ ...iconBtnStyle, opacity: canUndo ? 1 : 0.35 }}>
            <Undo2 size={13} color="#64748B" strokeWidth={1.9} />
          </button>
          <button type="button" onClick={onRedo} disabled={!canRedo} title="Wiederherstellen (Ctrl+Y)" style={{ ...iconBtnStyle, opacity: canRedo ? 1 : 0.35 }}>
            <Redo2 size={13} color="#64748B" strokeWidth={1.9} />
          </button>
          <span style={{ width: 1, height: 16, background: 'rgba(226,232,240,0.9)', margin: '0 2px' }} />
          <button type="button" onClick={onResetAll} disabled={!canUndo} title="Alle Änderungen verwerfen" style={{ ...iconBtnStyle, opacity: canUndo ? 1 : 0.35 }}>
            <RotateCcw size={13} color="#64748B" strokeWidth={1.9} />
          </button>
        </div>
      </div>
    </>
  );
}

const iconBtnStyle = { width: 28, height: 26, background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, borderRadius: 6 };
const iconToggleStyle = (active) => ({ ...iconBtnStyle, background: active ? '#EEF0FF' : 'transparent' });

// ─── TEMPLATE GALLERY ────────────────────────────────────────────────────────
const CHANNEL_LOGOS = {
  klaviyo:  '/logos/integrations/klaviyo.png',
  whatsapp: '/logos/channels/whatsapp.webp',
  gmail:    '/logos/channels/gmail.webp',
  shopify:  '/logos/integrations/shopify.png',
};
const CHANNEL_LABELS = {
  klaviyo:  'Klaviyo',
  whatsapp: 'WhatsApp',
  gmail:    'Gmail',
  shopify:  'Shopify',
};

// Welche Integrationen das Template tatsächlich nutzt — abgeleitet aus den Nodes,
// damit Karten die echten Logos zeigen (Shopify-Trigger, Klaviyo-Mail, WhatsApp-Push usw.).
function inferIntegrations(tpl) {
  const set = new Set();
  (tpl.channels || []).forEach(c => CHANNEL_LOGOS[c] && set.add(c));
  (tpl.nodes || []).forEach(n => {
    const t = n.type || '';
    if (t === 'klaviyo_mail') set.add('klaviyo');
    if (t === 'gmail_send')   set.add('gmail');
    if (t.startsWith('whatsapp_')) set.add('whatsapp');
    if (t.startsWith('shopify_'))  set.add('shopify');
    if (['order_created', 'order_fulfilled', 'tracking_event', 'tracking_update', 'sla_breach', 'package_stuck'].includes(t)) {
      set.add('shopify');
    }
  });
  // Sortierung: Shopify zuerst (als Quelle), dann Kanäle
  const order = ['shopify', 'klaviyo', 'gmail', 'whatsapp'];
  return [...set].sort((a, b) => order.indexOf(a) - order.indexOf(b));
}

const CAT_META = {
  all:       { label: 'Alle',                 Icon: Workflow },
  proactive: { label: 'Proaktive Updates',    Icon: BellRing },
  delay:     { label: 'Verzögerung',          Icon: Clock },
  action:    { label: 'Kunden-Aktion nötig',  Icon: UserCheck },
  supplier:  { label: 'Supplier-Push',        Icon: Building2 },
  auto:      { label: 'Auto-Lösung',          Icon: Wand2 },
};

function CategoryLabel({ cat }) {
  const meta = CAT_META[cat] || CAT_META.all;
  const Icon = meta.Icon;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5, fontWeight: 500, color: '#64748B' }}>
      <Icon size={12} color="#94A3B8" strokeWidth={1.8} />
      {meta.label}
    </span>
  );
}

function IntegrationChip({ channel, size = 24 }) {
  return (
    <span title={CHANNEL_LABELS[channel] || channel}
      style={{
        width: size, height: size, borderRadius: 6,
        background: '#FFFFFF',
        border: '1px solid rgba(226,232,240,0.8)',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden', flexShrink: 0,
      }}>
      <img src={CHANNEL_LOGOS[channel]} alt={channel}
        style={{ maxWidth: '72%', maxHeight: '72%', objectFit: 'contain' }} />
    </span>
  );
}

function TemplateCard({ tpl, onClick, featured }) {
  const [hov, setHov] = useState(false);
  const integrations = useMemo(() => inferIntegrations(tpl), [tpl]);
  const maxLogos = featured ? 6 : 4;
  const visibleIntegrations = integrations.slice(0, maxLogos);
  const remaining = Math.max(0, integrations.length - visibleIntegrations.length);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        position: 'relative',
        background: '#FFFFFF',
        borderRadius: 12,
        padding: featured ? '26px 30px' : '22px 24px',
        boxShadow: hov
          ? '0 0 0 1px rgba(226,232,240,0.9), 0 12px 28px -10px rgba(15,23,42,0.12)'
          : '0 0 0 1px rgba(226,232,240,0.6), 0 1px 2px rgba(15,23,42,0.02)',
        transform: hov ? 'translateY(-2px)' : 'translateY(0)',
        transition: 'transform 180ms cubic-bezier(.2,.8,.2,1), box-shadow 180ms ease',
        cursor: 'pointer',
        display: 'flex', flexDirection: featured ? 'row' : 'column',
        gap: featured ? 28 : 14,
        minHeight: featured ? 260 : 232,
        gridColumn: featured ? 'span 2' : 'auto',
      }}>

      {/* Content side */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        {/* Top row: Kategorie — kollabiert beim Hover komplett (höhe 0) → Inhalt shiftet hoch */}
        <div style={{
          height: hov ? 0 : 18,
          marginBottom: hov ? 0 : 14,
          opacity: hov ? 0 : 1,
          overflow: 'hidden',
          transition: 'height 200ms cubic-bezier(.2,.8,.2,1), margin-bottom 200ms cubic-bezier(.2,.8,.2,1), opacity 140ms ease',
          pointerEvents: hov ? 'none' : 'auto',
        }}>
          <CategoryLabel cat={tpl.category} />
        </div>

        {/* Title + subtitle */}
        <div style={{
          fontSize: featured ? 21 : 17, fontWeight: 600, color: '#0F172A',
          letterSpacing: '-0.015em', marginBottom: 7, lineHeight: 1.25,
        }}>{tpl.name}</div>
        <div style={{
          fontSize: 13, color: '#64748B', lineHeight: 1.55,
          display: '-webkit-box', WebkitLineClamp: featured ? 3 : 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
          marginBottom: 16,
        }}>{tpl.oneliner}</div>

        {/* Integration-Logos — jetzt direkt unter dem Oneliner, immer sichtbar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
          {visibleIntegrations.map(ch => <IntegrationChip key={ch} channel={ch} />)}
          {remaining > 0 && (
            <span style={{
              height: 24, padding: '0 7px', borderRadius: 6,
              border: '1px solid rgba(226,232,240,0.8)', background: '#FFFFFF',
              fontSize: 11, fontWeight: 500, color: '#64748B',
              display: 'inline-flex', alignItems: 'center',
            }}>+{remaining}</span>
          )}
        </div>

        <div style={{ flex: 1 }} />

        {/* Bottom zone: Idle zeigt „{uses} User" links, Hover blendet volle Breite Lila-Button ein */}
        <div style={{ position: 'relative', marginTop: 16, height: 38 }}>
          {/* Idle: Nutzer-Count unten links */}
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center',
            fontSize: 12, fontWeight: 500, color: '#94A3B8',
            opacity: hov ? 0 : 1,
            transition: 'opacity 140ms ease',
            pointerEvents: hov ? 'none' : 'auto',
          }}>
            {(tpl.uses ?? 0).toLocaleString('de-DE')} User
          </div>

          {/* Hover: volle Breite Lila-Button */}
          <div style={{
            position: 'absolute', inset: 0,
            borderRadius: 8,
            background: '#645CFF',
            color: '#FFFFFF',
            fontSize: 13, fontWeight: 500, fontFamily: 'inherit',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            boxShadow: '0 1px 2px rgba(100,92,255,0.25)',
            opacity: hov ? 1 : 0,
            transform: hov ? 'translateY(0)' : 'translateY(6px)',
            transition: 'opacity 180ms ease, transform 200ms cubic-bezier(.2,.8,.2,1)',
            pointerEvents: hov ? 'auto' : 'none',
          }}>
            Mehr erfahren
            <ArrowRight size={13} strokeWidth={2} />
          </div>
        </div>
      </div>

      {/* Featured: message preview on right */}
      {featured && tpl.messages?.[0] && (
        <div style={{
          width: 280, flexShrink: 0,
          background: '#FAFBFC',
          border: '1px solid rgba(226,232,240,0.7)',
          borderRadius: 10, padding: 16,
          display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center',
        }}>
          {tpl.messages.slice(0, 2).map((m, i) => {
            const isMail = m.channel === 'mail';
            return (
              <div key={i} style={{
                padding: '10px 12px', borderRadius: 10,
                background: '#FFFFFF', border: '1px solid rgba(226,232,240,0.7)',
                boxShadow: '0 1px 2px rgba(15,23,42,0.03)',
                maxWidth: '94%', alignSelf: 'flex-start',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4, fontSize: 9.5, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.05em' }}>
                  {isMail ? <Mail size={10} strokeWidth={1.8} /> : <MessageCircle size={10} strokeWidth={1.8} />}
                  {isMail ? 'Mail' : 'WhatsApp'}
                </div>
                {isMail && m.subject && <div style={{ fontSize: 11.5, fontWeight: 600, color: '#0F172A', marginBottom: 3 }}>{m.subject}</div>}
                <div style={{ fontSize: 11.5, color: '#475569', lineHeight: 1.45, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {m.body.split('\n').filter(Boolean)[0]}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function stepExplanation(node, tpl) {
  const t = node.type;
  const cfg = node.config || {};
  // Channel-Aktionen mit Message-Preview
  if (t === 'klaviyo_mail') {
    const msg = tpl.messages?.find(m => m.channel === 'mail');
    return {
      title: 'E-Mail über Klaviyo versenden',
      body: `Support Hero ruft die Klaviyo-API auf und triggert das Template „${cfg.template || 'benutzerdefiniert'}". Klaviyo versendet die Mail im Namen deiner Absender-Adresse, Opens und Clicks kommen über Webhooks zurück.`,
      preview: msg ? { channel: 'mail', subject: msg.subject, body: msg.body.split('\n').filter(Boolean).slice(0,3).join(' ') } : null,
    };
  }
  if (t === 'whatsapp_customer') {
    const msg = tpl.messages?.find(m => m.channel === 'whatsapp');
    return {
      title: 'WhatsApp-Nachricht an den Kunden',
      body: `Wir senden über die WhatsApp Cloud API ein vorab genehmigtes Template an die hinterlegte Handy-Nummer. Der Kunde kann direkt in WhatsApp antworten — die Antwort landet im Posteingang.`,
      preview: msg ? { channel: 'whatsapp', body: msg.body } : null,
    };
  }
  if (t === 'whatsapp_supplier') {
    // Zeige die erste agent-gesendete WhatsApp-Nachricht als Vorschau
    const msg = tpl.messages?.find(m => m.channel === 'whatsapp' && m.from === 'agent');
    return {
      title: 'WhatsApp an den Supplier',
      body: `Der Supplier bekommt eine WhatsApp-Push-Nachricht in der hinterlegten Gruppe. Alle Reklamations-Details (Bestellnummer, Produkt, Kunden-Info) werden automatisch eingefügt.`,
      preview: msg ? { channel: 'whatsapp', body: msg.body } : null,
    };
  }
  // Trigger
  if (t === 'order_created') return { title: 'Neue Bestellung erkannt', body: 'Shopify sendet ein `orders/create`-Webhook. Support Hero prüft die Order und startet den Flow — unabhängig von Warenkorb-Wert oder Produkt.', preview: null };
  if (t === 'order_fulfilled') return { title: 'Paket wurde versandt', body: 'Sobald Shopify ein `orders/fulfilled`-Event schickt (Tracking-Nummer ist gesetzt), startet dieser Flow. Zuvor passiert nichts — kein Versand = keine Mail.', preview: null };
  if (t === 'tracking_update') return { title: 'Tracking-Status hat sich geändert', body: `Unsere Carrier-Integration (DHL/DPD/Hermes) pollt alle 30 Min. und erkennt Status-Wechsel. Wenn Status = „${cfg.status || 'konfiguriert'}", startet der Flow.`, preview: null };
  if (t === 'tracking_event') {
    const evts = (cfg.event_types || []).join(', ') || 'konfiguriert';
    return { title: `Tracking-Event: ${evts}`, body: 'Sobald der Carrier einen der konfigurierten Events liefert (z.B. pickup, delivered, delivery_failed, refused), startet der Flow automatisch — ohne Polling-Verzögerung, direkt via Webhook.', preview: null };
  }
  if (t === 'package_stuck') {
    const d = cfg.days_min || 2;
    return { title: `Paket hängt seit ${d} Tagen`, body: `Support Hero überwacht permanent alle offenen Pakete. Gibt es seit ${d} Tagen kein neues Tracking-Event, feuert dieser Trigger — einmalig pro Paket, sodass der Kunde nicht mehrfach benachrichtigt wird.`, preview: null };
  }
  if (t === 'usecase_detected') return { title: `Use-Case „${cfg.useCase || ''}" erkannt`, body: 'Unsere AI-Klassifizierung (useCases.js) liest jede eingehende Mail und ordnet sie einem Use-Case zu. Matcht der Case, startet dieser Flow automatisch.', preview: null };
  if (t === 'sla_breach') return { title: 'Liefer-SLA überschritten', body: 'Jedes Paket trägt ein SLA-Versprechen (z.B. „bis Mittwoch"). Wird dieses überschritten ohne Zustellung, feuert dieser Trigger exakt einmal pro Paket.', preview: null };
  if (t === 'customer_keyword') {
    const kws = (cfg.keywords || []).slice(0, 5).join(', ') || 'konfiguriert';
    return { title: 'Keyword in Kunden-Antwort', body: `Wenn die Kunden-Antwort im Posteingang eines der konfigurierten Keywords (${kws}) enthält, startet dieser Flow. So lässt sich z.B. eine neue Adresse in einer Reply automatisch erkennen und weiterverarbeiten.`, preview: null };
  }
  if (t === 'no_reply') {
    const hrs = cfg.hours_min || 24;
    const days = Math.round(hrs / 24);
    const who = cfg.from === 'supplier' ? 'Supplier' : 'Kunde';
    return { title: `${who} antwortet seit ${days >= 2 ? `${days} Tagen` : `${hrs}h`} nicht`, body: `Der Flow prüft, ob der ${who} seit der letzten Nachricht reagiert hat. Bleibt die Antwort aus, geht es auf dem „Stille"-Pfad weiter — perfekt für Auto-Eskalation oder Auto-Refund.`, preview: null };
  }
  if (t === 'schedule') {
    const cadence = cfg.cadence === 'daily' ? 'täglich' : cfg.cadence === 'weekly' ? 'wöchentlich' : 'geplant';
    const time = cfg.time ? ` um ${cfg.time}` : '';
    return { title: `Zeitgesteuert — ${cadence}${time}`, body: 'Der Flow startet nach einem Cron-Plan. Ideal für Digests, regelmäßige Reports oder Reminder-Serien ohne manuellen Anstoß.', preview: null };
  }
  // Conditions
  if (t === 'has_photo') return { title: 'Hat der Kunde ein Foto geschickt?', body: 'Wir scannen die letzte Kunden-Nachricht auf Anhänge. Mit Foto → Richtung Supplier-Push. Ohne Foto → Kunde wird um Foto gebeten.', preview: null };
  if (t === 'split') return { title: cfg.question || 'Verzweigung', body: 'An dieser Stelle spaltet sich der Flow. Je nach Antwort oder Bedingung läuft er auf einem der beiden Pfade weiter.', preview: null };
  // Wait
  if (t === 'wait') return { title: `${cfg.duration || 'Kurz'} warten`, body: 'Der Flow pausiert. In dieser Zeit kann der Kunde reagieren oder sich ein Tracking-Status ändern. Reagiert der Kunde in der Wartezeit, überspringt der Flow den nächsten Schritt automatisch.', preview: null };
  // Misc actions
  if (t === 'shopify_redeliver') return { title: 'Neue Lieferung in Shopify anlegen', body: 'Über die Shopify Admin-API erstellen wir eine Fulfillment-Kopie an die neue Adresse. Kein manuelles Klicken nötig.', preview: null };
  if (t === 'shopify_draft') return { title: 'Ersatz-Order als Draft anlegen', body: 'Support Hero legt über die Admin-API einen Shopify-Draft mit dem ursprünglichen Produkt an. Das Lager zieht ab, du musst nur „Fulfill" klicken.', preview: null };
  if (t === 'shopify_refund') return { title: 'Refund in Shopify auslösen', body: 'Support Hero triggert den Refund direkt in Shopify. Stripe zahlt automatisch zurück, der Kunde bekommt die Payment-Bestätigung von Shopify.', preview: null };
  if (t === 'shopify_cancel') return { title: 'Order in Shopify stornieren', body: 'Über die Shopify Admin-API wird die Bestellung komplett storniert und der Lagerbestand freigegeben. Zahlung wird im selben Schritt zurückgebucht.', preview: null };
  if (t === 'gmail_send') {
    const msg = tpl.messages?.find(m => m.channel === 'mail');
    return { title: 'E-Mail über Gmail versenden', body: 'Support Hero versendet die Mail direkt über deinen verbundenen Gmail-Account. Opens/Clicks werden via Gmail-API-Webhook zurückgemeldet — alles landet im Posteingang-Thread.', preview: msg ? { channel: 'mail', subject: msg.subject, body: msg.body.split('\n').filter(Boolean).slice(0,3).join(' ') } : null };
  }
  if (t === 'notify_operator') return { title: 'Operator benachrichtigen', body: 'Ein interner Alert erscheint im Posteingang als roter Badge. Der nächste freie Agent übernimmt den Case manuell.', preview: null };
  return { title: nodeLabel(t), body: 'Dieser Schritt läuft automatisch ab.', preview: null };
}

function SectionLabel({ children }) {
  return <div style={{ fontSize: 10.5, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 10 }}>{children}</div>;
}

function TemplateHeroPreview({ tpl }) {
  // Finde die erste Agent-Nachricht (Mail bevorzugt) als Vorschau im Hero-Bild
  const agentMsgs = (tpl.messages || []).filter(m => m.from === 'agent');
  const mailMsg = agentMsgs.find(m => m.channel === 'mail');
  const waMsg = agentMsgs.find(m => m.channel === 'whatsapp');
  const preview = mailMsg || waMsg;
  const isMail = preview?.channel === 'mail';

  return (
    <div style={{
      position: 'relative',
      width: '100%', height: '100%',
      background: 'linear-gradient(135deg, #F8F7FC 0%, #FAFBFC 60%, #FFFFFF 100%)',
      borderRadius: 12,
      overflow: 'hidden',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }}>
      {/* Dezente Deko-Kreise im Hintergrund */}
      <span style={{ position: 'absolute', top: -60, right: -60, width: 180, height: 180, borderRadius: '50%', background: 'rgba(100,92,255,0.06)' }} />
      <span style={{ position: 'absolute', bottom: -40, left: -40, width: 120, height: 120, borderRadius: '50%', background: 'rgba(100,92,255,0.04)' }} />

      {preview ? (
        /* Stilisierter Device-Rahmen mit Mail/WhatsApp-Vorschau */
        <div style={{
          position: 'relative', zIndex: 1,
          width: '100%', maxWidth: 300,
          background: '#FFFFFF',
          borderRadius: 14,
          border: '1px solid rgba(226,232,240,0.9)',
          boxShadow: '0 20px 40px -18px rgba(15,23,42,0.18), 0 4px 10px -4px rgba(15,23,42,0.06)',
          overflow: 'hidden',
          transform: 'rotate(-1.5deg)',
        }}>
          {/* Device-Header (Mac-Style Ampel) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '9px 12px', borderBottom: '1px solid rgba(226,232,240,0.7)', background: '#FAFBFC' }}>
            <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#F1F5F9' }} />
            <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#F1F5F9' }} />
            <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#F1F5F9' }} />
            <span style={{ flex: 1 }} />
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 9.5, fontWeight: 500, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.05em' }}>
              {isMail ? <Mail size={9} strokeWidth={1.8} /> : <MessageCircle size={9} strokeWidth={1.8} />}
              {isMail ? 'Mail' : 'WhatsApp'}
            </span>
          </div>
          {/* Inhalt */}
          <div style={{ padding: '14px 16px 16px' }}>
            {isMail && preview.subject && (
              <>
                <div style={{ fontSize: 10, fontWeight: 500, color: '#94A3B8', marginBottom: 3 }}>An: {'{{customer}}@kunde.de'}</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 10, lineHeight: 1.35 }}>{preview.subject}</div>
              </>
            )}
            <div style={{ fontSize: 11.5, color: '#475569', lineHeight: 1.55, whiteSpace: 'pre-wrap', display: '-webkit-box', WebkitLineClamp: 7, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {preview.body.split('\n').filter(Boolean).slice(0, 5).join('\n')}
            </div>
          </div>
        </div>
      ) : (
        /* Fallback: Platzhalter für Bild */
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', color: '#94A3B8' }}>
          <div style={{
            width: 72, height: 72, borderRadius: 16,
            background: '#FFFFFF',
            border: '1px solid rgba(226,232,240,0.9)',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: 14,
            boxShadow: '0 8px 20px -12px rgba(15,23,42,0.15)',
          }}>
            <Sparkles size={28} color="#CBD5E1" strokeWidth={1.4} />
          </div>
          <div style={{ fontSize: 12, fontWeight: 500 }}>Vorschau folgt</div>
        </div>
      )}
    </div>
  );
}

function TemplateDetailModal({ tpl, onClose, onUseTemplate }) {
  if (!tpl) return null;
  const integrations = inferIntegrations(tpl);
  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.4)', zIndex: 50 }} />
      <div style={{
        position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
        width: 'min(96vw, 1080px)', height: 'min(90vh, 780px)', overflow: 'hidden',
        background: '#FFFFFF', borderRadius: 14, boxShadow: '0 24px 48px -12px rgba(15,23,42,0.22), 0 8px 20px -8px rgba(15,23,42,0.08)',
        zIndex: 51, display: 'flex', flexDirection: 'column',
      }}>
        {/* Close button — absolute top-right, überlappt beide Spalten */}
        <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 16, zIndex: 3, width: 32, height: 32, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: '#FFFFFF', cursor: 'pointer', color: '#64748B', borderRadius: 8, boxShadow: '0 1px 2px rgba(15,23,42,0.06)' }}>
          <X size={16} strokeWidth={1.75} />
        </button>

        {/* Body: 2 Spalten, Footer darunter */}
        <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
          {/* LINKE SPALTE — scrollbar, Content */}
          <div style={{ overflowY: 'auto', padding: '44px 44px 32px' }}>
            <div style={{ marginBottom: 14 }}>
              <CategoryLabel cat={tpl.category} />
            </div>
            <h2 style={{ fontSize: 26, fontWeight: 600, color: '#0F172A', margin: 0, lineHeight: 1.2, letterSpacing: '-0.02em' }}>{tpl.name}</h2>
            <p style={{ fontSize: 15, color: '#64748B', marginTop: 10, marginBottom: 0, lineHeight: 1.55 }}>{tpl.oneliner}</p>

            {/* Integrations als Chip-Row */}
            {integrations.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 22 }}>
                {integrations.map(ch => (
                  <span key={ch} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '5px 12px 5px 6px', borderRadius: 999, background: '#FFFFFF', border: '1px solid rgba(226,232,240,0.8)', fontSize: 12, fontWeight: 500, color: '#475569' }}>
                    <IntegrationChip channel={ch} size={20} />
                    {CHANNEL_LABELS[ch] || ch}
                  </span>
                ))}
              </div>
            )}

            {/* Beschreibung */}
            <p style={{ fontSize: 14, color: '#334155', lineHeight: 1.75, margin: '28px 0 32px' }}>{tpl.description}</p>

            {/* Wann läuft dieser Flow */}
            {tpl.when && (
              <div style={{ marginBottom: 32 }}>
                <SectionLabel>Wann läuft dieser Flow?</SectionLabel>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '14px 16px', background: '#FAFBFC', border: '1px solid rgba(226,232,240,0.7)', borderRadius: 10 }}>
                  <span style={{ width: 28, height: 28, borderRadius: 8, flexShrink: 0, background: '#FFFFFF', border: '1px solid rgba(226,232,240,0.8)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Zap size={13} color="#645CFF" strokeWidth={1.8} />
                  </span>
                  <span style={{ fontSize: 13, color: '#334155', lineHeight: 1.6, paddingTop: 4 }}>{tpl.when}</span>
                </div>
              </div>
            )}

            {/* Flow-Ablauf — kompaktere Steps ohne rechte Preview-Box (die lebt jetzt in der rechten Modal-Spalte) */}
            <SectionLabel>So läuft dieser Flow Schritt für Schritt</SectionLabel>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {tpl.nodes.filter(n => n.type !== 'end').map((n, i) => {
                const meta = NODE_META[n.type] || {};
                const exp = stepExplanation(n, tpl);
                return (
                  <div key={n.id} style={{
                    padding: '16px 18px', background: '#FFFFFF',
                    border: '1px solid rgba(226,232,240,0.7)', borderRadius: 12,
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                      <span style={{
                        width: 22, height: 22, borderRadius: 999, flexShrink: 0,
                        background: '#F1F5F9', color: '#475569',
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 11, fontWeight: 600,
                      }}>{i + 1}</span>
                      {meta.logo && (
                        <span style={{ width: 22, height: 22, borderRadius: 6, background: '#FFFFFF', border: '1px solid rgba(226,232,240,0.8)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                          <img src={meta.logo} alt="" style={{ maxWidth: '72%', maxHeight: '72%', objectFit: 'contain' }} />
                        </span>
                      )}
                      <span style={{
                        fontSize: 10.5, fontWeight: 500, color: '#94A3B8',
                        textTransform: 'uppercase', letterSpacing: '.06em',
                      }}>
                        {meta.kind === 'trigger' ? 'Auslöser' : meta.kind === 'cond' ? 'Bedingung' : meta.kind === 'action' ? 'Aktion' : 'Warten'}
                      </span>
                    </div>
                    <div style={{ fontSize: 14.5, fontWeight: 600, color: '#0F172A', marginBottom: 6 }}>
                      {exp.title}
                    </div>
                    <div style={{ fontSize: 13, color: '#475569', lineHeight: 1.65 }}>
                      {exp.body}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RECHTE SPALTE — Preview, sticky, eigener Hintergrund */}
          <div style={{
            background: 'linear-gradient(155deg, #F8F7FC 0%, #F3F2FA 60%, #EFEEF7 100%)',
            borderLeft: '1px solid rgba(226,232,240,0.7)',
            display: 'flex', flexDirection: 'column',
            overflow: 'hidden',
            position: 'relative',
          }}>
            {/* Dezente Deko-Kreise im Hintergrund */}
            <span style={{ position: 'absolute', top: -80, right: -80, width: 220, height: 220, borderRadius: '50%', background: 'rgba(100,92,255,0.08)', pointerEvents: 'none' }} />
            <span style={{ position: 'absolute', bottom: -60, left: -60, width: 160, height: 160, borderRadius: '50%', background: 'rgba(100,92,255,0.05)', pointerEvents: 'none' }} />

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '44px 36px', position: 'relative', zIndex: 1, minHeight: 0 }}>
              {/* Überschrift über Preview */}
              <div style={{ fontSize: 10.5, fontWeight: 600, color: '#645CFF', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 18, alignSelf: 'flex-start' }}>
                Vorschau
              </div>

              {/* Das Platzhalter-Bild / der Device-Mock */}
              <div style={{ width: '100%', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0 }}>
                <TemplateHeroPreview tpl={tpl} />
              </div>

              {/* Caption unter der Preview */}
              <div style={{ fontSize: 12, color: '#64748B', marginTop: 20, textAlign: 'center', lineHeight: 1.5, maxWidth: 280 }}>
                So sieht die Nachricht aus, die dein Kunde bekommt — direkt mit deinen Shop-Daten personalisiert.
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 44px', borderTop: '1px solid rgba(226,232,240,0.7)', background: '#FFFFFF', flexShrink: 0 }}>
          <span style={{ fontSize: 12.5, color: '#94A3B8' }}>
            {(tpl.uses ?? 0).toLocaleString('de-DE')} User nutzen dieses Template
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onClose} type="button" style={{ height: 36, padding: '0 16px', borderRadius: 8, border: '1px solid rgba(226,232,240,0.8)', background: '#FFFFFF', color: '#475569', fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }}>
              Schließen
            </button>
            <button onClick={() => onUseTemplate(tpl)} type="button" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 36, padding: '0 18px', border: 'none', borderRadius: 8, background: '#645CFF', color: '#FFFFFF', fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 1px 2px rgba(100,92,255,0.3)' }}>
              Template übernehmen <ArrowRight size={13} strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function CategoryTabButton({ cat, active, onClick }) {
  const [hov, setHov] = useState(false);
  const meta = CAT_META[cat.key];
  const Icon = meta.Icon;
  const showAccent = active || hov;
  const hoverFill = hov && !active;
  return (
    <button type="button" onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 6,
        padding: '14px 12px 16px', marginBottom: -1,
        background: hoverFill ? '#F1F5F9' : 'transparent',
        borderRadius: '10px 10px 0 0',
        border: 'none', cursor: 'pointer',
        borderBottom: `2px solid ${active ? '#645CFF' : 'transparent'}`,
        fontFamily: 'inherit',
        minWidth: 80,
        transition: 'background 160ms ease, border-color 160ms ease',
      }}>
      <Icon size={22}
        color={showAccent ? '#645CFF' : '#94A3B8'}
        strokeWidth={1.6}
        style={{ transition: 'color 160ms ease' }} />
      <span style={{
        fontSize: 13, fontWeight: active ? 600 : 500,
        color: active ? '#0F172A' : hov ? '#0F172A' : '#64748B',
        transition: 'color 160ms ease',
      }}>{cat.label}</span>
    </button>
  );
}

function TemplateGallery({ onUseTemplate, onOpenEditor, flows, onSelectFlow }) {
  const { persona } = useSupplier();
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('all');
  const [sort, setSort] = useState('popular'); // popular | recent | name
  const [detail, setDetail] = useState(null);

  const filtered = useMemo(() => {
    let list = FLOW_TEMPLATES.filter(t => {
      // Persona-Filter: Brand sieht nur Brand-taugliche Templates, Dropship sieht alles
      if (persona && t.personas && !t.personas.includes(persona)) return false;
      if (cat !== 'all' && t.category !== cat) return false;
      if (search) {
        const q = search.toLowerCase();
        if (!t.name.toLowerCase().includes(q) && !t.oneliner.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q)) return false;
      }
      return true;
    });
    if (sort === 'popular') list = list.sort((a, b) => b.uses - a.uses);
    if (sort === 'name') list = list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'recent') list = list.sort((a, b) => (b.recommended ? 1 : 0) - (a.recommended ? 1 : 0));
    return list;
  }, [search, cat, sort, persona]);

  return (
    <div style={{ flex: 1, overflowY: 'auto' }}>
      {/* Search + sort row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '20px 48px 4px' }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 480 }}>
          <Search size={14} color="#94A3B8" strokeWidth={1.8} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Templates durchsuchen…"
            style={{ width: '100%', height: 38, fontSize: 13, border: '1px solid rgba(226,232,240,0.7)', borderRadius: 9999, padding: '0 14px 0 38px', color: '#334155', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', background: '#FFFFFF' }} />
        </div>
        <div style={{ flex: 1 }} />
        <button title="Filter"
          style={{ width: 34, height: 34, border: '1px solid rgba(226,232,240,0.7)', borderRadius: 8, background: '#FFFFFF', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <FilterIcon size={14} color="#64748B" strokeWidth={1.8} />
        </button>
        <button title="Sortieren"
          style={{ width: 34, height: 34, border: '1px solid rgba(226,232,240,0.7)', borderRadius: 8, background: '#FFFFFF', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setSort(sort === 'popular' ? 'name' : sort === 'name' ? 'recent' : 'popular')}>
          <ArrowUpDown size={14} color="#64748B" strokeWidth={1.8} />
        </button>
      </div>

      {/* Tab row — Tidio style: vertical icon + label (CENTERED) */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 56, padding: '0 48px', borderBottom: '1px solid rgba(226,232,240,0.7)' }}>
        {FLOW_CATEGORIES.filter(c => {
          if (c.key === 'all') return true;
          return FLOW_TEMPLATES.some(t => t.category === c.key && (!persona || !t.personas || t.personas.includes(persona)));
        }).map(c => (
          <CategoryTabButton
            key={c.key}
            cat={c}
            active={cat === c.key}
            onClick={() => setCat(c.key)}
          />
        ))}
      </div>

      {/* Grid — 4 cols, first item spans 2 (featured), generous padding */}
      <div style={{ padding: '32px 48px 56px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18 }}>
        {filtered.map((t, i) => (
          <TemplateCard key={t.key} tpl={t} featured={i === 0} onClick={() => setDetail(t)} />
        ))}
      </div>
      {filtered.length === 0 && (
        <div style={{ padding: 60, textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>
          Keine Templates gefunden für „{search}"
        </div>
      )}

      <TemplateDetailModal tpl={detail} onClose={() => setDetail(null)} onUseTemplate={(t) => { setDetail(null); onUseTemplate(t); }} />
    </div>
  );
}

// ─── MY FLOWS VIEW (Tidio-Stil) ──────────────────────────────────────────────
function MyFlowsView({ flows, onToggle, onOpen, onGotoTemplates, onCreateBlank }) {
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterTrigger, setFilterTrigger] = useState('all');
  const [search, setSearch] = useState('');

  const executed = flows.reduce((s, f) => s + f.runs, 0);
  const activeCount = flows.filter(f => f.active).length;
  const avgEngagement = flows.length ? Math.round(flows.filter(f => f.runs > 0).length / flows.length * 100) : 0;

  const rows = useMemo(() => {
    return flows.filter(f => {
      if (filterStatus === 'active' && !f.active) return false;
      if (filterStatus === 'paused' && f.active) return false;
      if (search && !f.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [flows, filterStatus, search]);

  // Stats im Autopilot-Übersicht-Stil: flache Info-Blöcke mit Dividern, keine Cards
  const kpis = [
    { label: 'Ausgeführt',   value: executed.toLocaleString('de-DE'), hint: 'Gesamte Flow-Läufe' },
    { label: 'Engagement',    value: `${avgEngagement}%`,              hint: 'Kunden-Reaktionsquote' },
    { label: 'Aktive Flows',  value: `${activeCount}/${flows.length}`, hint: 'Aktuell live' },
  ];

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '24px 48px 56px', background: '#FFFFFF' }}>
      {/* Top-right actions */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, marginBottom: 4 }}>
        <button type="button" onClick={onCreateBlank}
          style={{ height: 34, padding: '0 14px', borderRadius: 8, border: '1px solid #E5E7EB', background: '#FFFFFF', color: '#334155', fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }}>
          Von Grund auf
        </button>
        <button type="button" onClick={onGotoTemplates}
          style={{ height: 34, padding: '0 14px', borderRadius: 8, border: 'none', background: '#645CFF', color: '#FFFFFF', fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 6, boxShadow: '0 1px 2px rgba(100,92,255,0.3)' }}>
          <Plus size={12} strokeWidth={2} /> Aus Vorlage
        </button>
      </div>

      {/* Stats-Zeile — Autopilot-Stil: keine Cards, nur horizontale Divider oben/unten, vertikale Divider dazwischen */}
      <div style={{ display: 'flex', marginTop: 20, paddingTop: 22, paddingBottom: 22, borderTop: '1px solid #E5E7EB', borderBottom: '1px solid #E5E7EB' }}>
        {kpis.map((k, i) => (
          <div key={k.label} style={{
            flex: 1,
            paddingLeft: i === 0 ? 0 : 32,
            paddingRight: i === kpis.length - 1 ? 0 : 32,
            borderRight: i === kpis.length - 1 ? 'none' : '1px solid #E5E7EB',
          }}>
            <div style={{ fontSize: 11, fontWeight: 500, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {k.label}
            </div>
            <div style={{ fontSize: 28, fontWeight: 600, color: '#1A1F36', letterSpacing: '-0.02em', marginTop: 8, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
              {k.value}
            </div>
            <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 8 }}>
              {k.hint}
            </div>
          </div>
        ))}
      </div>

      {/* Section-Header + Filter-Leiste */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 32, marginBottom: 14 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, color: '#1A1F36', margin: 0, letterSpacing: '-0.01em' }}>
          {rows.length} {rows.length === 1 ? 'Flow' : 'Flows'}
        </h2>
        <div style={{ flex: 1 }} />
        <div style={{ position: 'relative', width: 220 }}>
          <Search size={13} color="#94A3B8" strokeWidth={1.8} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Suchen…"
            style={{ width: '100%', height: 34, fontSize: 13, border: '1px solid #E5E7EB', borderRadius: 8, padding: '0 12px 0 32px', color: '#334155', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', background: '#FFFFFF' }} />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          style={{ height: 34, border: '1px solid #E5E7EB', borderRadius: 8, background: '#FFFFFF', padding: '0 12px', fontSize: 13, color: '#475569', fontFamily: 'inherit', cursor: 'pointer' }}>
          <option value="all">Alle Status</option>
          <option value="active">Nur aktive</option>
          <option value="paused">Nur pausierte</option>
        </select>
      </div>

      {/* Flache Tabelle — keine Shadow-Wrapper, nur horizontale Border-Rows (Autopilot/Retouren-Stil) */}
      <div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px 140px 90px 40px', padding: '10px 4px', borderBottom: '1px solid #E5E7EB', fontSize: 11, fontWeight: 500, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          <span>Name</span>
          <span>Ausgeführt</span>
          <span>Engagement</span>
          <span>Aktiv</span>
          <span />
        </div>
        {rows.map((f) => (
          <div key={f.id} onClick={() => onOpen(f.id)}
            style={{
              display: 'grid', gridTemplateColumns: '1fr 140px 140px 90px 40px',
              padding: '16px 4px', alignItems: 'center',
              borderBottom: '1px solid #F1F5F9',
              cursor: 'pointer', transition: 'background 120ms',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#FAFBFC'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: f.active ? '#645CFF' : '#CBD5E1', flexShrink: 0 }} />
              <span style={{ fontSize: 13.5, fontWeight: 500, color: '#1A1F36', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', letterSpacing: '-0.005em' }}>{f.name}</span>
            </div>
            <span style={{ fontSize: 13, color: '#475569', fontVariantNumeric: 'tabular-nums' }}>
              {f.runs > 0 ? `${f.runs.toLocaleString('de-DE')} Läufe` : <span style={{ color: '#9CA3AF' }}>—</span>}
            </span>
            <span style={{ fontSize: 13, color: '#475569', fontVariantNumeric: 'tabular-nums' }}>
              {f.runs > 0 ? `${Math.min(98, 40 + (f.runs % 50))}%` : <span style={{ color: '#9CA3AF' }}>—</span>}
            </span>
            <div onClick={e => { e.stopPropagation(); onToggle(f.id); }}
              style={{
                width: 32, height: 18, borderRadius: 999, position: 'relative',
                background: f.active ? '#645CFF' : '#CBD5E1', cursor: 'pointer', transition: 'background 150ms',
              }}>
              <span style={{
                position: 'absolute', top: 2, left: f.active ? 16 : 2,
                width: 14, height: 14, borderRadius: '50%', background: '#FFFFFF',
                transition: 'left 150ms', boxShadow: '0 1px 2px rgba(15,23,42,0.15)',
              }} />
            </div>
            <button type="button" onClick={e => e.stopPropagation()}
              style={{ width: 28, height: 28, borderRadius: 6, border: 'none', background: 'transparent', cursor: 'pointer', color: '#94A3B8', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <MoreHorizontal size={14} strokeWidth={1.8} />
            </button>
          </div>
        ))}
        {rows.length === 0 && (
          <div style={{ padding: '48px 0', textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>
            Keine Flows passen zu den Filtern.
          </div>
        )}
      </div>
    </div>
  );
}

// ─── MAIN VIEW ───────────────────────────────────────────────────────────────
// ─── FLOW ANALYTICS MODAL ────────────────────────────────────────────────────
const ANALYTICS_TABS = [
  { key: 'executed',   label: 'Ausgeführt',    accent: '#645CFF', desc: 'Wie oft ist der Flow gestartet — pro Tag.' },
  { key: 'engagement', label: 'Engagement',     accent: '#16A34A', desc: 'Anteil Kunden, die reagiert haben (Mail geöffnet / WA geantwortet).' },
  { key: 'conversion', label: 'Konversion',     accent: '#0369A1', desc: 'Anteil Läufe, die ihr Ziel erreicht haben (Reply, Click, Refund akzeptiert).' },
  { key: 'handoff',    label: 'Übergabe',       accent: '#B45309', desc: 'Wie oft wurde an Operator eskaliert (Auto-Lösung fehlgeschlagen).' },
];

// Mock Time-Series Generator — stabil via seeded random aus flowId
function mockSeries(flowId, tabKey, days = 30) {
  const seedStr = `${flowId}-${tabKey}`;
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  const rand = () => { seed = (seed * 1103515245 + 12345) >>> 0; return (seed & 0x7fffffff) / 0x7fffffff; };
  const base = { executed: 8, engagement: 65, conversion: 42, handoff: 12 }[tabKey] || 10;
  const noise = { executed: 5, engagement: 20, conversion: 18, handoff: 8 }[tabKey] || 3;
  const data = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const drift = Math.sin(i / 4) * (noise * 0.4);
    const val = Math.max(0, Math.round(base + drift + (rand() - 0.5) * noise));
    data.push({
      date: d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }),
      value: tabKey === 'executed' || tabKey === 'handoff' ? val : Math.min(100, val),
    });
  }
  return data;
}

function AnalyticsKPI({ label, value, unit, trend, accent }) {
  return (
    <div style={{ background: '#FFFFFF', borderRadius: 10, padding: '14px 16px', boxShadow: '0 0 0 1px rgba(226,232,240,0.6)' }}>
      <div style={{ fontSize: 11, fontWeight: 500, color: '#64748B', marginBottom: 6 }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span style={{ fontSize: 24, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.02em' }}>{value}</span>
        {unit && <span style={{ fontSize: 12, color: '#94A3B8' }}>{unit}</span>}
      </div>
      {trend != null && (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 3, marginTop: 4, fontSize: 10.5, fontWeight: 600, color: trend >= 0 ? '#16A34A' : '#DC2626' }}>
          {trend >= 0 ? <TrendingUp size={11} strokeWidth={2.2} /> : <TrendingDown size={11} strokeWidth={2.2} />}
          {trend >= 0 ? '+' : ''}{trend}% vs. Vorperiode
        </div>
      )}
    </div>
  );
}

function FlowAnalyticsModal({ flow, onClose, onOpenEditor, onOpenEditorAnalyze }) {
  const [tab, setTab] = useState('executed');
  const [range, setRange] = useState(30);
  const data = useMemo(() => mockSeries(flow.id, tab, range), [flow.id, tab, range]);
  const currentTab = ANALYTICS_TABS.find(t => t.key === tab);
  const isPercent = tab !== 'executed' && tab !== 'handoff';
  // Chart immer dezent Lila — unabhängig vom Tab
  const CHART_COLOR = '#645CFF';
  const RANGE_OPTIONS = [
    { value: 7,  label: 'Letzte 7 Tage' },
    { value: 30, label: 'Letzte 30 Tage' },
    { value: 90, label: 'Letzte 90 Tage' },
  ];

  const total = data.reduce((s, d) => s + d.value, 0);
  const avg = Math.round(total / data.length);
  const peak = Math.max(...data.map(d => d.value));
  const trend = Math.round((data.slice(-7).reduce((s, d) => s + d.value, 0) / 7 - data.slice(0, 7).reduce((s, d) => s + d.value, 0) / 7) * 10 / 10);

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.4)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}
      onClick={onClose}>
      <div onClick={e => e.stopPropagation()}
        style={{
          width: 'min(960px, 100%)', maxHeight: '90vh', background: '#FFFFFF', borderRadius: 16,
          boxShadow: '0 24px 64px rgba(15,23,42,0.25)', display: 'flex', flexDirection: 'column', overflow: 'hidden',
        }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '20px 22px', borderBottom: '1px solid rgba(226,232,240,0.7)', gap: 16 }}>
          <div style={{ minWidth: 0, paddingTop: 4 }}>
            <div style={{ fontSize: 10.5, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 4 }}>Flow-Performance</div>
            <div style={{ fontSize: 17, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.015em' }}>{flow.name}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            {/* Zeitraum-Pills — wie Dashboard, dezent */}
            <div style={{ display: 'inline-flex', gap: 4, padding: 4, background: '#F1F5F9', borderRadius: 10 }}>
              {RANGE_OPTIONS.map(opt => {
                const active = range === opt.value;
                return (
                  <button key={opt.value} type="button"
                    onClick={() => setRange(opt.value)}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      height: 32, padding: '0 14px', borderRadius: 8,
                      border: 'none', cursor: 'pointer', fontFamily: 'inherit',
                      fontSize: 12.5, fontWeight: active ? 600 : 500,
                      background: active ? '#FFFFFF' : 'transparent',
                      color: active ? '#0F172A' : '#64748B',
                      boxShadow: active ? '0 1px 3px rgba(15,23,42,0.08), 0 0 0 1px rgba(226,232,240,0.6)' : 'none',
                      transition: 'all 120ms',
                    }}>
                    <Calendar size={12} strokeWidth={1.9} color={active ? '#645CFF' : '#94A3B8'} />
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <button type="button" onClick={onClose}
              style={{ width: 32, height: 32, borderRadius: 8, border: 'none', background: '#F1F5F9', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#64748B' }}>
              <X size={15} strokeWidth={1.8} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 0, padding: '0 22px', borderBottom: '1px solid rgba(226,232,240,0.7)', flexShrink: 0 }}>
          {ANALYTICS_TABS.map(t => {
            const active = tab === t.key;
            return (
              <button key={t.key} type="button" onClick={() => setTab(t.key)}
                style={{
                  border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit',
                  padding: '12px 14px', fontSize: 12.5, fontWeight: active ? 600 : 500,
                  color: active ? '#0F172A' : '#64748B',
                  borderBottom: active ? `2px solid ${CHART_COLOR}` : '2px solid transparent',
                  marginBottom: -1, transition: 'all 120ms',
                }}>
                {t.label}
              </button>
            );
          })}
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 22px' }}>
          <p style={{ fontSize: 12.5, color: '#64748B', margin: '0 0 16px', lineHeight: 1.5 }}>{currentTab.desc}</p>

          {/* KPI Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 18 }}>
            <AnalyticsKPI
              label={tab === 'executed' ? 'Gesamt-Läufe' : tab === 'handoff' ? 'Eskalationen' : 'Durchschnitt'}
              value={tab === 'executed' || tab === 'handoff' ? total.toLocaleString('de-DE') : `${avg}`}
              unit={isPercent ? '%' : ''}
              trend={trend}
              accent={currentTab.accent}
            />
            <AnalyticsKPI label="Spitzenwert" value={`${peak}${isPercent ? '%' : ''}`} />
            <AnalyticsKPI label="Zeitraum" value={`${range} Tage`} />
          </div>

          {/* Chart — immer dezent Lila, unabhängig vom Tab */}
          <div style={{ background: '#FAFBFC', borderRadius: 12, padding: '16px 12px 8px', boxShadow: '0 0 0 1px rgba(226,232,240,0.5)' }}>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={data} margin={{ top: 6, right: 12, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="grad-chart-lila" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={CHART_COLOR} stopOpacity={0.22} />
                    <stop offset="100%" stopColor={CHART_COLOR} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10.5, fill: '#94A3B8' }} axisLine={false} tickLine={false} interval={Math.floor(range / 8)} />
                <YAxis tick={{ fontSize: 10.5, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={32} />
                <Tooltip contentStyle={{ background: '#0F172A', border: 'none', borderRadius: 8, fontSize: 12, padding: '6px 10px' }}
                  labelStyle={{ color: '#FFFFFF', fontWeight: 600 }}
                  itemStyle={{ color: '#FFFFFF' }}
                  formatter={(v) => [`${v}${isPercent ? '%' : ''}`, currentTab.label]} />
                <Area type="monotone" dataKey="value" stroke={CHART_COLOR} strokeWidth={2} fill="url(#grad-chart-lila)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Flow Summary */}
          <div style={{ marginTop: 20, padding: '12px 14px', background: '#F8F7FC', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ fontSize: 12, color: '#475569' }}>
              <strong style={{ color: '#0F172A' }}>{flow.nodes?.length || 0}</strong> Schritte · <strong style={{ color: flow.active ? '#16A34A' : '#94A3B8' }}>{flow.active ? 'Aktiv' : 'Pausiert'}</strong> · Letzter Lauf: {flow.lastRun || '—'}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div style={{ display: 'flex', gap: 8, padding: '14px 22px', borderTop: '1px solid rgba(226,232,240,0.7)', justifyContent: 'flex-end' }}>
          <button type="button" onClick={onOpenEditorAnalyze}
            style={{ height: 36, padding: '0 14px', borderRadius: 8, border: '1px solid rgba(226,232,240,0.8)', background: '#FFFFFF', color: '#334155', fontSize: 12.5, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <BarChart3 size={13} strokeWidth={1.8} /> Im Editor analysieren
          </button>
          <button type="button" onClick={onOpenEditor}
            style={{ height: 36, padding: '0 16px', borderRadius: 8, border: 'none', background: '#645CFF', color: '#FFFFFF', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 6, boxShadow: '0 1px 3px rgba(100,92,255,0.3)' }}>
            <Edit3 size={13} strokeWidth={1.9} /> Schritte bearbeiten
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SupplierFlowsView() {
  const { persona } = useSupplier();
  const [view, setView] = useState('myflows'); // 'myflows' | 'gallery' | 'editor' | 'analytics'
  const [flows, setFlows] = useState(DEFAULT_FLOWS);
  const [selectedFlowId, setSelectedFlowId] = useState(flows[0].id);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryTab, setLibraryTab] = useState('actions');
  const [insertAfter, setInsertAfter] = useState(null);
  const branchInsertRef = useRef(null); // { condId, branch: 'yes'|'no' } — ref avoids stale closure in NodeLibrary onAdd
  const [dragOverIdx, setDragOverIdx] = useState(null);
  const [analyticsFlowId, setAnalyticsFlowId] = useState(null);
  const [mode, setMode] = useState('edit');
  const [zoom, setZoom] = useState(1);
  const [panMode, setPanMode] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [testRun, setTestRun] = useState(null);
  const [renamingFlow, setRenamingFlow] = useState(false);
  const [spacePressed, setSpacePressed] = useState(false);
  const [pulse, setPulse] = useState(null); // 'copy'|'delete' für Button-Animation
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const down = e => {
      if (e.code === 'Space' && !e.repeat && !['INPUT','TEXTAREA'].includes(e.target.tagName)) {
        e.preventDefault();
        setSpacePressed(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
    };
    const up = e => { if (e.code === 'Space') setSpacePressed(false); };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  });

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2000); };
  // History für Undo/Redo
  const [history, setHistory] = useState([]);
  const [future, setFuture] = useState([]);
  const canUndo = history.length > 0;
  const canRedo = future.length > 0;

  const flow = flows.find(f => f.id === selectedFlowId) || flows[0];
  const selectedNode = flow?.nodes.find(n => n.id === selectedNodeId);

  // History-Helpers
  const editorRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  useEffect(() => {
    const onFs = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) editorRef.current?.requestFullscreen?.();
    else document.exitFullscreen?.();
  };
  const resetAll = () => {
    if (!history.length) return;
    if (!window.confirm('Alle ungespeicherten Änderungen verwerfen?')) return;
    setFlows(history[0]);
    setFuture([]);
    setHistory([]);
    showToast('Auf Anfang zurückgesetzt');
  };
  const pushHistory = () => { setHistory(h => [...h.slice(-19), flows]); setFuture([]); };
  const undo = () => {
    if (!canUndo) return;
    setFuture(f => [flows, ...f]);
    setHistory(h => { const prev = h[h.length - 1]; setFlows(prev); return h.slice(0, -1); });
  };
  const redo = () => {
    if (!canRedo) return;
    setHistory(h => [...h, flows]);
    setFuture(f => { const [next, ...rest] = f; setFlows(next); return rest; });
  };

  const toggleFlow = (id) => { pushHistory(); setFlows(prev => prev.map(f => f.id === id ? { ...f, active: !f.active } : f)); };

  const renameFlow = (id, name) => { pushHistory(); setFlows(prev => prev.map(f => f.id === id ? { ...f, name } : f)); };

  const duplicateFlow = () => {
    pushHistory();
    const copy = { ...flow, id: `f-${Date.now()}`, name: `${flow.name} (Kopie)`, active: false, runs: 0, lastRun: '—' };
    setFlows(prev => [copy, ...prev]);
  };

  const deleteFlow = () => {
    pushHistory();
    setFlows(prev => prev.filter(f => f.id !== flow.id));
    setView('myflows');
  };

  const recenter = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

  const makeNode = (type) => {
    const newNode = { id: `n-${Date.now()}-${Math.floor(Math.random() * 1000)}`, type, config: {} };
    if (NODE_META[type]?.kind === 'cond') newNode.branches = { yes: [], no: [] };
    return newNode;
  };

  const insertNode = (afterId, type) => {
    pushHistory();
    setFlows(prev => prev.map(f => {
      if (f.id !== flow.id) return f;
      const idx = afterId == null ? -1 : f.nodes.findIndex(n => n.id === afterId);
      const newNode = makeNode(type);
      const next = [...f.nodes];
      next.splice(idx + 1, 0, newNode);
      return { ...f, nodes: next };
    }));
    setLibraryOpen(false);
    setInsertAfter(null);
    setDragOverIdx(null);
  };

  const insertNodeAt = (idx, type) => {
    pushHistory();
    setFlows(prev => prev.map(f => {
      if (f.id !== flow.id) return f;
      const newNode = makeNode(type);
      const next = [...f.nodes];
      next.splice(idx, 0, newNode);
      return { ...f, nodes: next };
    }));
    setDragOverIdx(null);
  };

  // Append node into a condition's branch (yes/no), and add it to flow.nodes
  const insertIntoBranch = (condId, branch, type) => {
    pushHistory();
    setFlows(prev => prev.map(f => {
      if (f.id !== flow.id) return f;
      const newNode = makeNode(type);
      return {
        ...f,
        nodes: [
          ...f.nodes.map(n =>
            n.id === condId
              ? { ...n, branches: { ...n.branches, [branch]: [...(n.branches?.[branch] || []), newNode.id] } }
              : n
          ),
          newNode,
        ],
      };
    }));
    setLibraryOpen(false);
    setInsertAfter(null);
    branchInsertRef.current = null;
  };

  const deleteNode = (id) => {
    pushHistory();
    setFlows(prev => prev.map(f => {
      if (f.id !== flow.id) return f;
      // Remove from any branch arrays
      const cleanedNodes = f.nodes
        .map(n => n.branches
          ? { ...n, branches: { yes: n.branches.yes.filter(i => i !== id), no: n.branches.no.filter(i => i !== id) } }
          : n)
        .filter(n => n.id !== id);
      return { ...f, nodes: cleanedNodes };
    }));
    setSelectedNodeId(null);
  };

  const totalRuns = flows.reduce((s, f) => s + f.runs, 0);
  const activeCount = flows.filter(f => f.active).length;

  const useTemplate = (tpl) => {
    // Mail/WhatsApp-Nodes mit dem passenden Message-Inhalt aus tpl.messages vorbefüllen,
    // damit der User den Flow direkt anschmeißen kann — nur noch Mail-Inhalt anpassen.
    const channelByType = { klaviyo_mail: 'mail', gmail_send: 'mail', whatsapp_customer: 'whatsapp', whatsapp_supplier: 'whatsapp' };
    const agentMessages = (tpl.messages || []).filter(m => m.from === 'agent');
    // Counter pro Channel — wenn ein Template mehrere Mails sendet, jede an einen anderen Mail-Node binden
    const counter = { mail: 0, whatsapp: 0 };
    const nodes = tpl.nodes.map(n => {
      const channel = channelByType[n.type];
      if (!channel) return n;
      const candidates = agentMessages.filter(m => m.channel === channel);
      const msg = candidates[counter[channel]] || candidates[0];
      if (!msg) return n;
      counter[channel]++;
      return { ...n, config: { ...n.config, subject: msg.subject || '', body: msg.body || '' } };
    });
    const newFlow = {
      id: `f-${Date.now()}`,
      name: tpl.name,
      active: false,
      runs: 0, lastRun: '—',
      nodes,
    };
    setFlows(prev => [newFlow, ...prev]);
    setSelectedFlowId(newFlow.id);
    setSelectedNodeId(null);
    setView('editor');
  };

  // Shared page header — Wissen-Stil: H1 + Underline-Tabs + Meta-Zeile
  const executedTotal = flows.reduce((s, f) => s + f.runs, 0);
  const metaByView = {
    myflows:   `${flows.length} Flows · ${activeCount} aktiv · ${executedTotal.toLocaleString('de-DE')} Läufe gesamt`,
    gallery:   `${FLOW_TEMPLATES.length} Vorlagen · ${FLOW_CATEGORIES.length - 1} Kategorien`,
    analytics: `Aggregierte Auswertung aller Flows`,
  };
  const titleByView = {
    myflows:   { title: 'Meine Flows', subtitle: 'Deine aktiven Automationen im Überblick — pausieren, bearbeiten, auswerten.' },
    gallery:   { title: 'Vorlagen',    subtitle: 'Fertig konfigurierte Flows — per Klick in deinen Workspace übernehmen.' },
    analytics: { title: 'Analyse',     subtitle: 'Performance aller Flows: Läufe, Engagement und Conversion im Vergleich.' },
  };
  const currentTitle = titleByView[view] || titleByView.myflows;
  const renderHeaderTabs = () => (
    <div style={{ background: '#FFFFFF', flexShrink: 0, padding: '24px 28px 0' }}>
      <h1 style={{ fontSize: 22, fontWeight: 600, color: '#1A1F36', margin: 0, lineHeight: 1.3 }}>
        {currentTitle.title}
      </h1>
      <p style={{ fontSize: 14, fontWeight: 400, color: '#6B7280', marginTop: 4, marginBottom: 0 }}>
        {currentTitle.subtitle}
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28, marginTop: 18 }}>
        {[
          { key: 'myflows',   label: 'Meine Flows' },
          { key: 'gallery',   label: 'Vorlagen' },
          { key: 'analytics', label: 'Analyse' },
        ].map(t => {
          const active = view === t.key;
          return (
            <button key={t.key} type="button" onClick={() => setView(t.key)}
              style={{
                position: 'relative',
                height: 38, padding: '0 2px',
                border: 'none', background: 'transparent',
                color: active ? '#0F172A' : '#64748B',
                fontSize: 14, fontWeight: active ? 600 : 500,
                cursor: 'pointer', fontFamily: 'inherit',
              }}>
              {t.label}
              {active && <span style={{ position: 'absolute', left: 0, right: 0, bottom: -1, height: 2, background: '#645CFF', borderRadius: 2 }} />}
            </button>
          );
        })}
      </div>
    </div>
  );

  // Persona-Filter: Brand sieht nur Brand-Flows, Dropship sieht alle
  const visibleFlows = flows.filter(f => !persona || !f.personas || f.personas.includes(persona));

  if (view === 'myflows') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, height: '100%', minHeight: 0, background: '#FFFFFF', overflow: 'hidden' }}>
        {renderHeaderTabs()}
        <MyFlowsView
          flows={visibleFlows}
          onToggle={toggleFlow}
          onOpen={(id) => setAnalyticsFlowId(id)}
          onGotoTemplates={() => setView('gallery')}
          onCreateBlank={() => {
            const blank = { id: `f-${Date.now()}`, name: 'Neuer Flow', active: false, runs: 0, lastRun: '—', nodes: [] };
            setFlows(prev => [blank, ...prev]);
            setSelectedFlowId(blank.id);
            setSelectedNodeId(null);
            setView('editor');
          }}
        />
        {analyticsFlowId && (() => {
          const af = flows.find(f => f.id === analyticsFlowId);
          if (!af) return null;
          return (
            <FlowAnalyticsModal
              flow={af}
              onClose={() => setAnalyticsFlowId(null)}
              onOpenEditor={() => { setSelectedFlowId(af.id); setMode('edit'); setAnalyticsFlowId(null); setView('editor'); }}
              onOpenEditorAnalyze={() => { setSelectedFlowId(af.id); setMode('analyze'); setAnalyticsFlowId(null); setView('editor'); }}
            />
          );
        })()}
      </div>
    );
  }

  if (view === 'gallery') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, height: '100%', minHeight: 0, background: '#FFFFFF', overflow: 'hidden' }}>
        {renderHeaderTabs()}
        <TemplateGallery
          onUseTemplate={useTemplate}
          onOpenEditor={() => setView('editor')}
          flows={visibleFlows}
          onSelectFlow={(id) => { setSelectedFlowId(id); setView('editor'); }}
        />
      </div>
    );
  }

  if (view === 'analytics') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, height: '100%', minHeight: 0, background: '#FFFFFF', overflow: 'hidden' }}>
        {renderHeaderTabs()}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', maxWidth: 400, padding: 40 }}>
            <BarChart3 size={32} color="#CBD5E1" strokeWidth={1.4} style={{ marginBottom: 16 }} />
            <div style={{ fontSize: 15, fontWeight: 600, color: '#0F172A', marginBottom: 8 }}>Analyse kommt bald</div>
            <div style={{ fontSize: 13, color: '#64748B', lineHeight: 1.6 }}>
              Hier landet die Performance-Auswertung aller Flows: Conversion-Raten, Kunden-Reaktionen pro Kanal, ROI der Auto-Resolves und Supplier-Response-Zeiten.
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={editorRef} style={{ display: 'flex', flexDirection: 'column', flex: 1, height: '100%', minHeight: 0, background: '#FFFFFF', overflow: 'hidden' }}>
      {/* ── Header (Tidio-Stil) ───────────────────────────────────── */}
      <div style={{ height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', background: '#FFFFFF', boxShadow: '0 1px 0 rgba(226,232,240,0.7)', flexShrink: 0, zIndex: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <button type="button" onClick={() => setView('myflows')} style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 13, color: '#64748B', padding: '4px 8px', fontFamily: 'inherit', borderRadius: 6 }}
            onMouseEnter={e => e.currentTarget.style.background = '#F8F7FC'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            Flows
          </button>
          <ChevronRight size={12} color="#CBD5E1" strokeWidth={2} />
          {renamingFlow ? (
            <input autoFocus defaultValue={flow?.name}
              onBlur={e => { renameFlow(flow.id, e.target.value || flow.name); setRenamingFlow(false); }}
              onKeyDown={e => { if (e.key === 'Enter') { renameFlow(flow.id, e.target.value || flow.name); setRenamingFlow(false); } if (e.key === 'Escape') setRenamingFlow(false); }}
              style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', border: '1px solid #645CFF', borderRadius: 6, padding: '4px 10px', outline: 'none', fontFamily: 'inherit', minWidth: 240 }} />
          ) : (
            <div onClick={() => setRenamingFlow(true)} title="Klicken zum Umbenennen"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 600, color: '#0F172A', cursor: 'text', padding: '4px 8px', borderRadius: 6, letterSpacing: '-0.005em' }}
              onMouseEnter={e => e.currentTarget.style.background = '#F8F7FC'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              {flow?.name}
              <PenSquare size={11} color="#94A3B8" strokeWidth={1.75} />
            </div>
          )}
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 500, color: flow.active ? '#047857' : '#94A3B8', background: flow.active ? '#ECFDF5' : '#F1F5F9', padding: '3px 8px', borderRadius: 999, marginLeft: 4 }}>
            <span style={{
              width: 6, height: 6, borderRadius: '50%',
              background: flow.active ? '#10B981' : '#CBD5E1',
              boxShadow: flow.active ? '0 0 6px rgba(16,185,129,0.7), 0 0 12px rgba(16,185,129,0.35)' : 'none',
              animation: flow.active ? 'flowPulse 1.8s ease-in-out infinite' : 'none',
            }} />
            {flow.active ? 'Aktiv' : 'Pausiert'}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button type="button"
            onClick={() => { setPulse('copy'); duplicateFlow(); showToast('Flow dupliziert'); setTimeout(() => setPulse(null), 400); }}
            title="Flow duplizieren"
            style={{ ...headerIconBtn, transform: pulse === 'copy' ? 'scale(1.2)' : 'scale(1)', background: pulse === 'copy' ? '#EEF0FF' : 'transparent' }}>
            <Copy size={13} color={pulse === 'copy' ? '#645CFF' : '#64748B'} strokeWidth={1.9} />
          </button>
          <button type="button"
            onClick={() => { if (!window.confirm('Diesen Flow wirklich löschen?')) return; setPulse('delete'); setTimeout(() => { deleteFlow(); showToast('Flow gelöscht'); setPulse(null); }, 200); }}
            title="Flow löschen"
            style={{ ...headerIconBtn, transform: pulse === 'delete' ? 'scale(0.7)' : 'scale(1)', opacity: pulse === 'delete' ? 0 : 1, background: pulse === 'delete' ? '#FEF2F2' : 'transparent' }}>
            <Trash2 size={13} color={pulse === 'delete' ? '#B91C1C' : '#64748B'} strokeWidth={1.9} />
          </button>
          <div style={{ width: 1, height: 20, background: 'rgba(226,232,240,0.9)', margin: '0 2px' }} />
          <button type="button" onClick={() => setTestRun({})}
            style={{ height: 32, padding: '0 14px', borderRadius: 8, border: '1px solid rgba(226,232,240,0.8)', background: '#FFFFFF', color: '#334155', fontSize: 12.5, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Play size={12} strokeWidth={1.9} /> Test it out
          </button>
          <button type="button" onClick={() => setView('myflows')}
            style={{ height: 32, padding: '0 14px', borderRadius: 8, border: '1px solid rgba(226,232,240,0.8)', background: '#FFFFFF', color: '#334155', fontSize: 12.5, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }}>
            Schließen
          </button>
          <button type="button" onClick={() => toggleFlow(flow.id)}
            style={{ height: 32, padding: '0 16px', borderRadius: 8, border: 'none', background: flow.active ? '#F1F5F9' : '#645CFF', color: flow.active ? '#475569' : '#FFFFFF', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 6, boxShadow: flow.active ? 'none' : '0 1px 2px rgba(100,92,255,0.3)' }}>
            {flow.active ? <><Pause size={11} strokeWidth={2} /> Pausieren</> : <><Power size={11} strokeWidth={2} /> Aktivieren</>}
          </button>
        </div>
      </div>

      {/* ── Body: Canvas + rechtes Panel ──────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', minHeight: 0, position: 'relative' }}>
        {/* Canvas */}
        <div
          onMouseDown={e => {
            const wantPan = panMode || e.shiftKey || spacePressed || e.button === 1;
            if (!wantPan) return;
            e.preventDefault();
            const startX = e.clientX, startY = e.clientY;
            const startPan = { ...pan };
            document.body.style.cursor = 'grabbing';
            document.body.style.userSelect = 'none';
            const onMove = ev => setPan({ x: startPan.x + (ev.clientX - startX), y: startPan.y + (ev.clientY - startY) });
            const onUp = () => {
              window.removeEventListener('mousemove', onMove);
              window.removeEventListener('mouseup', onUp);
              document.body.style.cursor = '';
              document.body.style.userSelect = '';
            };
            window.addEventListener('mousemove', onMove);
            window.addEventListener('mouseup', onUp);
          }}
          onWheel={e => {
            if (e.ctrlKey || e.metaKey) {
              e.preventDefault();
              setZoom(z => Math.min(2, Math.max(0.4, Math.round((z - e.deltaY * 0.002) * 100) / 100)));
            }
          }}
          style={{
          flex: 1, minWidth: 0, position: 'relative', overflow: 'hidden',
          background: '#F8F7FC',
          backgroundImage: 'radial-gradient(circle, rgba(148,163,184,0.35) 1px, transparent 1px)',
          backgroundSize: `${18 * zoom}px ${18 * zoom}px`,
          backgroundPosition: `${pan.x}px ${pan.y}px`,
          cursor: (panMode || spacePressed) ? 'grab' : 'default',
        }}>
          <div style={{ height: '100%', overflow: 'hidden' }}>
            <div style={{
              minHeight: '100%', padding: '48px 20px 120px',
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: '50% 0',
              transition: 'transform 0ms',
              pointerEvents: (panMode || spacePressed) ? 'none' : 'auto',
            }}>
              {/* Drop-Zone ganz oben (Position 0) */}
              <DropZone active={dragOverIdx === 0}
                onDragOver={e => { e.preventDefault(); setDragOverIdx(0); }}
                onDragLeave={() => setDragOverIdx(d => d === 0 ? null : d)}
                onDrop={e => { e.preventDefault(); const t = e.dataTransfer.getData('text/plain'); if (t) insertNodeAt(0, t); }} />
              {(!flow?.nodes || flow.nodes.length === 0) && (
                <div style={{
                  marginTop: 80, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18,
                  padding: '40px 28px', maxWidth: 420, textAlign: 'center',
                  background: 'rgba(255,255,255,0.6)', borderRadius: 16,
                  boxShadow: '0 0 0 1px rgba(226,232,240,0.7)', backdropFilter: 'blur(6px)',
                }}>
                  <div style={{
                    width: 56, height: 56, borderRadius: '50%',
                    background: 'linear-gradient(135deg, #645CFF 0%, #8B84FF 100%)',
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 8px 20px rgba(100,92,255,0.3)',
                  }}>
                    <Sparkles size={22} color="#FFFFFF" strokeWidth={1.9} />
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.01em', marginBottom: 4 }}>
                      Leg mit dem ersten Schritt los
                    </div>
                    <div style={{ fontSize: 12.5, color: '#64748B', lineHeight: 1.5 }}>
                      Klick auf eine Kategorie, zieh ein Element aus der Library rein oder nutz die runden Buttons am rechten Rand.
                    </div>
                  </div>
                  <div style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                    <button type="button"
                      onClick={() => { setLibraryTab('triggers'); setLibraryOpen(true); setInsertAfter(null); }}
                      style={{ fontSize: 11, fontWeight: 500, color: '#645CFF', background: '#EEF0FF', padding: '6px 11px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 5, border: 'none', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 120ms' }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#DDDEFF'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = '#EEF0FF'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                      <Zap size={11} strokeWidth={2} /> Auslöser
                    </button>
                    <button type="button"
                      onClick={() => { setLibraryTab('conditions'); setLibraryOpen(true); setInsertAfter(null); }}
                      style={{ fontSize: 11, fontWeight: 500, color: '#475569', background: '#F1F5F9', padding: '6px 11px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 5, border: 'none', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 120ms' }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#E2E8F0'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = '#F1F5F9'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                      <GitBranch size={11} strokeWidth={2} /> Bedingung
                    </button>
                    <button type="button"
                      onClick={() => { setLibraryTab('actions'); setLibraryOpen(true); setInsertAfter(null); }}
                      style={{ fontSize: 11, fontWeight: 500, color: '#645CFF', background: '#EEF0FF', padding: '6px 11px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 5, border: 'none', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 120ms' }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#DDDEFF'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = '#EEF0FF'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                      <Sparkles size={11} strokeWidth={2} /> Aktion
                    </button>
                  </div>
                </div>
              )}
              {(() => {
                if (!flow?.nodes?.length) return null;
                // Identify nodes used in any branch — those render INSIDE the branch column, not in main path
                const branchedIds = new Set();
                flow.nodes.forEach(n => {
                  if (n.branches) {
                    [...(n.branches.yes || []), ...(n.branches.no || [])].forEach(id => branchedIds.add(id));
                  }
                });
                const mainPath = flow.nodes.filter(n => !branchedIds.has(n.id));

                // Recursive renderer used by both main path and branch columns
                const nodeMap = Object.fromEntries(flow.nodes.map(n => [n.id, n]));
                const renderChain = (nodeIds, ctx) => {
                  return nodeIds.map((id, i) => {
                    const n = nodeMap[id];
                    if (!n) return null;
                    const next = nodeIds[i + 1];
                    const hasBranches = !!n.branches;
                    return (
                      <React.Fragment key={n.id}>
                        <NodeBox node={n} selected={selectedNodeId === n.id}
                          mode={mode}
                          runStats={mode === 'analyze' ? mockStatsFor(n.id, n.type) : null}
                          onClick={() => { setSelectedNodeId(n.id); setLibraryOpen(false); }} />
                        {hasBranches ? (
                          <BranchSplit
                            condNode={n}
                            allNodes={flow.nodes}
                            renderChain={renderChain}
                            onAddToBranch={(condId, branch) => {
                              branchInsertRef.current = { condId, branch };
                              setLibraryTab('actions');
                              setLibraryOpen(true);
                              setSelectedNodeId(null);
                            }}
                          />
                        ) : next ? (
                          <Connector
                            onAdd={() => { setInsertAfter(n.id); setLibraryOpen(true); setSelectedNodeId(null); }}
                          />
                        ) : null}
                      </React.Fragment>
                    );
                  });
                };

                return (
                  <>
                    {renderChain(mainPath.map(n => n.id), 'main')}
                    {/* Tail-CTA nur am Ende des Main-Path, wenn nicht 'end' */}
                    {mainPath.length > 0 && mainPath[mainPath.length - 1].type !== 'end' &&
                     !mainPath[mainPath.length - 1].branches && (
                      <TailConnector
                        isDropTarget={dragOverIdx === flow.nodes.length}
                        onDragOver={e => { e.preventDefault(); setDragOverIdx(flow.nodes.length); }}
                        onDragLeave={() => setDragOverIdx(d => d === flow.nodes.length ? null : d)}
                        onDrop={e => { e.preventDefault(); const t = e.dataTransfer.getData('text/plain'); if (t) insertNodeAt(flow.nodes.length, t); }}
                        onAdd={() => { setInsertAfter(mainPath[mainPath.length - 1].id); setLibraryOpen(true); setLibraryTab('actions'); setSelectedNodeId(null); }}
                        onEnd={() => { insertNodeAt(flow.nodes.length, 'end'); }}
                      />
                    )}
                  </>
                );
              })()}
            </div>
          </div>

          {/* Floating Quick-Add Buttons rechts am Canvas-Rand */}
          {!libraryOpen && !selectedNode && (
            <div style={{ position: 'absolute', right: 20, top: '50%', transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', gap: 12, zIndex: 6 }}>
              <QuickAddButton kind="trigger" label="Auslöser hinzufügen"
                onClick={() => { setLibraryTab('triggers'); setLibraryOpen(true); setInsertAfter(null); }} />
              <QuickAddButton kind="condition" label="Bedingung hinzufügen"
                onClick={() => { setLibraryTab('conditions'); setLibraryOpen(true); setInsertAfter(null); }} />
              <QuickAddButton kind="action" label="Aktion hinzufügen"
                onClick={() => { setLibraryTab('actions'); setLibraryOpen(true); setInsertAfter(null); }} />
            </div>
          )}

          <CanvasToolbar
            mode={mode} setMode={setMode}
            zoom={zoom} setZoom={setZoom}
            onRecenter={recenter}
            onUndo={undo} onRedo={redo}
            canUndo={canUndo} canRedo={canRedo}
            panMode={panMode} setPanMode={setPanMode}
            onResetAll={resetAll}
            onFullscreen={toggleFullscreen}
            isFullscreen={isFullscreen}
          />
        </div>

        {/* Right Slide-In Panel */}
        {(libraryOpen || selectedNode) && (
          <div style={{ width: 380, flexShrink: 0, background: '#FFFFFF', boxShadow: '-1px 0 0 rgba(226,232,240,0.7), -8px 0 24px -12px rgba(15,23,42,0.1)', display: 'flex', flexDirection: 'column', animation: 'slideInRight 180ms ease-out' }}>
            {libraryOpen ? (
              <NodeLibrary
                initialTab={libraryTab}
                onAdd={(type) => {
                  const bi = branchInsertRef.current;
                  if (bi) insertIntoBranch(bi.condId, bi.branch, type);
                  else if (insertAfter) insertNode(insertAfter, type);
                  else insertNodeAt(flow.nodes.length, type);
                }}
                onClose={() => { setLibraryOpen(false); setInsertAfter(null); branchInsertRef.current = null; }}
              />
            ) : selectedNode ? (
              <NodeConfig node={selectedNode} onClose={() => setSelectedNodeId(null)} onDelete={() => deleteNode(selectedNode.id)} />
            ) : null}
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: 28, left: '50%', transform: 'translateX(-50%)',
          background: '#0F172A', color: '#FFFFFF', fontSize: 12.5, fontWeight: 500,
          padding: '10px 16px', borderRadius: 10, zIndex: 100,
          boxShadow: '0 8px 24px rgba(15,23,42,0.25)',
          display: 'inline-flex', alignItems: 'center', gap: 8,
          animation: 'slideInRight 180ms ease-out',
        }}>
          <Check size={13} color="#A78BFA" strokeWidth={2.5} />
          {toast}
        </div>
      )}

      {/* Test-Run Modal */}
      {testRun && (
        <>
          <div onClick={() => setTestRun(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.4)', zIndex: 50 }} />
          <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 'min(92vw, 480px)', background: '#FFFFFF', borderRadius: 12, boxShadow: '0 20px 50px rgba(15,23,42,0.25)', zIndex: 51, padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>Test-Lauf starten</span>
              <button onClick={() => setTestRun(null)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B', padding: 4 }}>
                <X size={16} strokeWidth={1.75} />
              </button>
            </div>
            <p style={{ fontSize: 13, color: '#475569', margin: '0 0 16px', lineHeight: 1.55 }}>
              Wähle ein Test-Paket — der Flow läuft simuliert durch und zeigt dir, was bei jedem Schritt passieren würde.
            </p>
            <Field label="Beispiel-Paket">
              <select style={selectStyle}>
                <option>#1426 — Petra Schneider · Defekt</option>
                <option>#1433 — Manfred Traber · Adresse</option>
                <option>#1435 — Javier Rubio · Pickup</option>
              </select>
            </Field>
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button type="button" onClick={() => setTestRun(null)}
                style={{ height: 34, padding: '0 14px', borderRadius: 6, border: '1px solid #E2E8F0', background: '#FFFFFF', color: '#475569', fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }}>
                Abbrechen
              </button>
              <button type="button" onClick={() => setTestRun(null)}
                style={{ height: 34, padding: '0 14px', borderRadius: 6, border: 'none', background: '#0F172A', color: '#FFFFFF', fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit', flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
                <Play size={12} strokeWidth={2} /> Test-Lauf starten
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
