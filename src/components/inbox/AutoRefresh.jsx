import React, { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RefreshCw, Pause, Play } from 'lucide-react';
import { toast } from 'sonner';

export default function AutoRefresh({ onRefresh, interval = 60000 }) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const timer = setInterval(() => {
      if (onRefresh) onRefresh();
      queryClient.invalidateQueries({ queryKey: ['emails'] });
    }, interval);

    return () => clearInterval(timer);
  }, [interval, onRefresh, queryClient]);

  return null;
}