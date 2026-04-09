import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MoreVertical, Maximize2, X } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

export default function DashboardWidget({ 
  title, 
  children, 
  size = 'medium',
  onRemove,
  onResize,
  className 
}) {
  return (
    <Card className={cn(
      'h-full flex flex-col',
      size === 'small' && 'col-span-1',
      size === 'medium' && 'col-span-1 lg:col-span-2',
      size === 'large' && 'col-span-1 lg:col-span-3',
      size === 'full' && 'col-span-1 lg:col-span-4',
      className
    )}>
      <CardHeader className="flex-shrink-0 pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold">{title}</CardTitle>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {onResize && (
                <>
                  <DropdownMenuItem onClick={() => onResize('small')}>
                    Klein
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onResize('medium')}>
                    Mittel
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onResize('large')}>
                    Groß
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onResize('full')}>
                    Vollbreite
                  </DropdownMenuItem>
                </>
              )}
              {onRemove && (
                <DropdownMenuItem onClick={onRemove} className="text-red-600">
                  <X className="w-4 h-4 mr-2" />
                  Entfernen
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto">
        {children}
      </CardContent>
    </Card>
  );
}