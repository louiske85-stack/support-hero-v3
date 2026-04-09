import React from 'react';
import { X } from 'lucide-react';

export default function TagBadge({ tag, onRemove, size = 'sm' }) {
  const sizeClasses = {
    sm: { padding: '2px 8px', fontSize: '11px', dot: '5px', icon: 10 },
    md: { padding: '4px 10px', fontSize: '12px', dot: '6px', icon: 12 },
  };
  
  const s = sizeClasses[size];
  
  return (
    <span 
      style={{ 
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: s.padding,
        borderRadius: '9999px',
        fontSize: s.fontSize,
        fontWeight: 500,
        backgroundColor: `${tag.farbe}15`, 
        color: tag.farbe,
        border: `1px solid ${tag.farbe}30`,
      }}
    >
      <span 
        style={{ 
          width: s.dot, 
          height: s.dot, 
          borderRadius: '50%', 
          backgroundColor: tag.farbe,
          flexShrink: 0,
        }}
      />
      {tag.name}
      {onRemove && (
        <button 
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2px',
            marginRight: '-4px',
            background: 'transparent',
            border: 'none',
            borderRadius: '50%',
            cursor: 'pointer',
            color: 'inherit',
            opacity: 0.7,
          }}
        >
          <X size={s.icon} />
        </button>
      )}
    </span>
  );
}