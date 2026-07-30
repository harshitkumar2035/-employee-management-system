import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Card } from '@/components/common/Card';

interface SalaryLineChartProps {
  data: { month: string; amount: number }[];
}

export const SalaryLineChart: React.FC<SalaryLineChartProps> = ({ data }) => {
  return (
    <Card className="h-80">
      <h3 className="text-base font-semibold text-slate-200 mb-4">Monthly Salary Expense Trend ($)</h3>
      <ResponsiveContainer width="100%" height="85%">
        <LineChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
          <XAxis dataKey="month" stroke="#94A3B8" fontSize={12} tickLine={false} />
          <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} />
          <Tooltip
            contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '0.75rem' }}
            itemStyle={{ color: '#F8FAFC' }}
          />
          <Line type="monotone" dataKey="amount" stroke="#06B6D4" strokeWidth={3} dot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
};
