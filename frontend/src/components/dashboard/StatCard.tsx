import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { Card } from '@/components/common/Card';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  icon: LucideIcon;
  color?: 'blue' | 'emerald' | 'purple' | 'amber' | 'rose';
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  isPositive = true,
  icon: Icon,
  color = 'blue',
}) => {
  const colorStyles = {
    blue: 'from-blue-600/20 to-blue-400/10 text-blue-400 border-blue-500/30',
    emerald: 'from-emerald-600/20 to-emerald-400/10 text-emerald-400 border-emerald-500/30',
    purple: 'from-purple-600/20 to-purple-400/10 text-purple-400 border-purple-500/30',
    amber: 'from-amber-600/20 to-amber-400/10 text-amber-400 border-amber-500/30',
    rose: 'from-rose-600/20 to-rose-400/10 text-rose-400 border-rose-500/30',
  };

  return (
    <Card interactive className="relative overflow-hidden">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">{title}</p>
          <h3 className="text-3xl font-extrabold text-slate-100">{value}</h3>

          {change && (
            <div className="flex items-center space-x-1 mt-2 text-xs font-medium">
              {isPositive ? (
                <span className="flex items-center text-emerald-400">
                  <TrendingUp className="w-3.5 h-3.5 mr-0.5" />
                  {change}
                </span>
              ) : (
                <span className="flex items-center text-rose-400">
                  <TrendingDown className="w-3.5 h-3.5 mr-0.5" />
                  {change}
                </span>
              )}
              <span className="text-slate-500">vs last month</span>
            </div>
          )}
        </div>

        <div className={`p-3.5 rounded-2xl bg-gradient-to-br ${colorStyles[color]} border shadow-inner`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </Card>
  );
};
