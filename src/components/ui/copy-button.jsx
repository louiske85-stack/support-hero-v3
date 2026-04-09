import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function CopyButton({ 
  value, 
  label,
  className = '',
  size = 'sm',
  variant = 'ghost',
  showLabel = false
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const sizeClasses = {
    xs: 'h-6 w-6',
    sm: 'h-8 w-8',
    md: 'h-9 w-9',
    lg: 'h-10 w-10'
  };

  const variantClasses = {
    ghost: 'hover:bg-slate-100 text-slate-600 hover:text-slate-900',
    outline: 'border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-900',
    subtle: 'text-slate-500 hover:text-slate-700'
  };

  return (
    <button
      onClick={handleCopy}
      className={cn(
        'inline-flex items-center justify-center rounded transition-all duration-200',
        sizeClasses[size],
        variantClasses[variant],
        'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
        copied && 'bg-green-50 text-green-600',
        className
      )}
      title={label || 'Copy to clipboard'}
      aria-label={label || 'Copy to clipboard'}
    >
      {copied ? (
        <Check className="w-full h-full p-1.5 animate-pulse" />
      ) : (
        <Copy className="w-full h-full p-1.5" />
      )}
      {showLabel && (
        <span className={cn(
          'ml-1 text-xs font-medium transition-all duration-200',
          copied ? 'text-green-600' : 'text-slate-600'
        )}>
          {copied ? 'Copied!' : 'Copy'}
        </span>
      )}
    </button>
  );
}