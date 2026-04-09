import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Inbox,
  FileEdit,
  Send,
  FileQuestion,
  TrendingUp,
  Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function IntegrationDashboard({ stats }) {
  const cards = [
    {
      title: 'Empfangen (24h)',
      value: stats?.ingestedLast24h || 0,
      icon: Inbox,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Drafts erstellt',
      value: stats?.draftsCreated || 0,
      icon: FileEdit,
      color: 'text-amber-600',
      bgColor: 'bg-amber-100'
    },
    {
      title: 'Auto-gesendet',
      value: stats?.autoSent || 0,
      icon: Send,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Braucht SOP',
      value: stats?.needsSOP || 0,
      icon: FileQuestion,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, idx) => (
        <Card key={idx}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{card.title}</p>
                <p className={cn("text-2xl font-bold mt-1", card.color)}>
                  {card.value}
                </p>
              </div>
              <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", card.bgColor)}>
                <card.icon className={cn("w-5 h-5", card.color)} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}