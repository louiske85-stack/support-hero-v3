import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

/**
 * Refresh-Button für Analytics-Header. Optisch angleicht an ResolvieDatePicker
 * (36 px Höhe, weiße Fläche mit weicher Border) — so dass beide auf einer
 * exakten Linie nebeneinander sitzen.
 *
 * Props:
 *   onRefresh?: () => (Promise<void> | void)  — optionaler Refetch-Callback
 *   label?:     string                         — default "Aktualisieren"
 *   toastLabel?: string                        — default "Daten aktualisiert"
 */
export default function AnalyticsRefreshButton({
  onRefresh,
  label = 'Aktualisieren',
  toastLabel = 'Daten aktualisiert',
}) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleClick = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      if (onRefresh) await onRefresh();
      else await new Promise((r) => setTimeout(r, 450));
      toast.success(toastLabel);
    } catch {
      toast.error('Aktualisierung fehlgeschlagen');
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isRefreshing}
      title={label}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 7,
        height: 36,
        padding: '0 12px',
        background: '#FFFFFF',
        border: '1px solid #E5E7EB',
        borderRadius: 8,
        fontSize: 13, fontWeight: 500,
        color: isRefreshing ? '#94A3B8' : '#374151',
        cursor: isRefreshing ? 'default' : 'pointer',
        transition: 'background 120ms, color 120ms, border-color 120ms',
        flexShrink: 0,
        fontFamily: 'inherit',
      }}
      onMouseEnter={(e) => { if (!isRefreshing) e.currentTarget.style.background = '#F9FAFB'; }}
      onMouseLeave={(e) => { if (!isRefreshing) e.currentTarget.style.background = '#FFFFFF'; }}
    >
      <RefreshCw
        size={14}
        strokeWidth={1.8}
        color={isRefreshing ? '#94A3B8' : '#6B7280'}
        className={isRefreshing ? 'animate-spin' : ''}
      />
      {label}
    </button>
  );
}
