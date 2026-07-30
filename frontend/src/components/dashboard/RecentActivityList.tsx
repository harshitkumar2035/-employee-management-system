import React from 'react';
import { Activity, ShieldCheck, UserCheck, Clock } from 'lucide-react';
import { Card } from '@/components/common/Card';
import { AuditLog } from '@/types';

interface RecentActivityListProps {
  activities: AuditLog[];
}

export const RecentActivityList: React.FC<RecentActivityListProps> = ({ activities }) => {
  return (
    <Card className="h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-slate-200 flex items-center gap-2">
          <Activity className="w-5 h-5 text-blue-400" />
          Recent MongoDB Audit Logs
        </h3>
        <span className="text-xs text-slate-500 font-mono">Live Sync</span>
      </div>

      <div className="space-y-3.5 max-h-80 overflow-y-auto pr-1">
        {activities.length === 0 ? (
          <div className="text-center text-xs text-slate-500 py-8">No recent activity logs recorded</div>
        ) : (
          activities.map((act, index) => (
            <div
              key={index}
              className="flex items-start justify-between p-3 rounded-xl bg-slate-900/40 border border-slate-800/60 text-xs"
            >
              <div className="flex items-start space-x-3">
                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 mt-0.5">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-slate-200">{act.action}</p>
                  <p className="text-slate-400 text-[11px] mt-0.5">
                    User: <span className="text-slate-300">{act.user_email}</span> ({act.resource})
                  </p>
                </div>
              </div>

              <div className="flex items-center text-[10px] text-slate-500 space-x-1 shrink-0">
                <Clock className="w-3 h-3" />
                <span>{new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};
