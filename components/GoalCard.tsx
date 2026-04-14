'use client';

import type { Goal } from '@/types';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Trash2, Target } from 'lucide-react';
import { cn } from '@/lib/utils';

interface GoalCardProps {
  goal: Goal;
  onDelete: (id: string) => void;
  onUpdateCurrent: (id: string, current: number) => void;
}

const typeColors: Record<Goal['type'], string> = {
  workouts: 'bg-emerald-100 text-emerald-700',
  calories: 'bg-orange-100 text-orange-700',
  protein: 'bg-blue-100 text-blue-700',
  water: 'bg-cyan-100 text-cyan-700',
  weight: 'bg-purple-100 text-purple-700',
};

export default function GoalCard({ goal, onDelete, onUpdateCurrent }: GoalCardProps) {
  const pct = Math.min(100, Math.round((goal.current / goal.target) * 100));
  const done = goal.current >= goal.target;

  return (
    <div className={cn('rounded-xl border bg-white p-5 shadow-sm', done ? 'border-emerald-300' : 'border-zinc-200')}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={cn('flex h-9 w-9 items-center justify-center rounded-lg', typeColors[goal.type])}>
            <Target className="h-4 w-4" />
          </div>
          <div>
            <p className="font-semibold text-zinc-900 text-sm">{goal.label}</p>
            <Badge variant="secondary" className="text-xs capitalize mt-0.5">{goal.period}</Badge>
          </div>
        </div>
        <button
          onClick={() => onDelete(goal.id)}
          className="rounded-md p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-zinc-500">Progress</span>
          <span className={cn('font-semibold', done ? 'text-emerald-600' : 'text-zinc-900')}>
            {goal.current} / {goal.target} {goal.unit}
            {done && ' ✓'}
          </span>
        </div>
        <Progress value={pct} className={done ? '[&>div]:bg-emerald-500' : ''} />
        <p className="text-xs text-zinc-400 text-right">{pct}% complete</p>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <input
          type="number"
          min="0"
          max={goal.target * 2}
          value={goal.current}
          onChange={(e) => onUpdateCurrent(goal.id, Number(e.target.value))}
          className="w-20 rounded-md border border-zinc-200 px-2 py-1 text-sm text-center focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <span className="text-xs text-zinc-400">current {goal.unit}</span>
      </div>
    </div>
  );
}
