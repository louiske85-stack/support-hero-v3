import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Bell, AlertCircle, Clock, CheckCircle2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

function NotificationContent({ notifications, unreadCount, handleMarkAsRead, handleMarkAllAsRead, getIcon }) {
  return (
    <div className="bg-white rounded-lg shadow-lg">
      <div className="p-4 border-b border-slate-200 flex items-center justify-between">
        <h3 className="font-semibold text-slate-900">Benachrichtigungen</h3>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" onClick={handleMarkAllAsRead} className="text-xs text-slate-600 hover:text-slate-900">
            Alle als gelesen
          </Button>
        )}
      </div>
      {notifications.length === 0 ? (
        <div className="p-8 text-center">
          <CheckCircle2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm text-slate-500">Keine neuen Benachrichtigungen</p>
        </div>
      ) : (
        <ScrollArea className="h-96">
          <div className="space-y-1 p-2">
            {notifications.map((notification) => (
              <div key={notification.id} className="p-3 hover:bg-slate-50 rounded-lg border border-slate-100 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">{getIcon(notification.type)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900">{notification.title}</p>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{notification.message}</p>
                    {notification.priority === 'high' && (
                      <Badge variant="destructive" className="mt-2 text-xs">Dringend</Badge>
                    )}
                  </div>
                  <Button variant="ghost" size="icon" className="h-6 w-6 flex-shrink-0" onClick={() => handleMarkAsRead(notification.id)}>
                    <X className="w-4 h-4 text-slate-400" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}

export default function NotificationDropdown({ user, sidebarMode = false, sidebarExpanded = false }) {
  const [open, setOpen] = useState(false);
  const [workspace, setWorkspace] = useState(null);

  useEffect(() => {
    if (!user?.email) return;
    const fetchWorkspace = async () => {
      try {
        const globalSettings = await base44.entities.GlobalSettings.filter({ created_by: user.email });
        if (globalSettings.length > 0) setWorkspace(globalSettings[0]);
      } catch (e) {}
    };
    fetchWorkspace();
  }, [user?.email]);

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications', workspace?.workspace_id],
    queryFn: async () => {
      if (!workspace?.workspace_id) return [];
      return base44.entities.Notification.filter({ workspace_id: workspace.workspace_id, is_read: false });
    },
    enabled: !!workspace?.workspace_id,
    refetchInterval: 30000,
  });

  const unreadCount = notifications.length;

  const handleMarkAsRead = async (id) => {
    await base44.entities.Notification.update(id, { is_read: true });
  };

  const handleMarkAllAsRead = async () => {
    for (const n of notifications) await base44.entities.Notification.update(n.id, { is_read: true });
  };

  const getIcon = (type) => {
    switch (type) {
      case 'email_needs_sop':
      case 'email_needs_human':
        return <AlertCircle className="w-4 h-4 text-amber-500" />;
      case 'integration_error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'system_warning':
        return <Clock className="w-4 h-4 text-blue-500" />;
      default:
        return <Bell className="w-4 h-4" />;
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {sidebarMode ? (
          <button
            title={!sidebarExpanded ? 'Benachrichtigungen' : undefined}
            style={{
              display: 'flex', alignItems: 'center', height: 42, width: '100%',
              padding: '0 12px', justifyContent: sidebarExpanded ? 'flex-start' : 'center',
              gap: 12, border: 'none', borderRadius: 8,
              background: 'transparent', cursor: 'pointer', outline: 'none',
              fontFamily: 'system-ui, sans-serif', fontSize: 15, color: '#1A1A1A',
              whiteSpace: 'nowrap', overflow: 'hidden', flexShrink: 0,
              transition: 'background 0.08s ease',
            }}
          >
            <Bell style={{ width: 20, height: 20, color: '#B0B0AE', flexShrink: 0, strokeWidth: 1.5 }} />
            {sidebarExpanded && <span>Benachrichtigungen</span>}
          </button>
        ) : (
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="w-5 h-5 text-slate-600" />
            {unreadCount > 0 && (
              <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-red-500 text-xs">
                {unreadCount > 9 ? '9+' : unreadCount}
              </Badge>
            )}
          </Button>
        )}
      </PopoverTrigger>
      <PopoverContent className="w-96 p-0" side={sidebarMode ? 'right' : 'bottom'} align="end">
        <NotificationContent
          notifications={notifications}
          unreadCount={unreadCount}
          handleMarkAsRead={handleMarkAsRead}
          handleMarkAllAsRead={handleMarkAllAsRead}
          getIcon={getIcon}
        />
      </PopoverContent>
    </Popover>
  );
}