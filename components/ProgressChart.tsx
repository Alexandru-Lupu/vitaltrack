'use client';

import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { format, parseISO } from 'date-fns';

interface CalorieDataPoint {
  date: string;
  calories: number;
  protein: number;
}

interface WorkoutDataPoint {
  date: string;
  count: number;
}

interface ProgressChartProps {
  type: 'calories' | 'workouts' | 'macros';
  data: CalorieDataPoint[] | WorkoutDataPoint[];
  height?: number;
}

function formatXLabel(dateStr: string) {
  try { return format(parseISO(dateStr), 'MMM d'); } catch { return dateStr; }
}

export default function ProgressChart({ type, data, height = 280 }: ProgressChartProps) {
  if (!data.length) {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg bg-zinc-50 text-sm text-zinc-400">
        No data yet — start logging to see your progress!
      </div>
    );
  }

  const tickStyle = { fontSize: 11, fill: '#71717a' };

  if (type === 'calories') {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data as CalorieDataPoint[]} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
          <XAxis dataKey="date" tickFormatter={formatXLabel} tick={tickStyle} />
          <YAxis tick={tickStyle} />
          <Tooltip
            labelFormatter={(v) => formatXLabel(v as string)}
            formatter={(val) => [`${val} kcal`, 'Calories']}
            contentStyle={{ fontSize: 12, borderRadius: 8 }}
          />
          <Line type="monotone" dataKey="calories" stroke="#10b981" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  if (type === 'macros') {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data as CalorieDataPoint[]} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
          <XAxis dataKey="date" tickFormatter={formatXLabel} tick={tickStyle} />
          <YAxis tick={tickStyle} />
          <Tooltip labelFormatter={(v) => formatXLabel(v as string)} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
          <Line type="monotone" dataKey="protein" stroke="#3b82f6" strokeWidth={2} dot={false} name="Protein (g)" />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  // workouts bar chart
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data as WorkoutDataPoint[]} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
        <XAxis dataKey="date" tickFormatter={formatXLabel} tick={tickStyle} />
        <YAxis allowDecimals={false} tick={tickStyle} />
        <Tooltip
          labelFormatter={(v) => formatXLabel(v as string)}
          formatter={(val) => [val, 'Workouts']}
          contentStyle={{ fontSize: 12, borderRadius: 8 }}
        />
        <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} name="Workouts" />
      </BarChart>
    </ResponsiveContainer>
  );
}
