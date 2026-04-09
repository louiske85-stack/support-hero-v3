import React from "react";
import { Folder, RotateCcw, Truck, CreditCard, Package, AlertTriangle } from "lucide-react";
import { Droppable } from "@hello-pangea/dnd";

const defaultCategories = [
  { id: 'allgemein', icon: Folder, label: 'Allgemein', count: 0 },
  { id: 'retouren', icon: RotateCcw, label: 'Retouren & Erstattungen', count: 0 },
  { id: 'versand', icon: Truck, label: 'Versand & Lieferung', count: 0 },
  { id: 'zahlungen', icon: CreditCard, label: 'Zahlungen & Bestellungen', count: 0 },
  { id: 'produkte', icon: Package, label: 'Produkte & Nutzung', count: 0 },
  { id: 'eskalation', icon: AlertTriangle, label: 'Eskalation & Spezialfälle', count: 0 },
];

const DroppableCategoryItem = ({ category, active, onClick, isDragOver, count }) => {
  const Icon = category.icon;
  
  return (
    <Droppable droppableId={`sidebar-${category.id}`} type="DOCUMENT">
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.droppableProps}
        >
          <button 
            onClick={onClick}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all ${
              snapshot.isDraggingOver || isDragOver
                ? 'bg-violet-100 text-violet-700 font-medium ring-2 ring-violet-400 ring-dashed scale-[1.02]'
                : active 
                  ? 'bg-violet-50 text-violet-700 font-medium' 
                  : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <Icon className={`w-4 h-4 flex-shrink-0 ${active || snapshot.isDraggingOver || isDragOver ? 'text-violet-600' : 'text-slate-400'}`} />
              <span className="truncate">{category.label}</span>
            </div>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${
              active || snapshot.isDraggingOver || isDragOver
                ? 'bg-violet-200 text-violet-700' 
                : 'bg-slate-100 text-slate-500'
            }`}>
              {count}
            </span>
          </button>
          <div style={{ display: 'none' }}>{provided.placeholder}</div>
        </div>
      )}
    </Droppable>
  );
};

export default function DatabaseCategorySidebar({ 
  categories = defaultCategories, 
  activeCategory = 'allgemein', 
  onSelectCategory,
  countsByCategory = {},
  dragOverCategory = null
}) {
  const categoriesWithCounts = categories.map(cat => ({
    ...cat,
    count: countsByCategory[cat.id] ?? cat.count
  }));

  return (
    <div className="w-64 flex-shrink-0 bg-white border-r border-slate-200 h-full overflow-y-auto">
      <div className="p-4">
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
          Kategorien
        </h3>
        
        <div className="space-y-1">
          {categoriesWithCounts.map((cat) => (
            <DroppableCategoryItem 
              key={cat.id}
              category={cat}
              count={cat.count}
              active={activeCategory === cat.id}
              onClick={() => onSelectCategory?.(cat.id)}
              isDragOver={dragOverCategory === cat.id}
            />
          ))}
        </div>
        
        {/* Drag & Drop Hint */}
        <div className="mt-6 p-3 bg-slate-50 rounded-lg border-2 border-dashed border-slate-200">
          <p className="text-xs text-slate-500 text-center">
            💡 Ziehe Dokumente auf eine Kategorie, um sie zu verschieben
          </p>
        </div>
      </div>
    </div>
  );
}

export { defaultCategories };