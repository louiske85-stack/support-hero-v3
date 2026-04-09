import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Package, Truck, HelpCircle, Mail } from 'lucide-react';
import { cn } from '@/lib/utils';

const templateIcons = {
  refund: Package,
  replacement: Truck,
  shipping: Truck,
  product_inquiry: HelpCircle,
  general: Mail,
};

export default function SOPTemplateSelector({ onSelect }) {
  const { data: templates = [], isLoading } = useQuery({
    queryKey: ['sopTemplates'],
    queryFn: () => base44.entities.SOPTemplate.filter({ is_system_template: true }),
  });

  if (isLoading) {
    return (
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map(i => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="h-6 bg-slate-200 rounded mb-2" />
              <div className="h-4 bg-slate-100 rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
      {templates.map((template) => {
        const Icon = templateIcons[template.category] || FileText;
        
        return (
          <Card
            key={template.id}
            className="cursor-pointer hover:shadow-md transition-shadow hover:border-violet-300"
            onClick={() => onSelect(template)}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-violet-500/10 to-indigo-500/10 rounded-lg flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-violet-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm text-slate-900 mb-1 truncate">
                    {template.name}
                  </h4>
                  <p className="text-xs text-slate-600 line-clamp-2 mb-2">
                    {template.description}
                  </p>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {template.category}
                    </Badge>
                    {template.usage_count > 0 && (
                      <span className="text-xs text-slate-500">
                        {template.usage_count}x verwendet
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}