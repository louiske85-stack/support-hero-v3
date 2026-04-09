import React from "react";
import { Folder, RotateCcw, Truck, CreditCard, Package, AlertTriangle, Lightbulb } from "lucide-react";
import { Droppable } from "@hello-pangea/dnd";

export const dbCategories = [
  { id: 'allgemein', icon: Folder, label: 'Allgemein' },
  { id: 'retouren', icon: RotateCcw, label: 'Retouren & Erst.' },
  { id: 'versand', icon: Truck, label: 'Versand & Lief.' },
  { id: 'zahlungen', icon: CreditCard, label: 'Zahlungen & Best.' },
  { id: 'produkte', icon: Package, label: 'Produkte & Nutz.' },
  { id: 'eskalation', icon: AlertTriangle, label: 'Eskalation' },
];

function CategoryItem({ category, active, count, onClick, isDragOver }) {
  const Icon = category.icon;
  const isHighlight = active || isDragOver;

  return (
    <Droppable droppableId={`sidebar-${category.id}`} type="DOCUMENT">
      {(provided, snapshot) => {
        const highlight = isHighlight || snapshot.isDraggingOver;
        return (
          <div ref={provided.innerRef} {...provided.droppableProps}>
            <button
              onClick={onClick}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                width: '100%', padding: '10px 16px',
                borderLeft: highlight ? '2px solid #635BFF' : '2px solid transparent',
                background: highlight ? '#F6F8FA' : 'transparent',
                border: 'none', borderLeftWidth: 2, borderLeftStyle: 'solid',
                borderLeftColor: highlight ? '#635BFF' : 'transparent',
                cursor: 'pointer', transition: 'all 0.1s',
              }}
              onMouseEnter={e => { if (!highlight) e.currentTarget.style.background = '#F6F8FA'; }}
              onMouseLeave={e => { if (!highlight) e.currentTarget.style.background = 'transparent'; }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <Icon size={16} color="#697386" strokeWidth={1.5} style={{ flexShrink: 0 }} />
                <span style={{
                  fontSize: 14, color: highlight ? '#0A2540' : '#425466',
                  fontWeight: highlight ? 500 : 400,
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                }}>{category.label}</span>
              </div>
              {highlight ? (
                <span style={{
                  fontSize: 11, fontWeight: 500, color: '#FFFFFF',
                  background: '#635BFF', padding: '2px 8px', borderRadius: 10, flexShrink: 0,
                }}>{count}</span>
              ) : (
                <span style={{
                  fontSize: 12, fontWeight: 500, color: '#8898AA', flexShrink: 0,
                }}>{count}</span>
              )}
            </button>
            <div style={{ display: 'none' }}>{provided.placeholder}</div>
          </div>
        );
      }}
    </Droppable>
  );
}

export default function DbCategorySidebar({ activeCategory, onSelectCategory, countsByCategory = {}, dragOverCategory }) {
  return (
    <div style={{
      width: 220, flexShrink: 0, background: '#FFFFFF',
      border: '1px solid #E3E3E0', borderRadius: 8,
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{ padding: 16 }}>
        <span style={{
          fontSize: 11, fontWeight: 600, color: '#8898AA',
          textTransform: 'uppercase', letterSpacing: '0.05em',
        }}>KATEGORIEN</span>
      </div>

      {/* Items */}
      <div style={{ flex: 1 }}>
        {dbCategories.map(cat => (
          <CategoryItem
            key={cat.id}
            category={cat}
            active={activeCategory === cat.id}
            count={countsByCategory[cat.id] ?? 0}
            onClick={() => onSelectCategory?.(cat.id)}
            isDragOver={dragOverCategory === cat.id}
          />
        ))}
      </div>

      {/* Footer */}
      <div style={{
        padding: '12px 16px', borderTop: '1px solid #EDEDEB',
        display: 'flex', alignItems: 'center', gap: 6,
      }}>
        <Lightbulb size={14} color="#E5993E" />
        <span style={{ fontSize: 11, color: '#8898AA', fontStyle: 'italic' }}>
          Drag & Drop zum Verschieben
        </span>
      </div>
    </div>
  );
}