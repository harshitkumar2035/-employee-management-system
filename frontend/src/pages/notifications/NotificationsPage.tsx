import React, { useEffect, useState } from 'react';
import { Bell, Info } from 'lucide-react';
import { logService } from '@/services/logService';
import { Notification } from '@/types';
import { Card } from '@/components/common/Card';
import { Skeleton } from '@/components/common/Skeleton';

export const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    logService.getNotifications().then(setNotifications).finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Notifications Center</h1>
        <p className="text-sm text-slate-400">System alerts, leave updates, and automated notifications</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <Card className="text-center py-12 text-slate-500">
          <Bell className="w-10 h-10 mx-auto mb-2 opacity-50" />
          <p>No unread notifications at this time.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif, idx) => (
            <Card key={idx} className="p-4 flex items-start space-x-4 border-slate-800/80">
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 mt-1">
                <Info className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-semibold text-slate-200">{notif.title}</h4>
                <p className="text-xs text-slate-400 mt-1">{notif.message}</p>
                <span className="text-[10px] text-slate-500 font-mono mt-2 block">
                  {new Date(notif.created_at).toLocaleString()}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
