import React, { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SearchInput({
  placeholder = 'Search...',
  value,
  onChange,
  onClear,
  isLoading = false,
  className = '',
  debounceMs = 300,
  clearable = true
}) {
  const [localValue, setLocalValue] = useState(value || '');
  const [timer, setTimer] = useState(null);

  useEffect(() => {
    setLocalValue(value || '');
  }, [value]);

  const handleChange = (e) => {
    const newValue = e.target.value;
    setLocalValue(newValue);

    if (timer) clearTimeout(timer);
    const newTimer = setTimeout(() => {
      onChange(newValue);
    }, debounceMs);
    setTimer(newTimer);
  };

  const handleClear = () => {
    setLocalValue('');
    onChange('');
    if (onClear) onClear();
  };

  return (
    <div className={cn('relative w-full', className)}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
      <input
        type="text"
        placeholder={placeholder}
        value={localValue}
        onChange={handleChange}
        className={cn(
          'w-full pl-9 pr-9 py-2 border border-slate-200 rounded-lg',
          'text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
          'transition-colors',
          isLoading && 'bg-slate-50'
        )}
        disabled={isLoading}
      />
      {(localValue || isLoading) && (
        <button
          onClick={handleClear}
          disabled={isLoading}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 disabled:opacity-50"
          aria-label="Clear search"
        >
          {isLoading ? (
            <div className="animate-spin">
              <Search className="w-4 h-4" />
            </div>
          ) : (
            <X className="w-4 h-4" />
          )}
        </button>
      )}
    </div>
  );
}