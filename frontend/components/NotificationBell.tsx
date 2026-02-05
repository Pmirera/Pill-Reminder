'use client';

import { useEffect, useState } from 'react';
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
        return 'bg-blue-100 border-blue-500 text-blue-900';
      case 'insight':
        return 'bg-green-100 border-green-500 text-green-900';
      case 'warning':
        return 'bg-yellow-100 border-yellow-500 text-yellow-900';
      default:
        return 'bg-gray-100 border-gray-500 text-gray-900';
    }
  };

  return (
    <div className="relative">
      <Button
        variant="outline"
        size="icon"
        onClick={() => setOpen(!open)}
        className="relative border-primary/20 hover:bg-primary/10"
      >
        <Bell className="w-5 h-5 text-primary" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 w-5 h-5 bg-destructive text-white text-xs rounded-full flex items-center justify-center font-bold">
            {unreadCount}
          </span>
        )}
      </Button>

      {open && (
        <Card className="absolute right-0 top-12 w-80 shadow-xl border-2 border-primary/20 z-50">
          <CardContent className="p-0">
            <div className="p-4 border-b border-primary/20">
              <h3 className="font-bold text-foreground">Notifications</h3>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {notifications.length > 0 ? (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-3 border-b border-muted cursor-pointer hover:bg-muted/50 transition-colors ${!notification.read ? 'bg-primary/5' : ''}`}
                    onClick={() => markAsRead(notification.id)}
                  >
                    <div className={`p-2 rounded border-l-4 ${getTypeColor(notification.type)}`}>
                      <p className="text-sm font-semibold">{notification.message}</p>
                      <p className="text-xs mt-1 opacity-75">
                        {new Date(notification.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-muted-foreground">
                  <p>No notifications</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
