'use client';

import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface Notification {
  id: string;
  message: string;
  type: 'reminder' | 'insight' | 'warning';
  timestamp: string;
  read: boolean;
}

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Simulate notification generation
    const generateNotifications = () => {
      const mockNotifications: Notification[] = [
        {
          id: '1',
          message: 'Time to take your morning medication!',
          type: 'reminder',
          timestamp: new Date().toISOString(),
          read: false,
        },
        {
          id: '2',
          message: 'Your adherence rate has improved to 85%!',
          type: 'insight',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          read: false,
        },
        {
          id: '3',
          message: 'Potential medication interaction detected. Please review.',
          type: 'warning',
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          read: true,
        },
      ];

      setNotifications(mockNotifications);
      setUnreadCount(mockNotifications.filter((n) => !n.read).length);
    };

    generateNotifications();

    // Set up polling for new notifications
    const interval = setInterval(generateNotifications, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  const markAsRead = (id: string) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    setUnreadCount(Math.max(0, unreadCount - 1));
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'reminder':
        return 'bg-blue-50 border-blue-500/60 dark:bg-blue-500/10 dark:border-blue-400/40';
      case 'insight':
        return 'bg-green-50 border-green-500/60 dark:bg-green-500/10 dark:border-green-400/40';
      case 'warning':
        return 'bg-amber-50 border-amber-500/60 dark:bg-amber-500/10 dark:border-amber-400/40';
      default:
        return 'bg-slate-50 border-slate-500/60 dark:bg-slate-500/10 dark:border-slate-400/40';
    }
  };

  // Close on outside click / escape
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      const el = panelRef.current;
      if (!el) return;
      if (e.target instanceof Node && !el.contains(e.target)) {
        setOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={panelRef}>
      <Button
        variant="outline"
        size="icon"
        onClick={() => setOpen(!open)}
        className="relative border-slate-300/60 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 w-5 h-5 bg-destructive text-white text-xs rounded-full flex items-center justify-center font-bold">
            {unreadCount}
          </span>
        )}
      </Button>

      {open && (
        <Card className="absolute right-0 top-12 w-[22rem] max-w-[calc(100vw-1.5rem)] shadow-2xl border border-slate-200 bg-white z-50 dark:border-slate-700 dark:bg-slate-950">
          <CardContent className="p-0">
            <div className="p-4 border-b border-slate-200/70 dark:border-slate-700">
              <h3 className="font-semibold text-slate-900 dark:text-slate-50">Notifications</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Click an item to mark as read
              </p>
            </div>
            <div className="max-h-[22rem] overflow-y-auto overflow-x-hidden">
              {notifications.length > 0 ? (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-3 border-b border-slate-200/60 cursor-pointer transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900 ${!notification.read ? 'bg-slate-50 dark:bg-slate-900/60' : ''}`}
                    onClick={() => markAsRead(notification.id)}
                  >
                    <div className={`p-2.5 rounded-lg border border-l-4 ${getTypeColor(notification.type)}`}>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-50 break-words whitespace-pre-wrap">
                        {notification.message}
                      </p>
                      <p className="text-xs mt-1 text-slate-600 dark:text-slate-300">
                        {new Date(notification.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-slate-500 dark:text-slate-400">
                  <p className="text-sm">No notifications</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
