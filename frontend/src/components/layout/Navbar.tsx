import React from 'react';
import { Search, Sun, Moon, Bell, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { Badge } from '@/components/common/Badge';

export const Navbar: React.FC = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="h-16 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800/80 sticky top-0 z-30 px-6 flex items-center justify-between">
      {/* Global Search Bar */}
      <div className="relative w-72">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search employees, departments..."
          className="w-full pl-10 pr-4 py-1.5 text-sm bg-slate-950/50 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
        />
      </div>

      {/* Action Controls & Profile Details */}
      <div className="flex items-center space-x-4">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 text-slate-400 hover:text-slate-200 rounded-xl hover:bg-slate-800/60 transition"
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications Icon */}
        <button className="p-2 text-slate-400 hover:text-slate-200 rounded-xl hover:bg-slate-800/60 transition relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-500 ring-4 ring-slate-900" />
        </button>

        <div className="h-6 w-px bg-slate-800" />

        {/* Authenticated User Menu */}
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-cyan-500 p-0.5 shadow-md">
            <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center overflow-hidden">
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <UserIcon className="w-5 h-5 text-blue-400" />
              )}
            </div>
          </div>

          <div className="hidden sm:block text-left">
            <div className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              {user?.first_name} {user?.last_name}
              <Badge variant={user?.role === 'ADMIN' ? 'purple' : user?.role === 'HR' ? 'info' : 'neutral'}>
                {user?.role}
              </Badge>
            </div>
            <div className="text-xs text-slate-400">{user?.email}</div>
          </div>
        </div>
      </div>
    </header>
  );
};
