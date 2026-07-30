import React from 'react';
import { Sliders, Moon, Sun, Database, ShieldCheck } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';

export const SettingsPage: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">System Settings</h1>
        <p className="text-sm text-slate-400">Configure theme appearance, security preferences, and database configurations</p>
      </div>

      <Card className="glass-card space-y-6">
        {/* Theme Settings */}
        <div className="flex items-center justify-between pb-6 border-b border-slate-800">
          <div>
            <h3 className="text-base font-semibold text-slate-200 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-blue-400" />
              Interface Theme
            </h3>
            <p className="text-xs text-slate-400 mt-1">Switch between Dark `#0F172A` theme and Light UI mode</p>
          </div>
          <Button variant="outline" icon={theme === 'dark' ? Sun : Moon} onClick={toggleTheme}>
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </Button>
        </div>

        {/* Database Telemetry */}
        <div className="space-y-3 pb-6 border-b border-slate-800">
          <h3 className="text-base font-semibold text-slate-200 flex items-center gap-2">
            <Database className="w-5 h-5 text-cyan-400" />
            Database Engine Telemetry
          </h3>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
              <span className="text-slate-400 block">Primary Database</span>
              <span className="text-slate-200 font-bold">MySQL (SQLAlchemy ORM)</span>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
              <span className="text-slate-400 block">Secondary Database</span>
              <span className="text-slate-200 font-bold">MongoDB Atlas (Async Motor)</span>
            </div>
          </div>
        </div>

        {/* Security Controls */}
        <div>
          <h3 className="text-base font-semibold text-slate-200 flex items-center gap-2 mb-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            Security & Session Lifetime
          </h3>
          <p className="text-xs text-slate-400">JWT Token Expiration: Access Token (24h) | Refresh Token (7d)</p>
        </div>
      </Card>
    </div>
  );
};
