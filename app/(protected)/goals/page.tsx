'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import AuthGuard from '@/components/AuthGuard';
import GoalCard from '@/components/GoalCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import { getGoals, createGoal, updateGoal, deleteGoal } from '@/lib/firestore';
import type { Goal } from '@/types';
import { Plus, Target, X } from 'lucide-react';

export default function GoalsPage() {
  return (
    <AuthGuard>
      <Goals />
    </AuthGuard>
  );
}

const goalTypes: { value: Goal['type']; label: string; unit: string; defaultTarget: number }[] = [
  { value: 'workouts', label: 'Weekly Workouts', unit: 'sessions', defaultTarget: 4 },
  { value: 'calories', label: 'Daily Calories', unit: 'kcal', defaultTarget: 2000 },
  { value: 'protein', label: 'Daily Protein', unit: 'g', defaultTarget: 150 },
  { value: 'water', label: 'Daily Water', unit: 'cups', defaultTarget: 8 },
  { value: 'weight', label: 'Target Weight', unit: 'lbs', defaultTarget: 160 },
];

function Goals() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [type, setType] = useState<Goal['type']>('workouts');
  const [label, setLabel] = useState('');
  const [target, setTarget] = useState('');
  const [period, setPeriod] = useState<Goal['period']>('weekly');
  const [saving, setSaving] = useState(false);

  const loadGoals = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const data = await getGoals(user.uid);
    setGoals(data);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    loadGoals();
  }, [loadGoals]);

  function handleTypeChange(val: Goal['type']) {
    setType(val);
    const preset = goalTypes.find((t) => t.value === val);
    if (preset) {
      setLabel(preset.label);
      setTarget(preset.defaultTarget.toString());
      setPeriod(val === 'workouts' ? 'weekly' : 'daily');
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!target || Number(target) <= 0) { setError('Please enter a valid target.'); return; }
    setError('');
    setSaving(true);
    const preset = goalTypes.find((t) => t.value === type)!;
    try {
      await createGoal({
        uid: user!.uid,
        type,
        label: label || preset.label,
        target: Number(target),
        current: 0,
        unit: preset.unit,
        period,
        createdAt: new Date().toISOString(),
      });
      setShowForm(false);
      setLabel('');
      setTarget('');
      await loadGoals();
    } catch {
      setError('Failed to create goal. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    await deleteGoal(id);
    setGoals((prev) => prev.filter((g) => g.id !== id));
  }

  async function handleUpdateCurrent(id: string, current: number) {
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, current } : g)));
    await updateGoal(id, { current });
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Goals</h1>
          <p className="text-sm text-zinc-500">Set and track your personal fitness targets</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? <><X className="h-4 w-4" /> Cancel</> : <><Plus className="h-4 w-4" /> Add Goal</>}
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-base">New Goal</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              {error && <ErrorMessage message={error} />}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Goal Type</Label>
                  <Select value={type} onValueChange={(v) => handleTypeChange(v as Goal['type'])}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {goalTypes.map((t) => (
                        <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Period</Label>
                  <Select value={period} onValueChange={(v) => setPeriod(v as Goal['period'])}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Label</Label>
                  <Input
                    placeholder="Goal name"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Target ({goalTypes.find((t) => t.value === type)?.unit})</Label>
                  <Input
                    type="number"
                    min="1"
                    placeholder="e.g. 4"
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    required
                  />
                </div>
              </div>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Create Goal'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner /></div>
      ) : goals.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-zinc-300 py-16 text-center">
          <Target className="h-10 w-10 text-zinc-300" />
          <div>
            <p className="font-medium text-zinc-600">No goals yet</p>
            <p className="text-sm text-zinc-400">Click &quot;Add Goal&quot; to set your first target.</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {goals.map((g) => (
            <GoalCard
              key={g.id}
              goal={g}
              onDelete={handleDelete}
              onUpdateCurrent={handleUpdateCurrent}
            />
          ))}
        </div>
      )}
    </div>
  );
}
