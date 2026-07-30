import React from 'react';
import { User as UserIcon, Mail, Shield, Calendar } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">User Profile</h1>
        <p className="text-sm text-slate-400">Authenticated user credentials and system role details</p>
      </div>

      <Card className="glass-card">
        <div className="flex items-center space-x-5 pb-6 border-b border-slate-800">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-blue-600 to-cyan-500 p-0.5 shadow-xl">
            <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center">
              <UserIcon className="w-10 h-10 text-blue-400" />
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-100">
              {user?.first_name} {user?.last_name}
            </h2>
            <p className="text-sm text-slate-400">{user?.email}</p>
            <div className="mt-2">
              <Badge variant={user?.role === 'ADMIN' ? 'purple' : 'info'}>{user?.role} Role</Badge>
            </div>
          </div>
        </div>

        <div className="pt-6 space-y-4 text-sm">
          <div className="flex items-center justify-between py-2 border-b border-slate-800/60">
            <span className="text-slate-400 flex items-center gap-2">
              <Mail className="w-4 h-4 text-blue-400" /> Email Address
            </span>
            <span className="font-semibold text-slate-200">{user?.email}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-slate-800/60">
            <span className="text-slate-400 flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-400" /> RBAC Role
            </span>
            <span className="font-semibold text-slate-200">{user?.role}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-slate-400 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-400" /> Account Created
            </span>
            <span className="font-semibold text-slate-200">
              {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
};
