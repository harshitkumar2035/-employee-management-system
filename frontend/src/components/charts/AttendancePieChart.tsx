import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { Card } from '@/components/common/Card';

interface AttendancePieChartProps {
  data: { status: string; count: number }[];
}

const COLORS = ['#22C55E', '#EF4444', '#F59E0B', '#3B82F6'];

export const AttendancePieChart: React.FC<AttendancePieChartProps> = ({ data }) => {
  return (
    <Card className="h-80">
      <h3 className="text-base font-semibold text-slate-200 mb-2">Today's Attendance Breakdown</h3>
      <ResponsiveContainer width="100%" height="85%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={80}
            paddingAngle={5}
            dataKey="count"
            nameKey="status"
          >
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '0.75rem' }}
            itemStyle={{ color: '#F8FAFC' }}
          />
          <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
        </PieChart>
      </ResponsiveContainer>
    </Card>
  );
};
