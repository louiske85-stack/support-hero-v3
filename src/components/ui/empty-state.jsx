import React from 'react';
import { Search, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function EmptyState({
  icon: Icon = Search,
  title = 'No results found',
  description = 'Try adjusting your search or filters',
  isSearch = false,
  className = ''
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-12', className)}>
      <div className="bg-slate-100 p-4 rounded-lg mb-4">
        <Icon className="w-8 h-8 text-slate-400" />
      </div>
      <h3 className="text-lg font-medium text-slate-900 mb-1">{title}</h3>
      <p className="text-slate-500 text-sm max-w-xs text-center">{description}</p>
    </div>
  );
}