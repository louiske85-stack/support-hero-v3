import React from "react";
import { useToast } from "@/components/ui/use-toast";
import { CheckCircle, AlertCircle, Info, X } from "lucide-react";

function getIcon(variant) {
  if (variant === 'destructive') return <AlertCircle size={16} color="#EF4444" style={{ flexShrink: 0 }} />;
  if (variant === 'info') return <Info size={16} color="#3B82F6" style={{ flexShrink: 0 }} />;
  return <CheckCircle size={16} color="#16A34A" style={{ flexShrink: 0 }} />;
}

function ToastItem({ t, onDismiss }) {
  const [hovered, setHovered] = React.useState(false);
  const isError = t.variant === 'destructive';

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => { if (!isError) onDismiss(); }}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
        padding: '12px 16px',
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: 12,
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
        width: 340,
        maxWidth: 'calc(100vw - 48px)',
        cursor: isError ? 'default' : 'pointer',
        opacity: t.open ? 1 : 0,
        transform: t.open ? 'translateX(0)' : 'translateX(20px)',
        transition: 'opacity 200ms ease, transform 200ms ease',
        position: 'relative',
        pointerEvents: 'auto',
      }}
    >
      {getIcon(t.variant)}
      <div style={{ flex: 1, minWidth: 0 }}>
        {t.title && <div style={{ fontSize: 14, fontWeight: 500, color: '#1E293B', lineHeight: 1.4 }}>{t.title}</div>}
        {t.description && <div style={{ fontSize: 13, color: '#64748B', marginTop: 2, lineHeight: 1.4 }}>{t.description}</div>}
        {t.action && <div style={{ marginTop: 6 }}>{t.action}</div>}
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); onDismiss(); }}
        style={{
          background: 'none',
          border: 'none',
          padding: 2,
          cursor: 'pointer',
          display: 'flex',
          flexShrink: 0,
          color: hovered ? '#64748B' : '#CBD5E1',
          transition: 'color 100ms',
        }}
      >
        <X size={14} />
      </button>
    </div>
  );
}

export function Toaster() {
  const { toasts, dismiss } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column-reverse',
        gap: 8,
        pointerEvents: 'none',
      }}
    >
      {toasts.map((t) => (
        <ToastItem key={t.id} t={t} onDismiss={() => dismiss(t.id)} />
      ))}
    </div>
  );
}