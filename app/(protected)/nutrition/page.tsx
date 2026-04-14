'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import AuthGuard from '@/components/AuthGuard';
import FoodSearch from '@/components/FoodSearch';
import NutritionLogComponent from '@/components/NutritionLog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import LoadingSpinner from '@/components/LoadingSpinner';
import { getNutritionLogByDate, createNutritionLog, updateNutritionLog } from '@/lib/firestore';
import { todayISO, formatDate } from '@/lib/utils';
import type { Food, NutritionLog } from '@/types';
import { ChevronLeft, ChevronRight, Save } from 'lucide-react';
import { format, parseISO, addDays, subDays } from 'date-fns';

export default function NutritionPage() {
  return (
    <AuthGuard>
      <Nutrition />
    </AuthGuard>
  );
}

function Nutrition() {
  const { user } = useAuth();
  const [date, setDate] = useState(todayISO());
  const [log, setLog] = useState<NutritionLog | null>(null);
  const [foods, setFoods] = useState<Food[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const loadLog = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const existing = await getNutritionLogByDate(user.uid, date);
    if (existing) {
      setLog(existing);
      setFoods(existing.foods);
    } else {
      setLog(null);
      setFoods([]);
    }
    setLoading(false);
  }, [user, date]);

  useEffect(() => {
    loadLog();
  }, [loadLog]);

  function addFood(food: Food) {
    setFoods((prev) => [...prev, food]);
    setSaved(false);
  }

  function removeFood(idx: number) {
    setFoods((prev) => prev.filter((_, i) => i !== idx));
    setSaved(false);
  }

  function computeTotals(fs: Food[]) {
    return fs.reduce(
      (acc, f) => ({
        totalCalories: acc.totalCalories + f.calories,
        totalProtein: acc.totalProtein + f.protein,
        totalCarbs: acc.totalCarbs + f.carbs,
        totalFat: acc.totalFat + f.fat,
      }),
      { totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0 }
    );
  }

  async function handleSave() {
    setSaving(true);
    const totals = computeTotals(foods);
    try {
      if (log) {
        await updateNutritionLog(log.id, { foods, ...totals });
      } else {
        await createNutritionLog({ uid: user!.uid, date, foods, ...totals });
      }
      setSaved(true);
      await loadLog();
    } finally {
      setSaving(false);
    }
  }

  const prevDay = () => setDate(format(subDays(parseISO(date), 1), 'yyyy-MM-dd'));
  const nextDay = () => {
    const next = format(addDays(parseISO(date), 1), 'yyyy-MM-dd');
    if (next <= todayISO()) setDate(next);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-zinc-900">Nutrition</h1>
        <p className="text-sm text-zinc-500">Search and log your daily food intake</p>
      </div>

      {/* Date navigation */}
      <div className="mb-6 flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-sm">
        <button onClick={prevDay} className="rounded-md p-1.5 hover:bg-zinc-100">
          <ChevronLeft className="h-5 w-5 text-zinc-500" />
        </button>
        <div className="flex items-center gap-3">
          <Input
            type="date"
            value={date}
            max={todayISO()}
            onChange={(e) => setDate(e.target.value)}
            className="w-auto text-center border-0 shadow-none focus:ring-0 text-sm font-medium"
          />
          <span className="text-sm text-zinc-400">{date === todayISO() ? '(Today)' : formatDate(date)}</span>
        </div>
        <button
          onClick={nextDay}
          disabled={date >= todayISO()}
          className="rounded-md p-1.5 hover:bg-zinc-100 disabled:opacity-30"
        >
          <ChevronRight className="h-5 w-5 text-zinc-500" />
        </button>
      </div>

      <div className="space-y-6">
        {/* Search */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Add Food</CardTitle>
          </CardHeader>
          <CardContent>
            <FoodSearch onAdd={addFood} />
          </CardContent>
        </Card>

        {/* Log */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Today&apos;s Log</CardTitle>
            {foods.length > 0 && (
              <Button size="sm" onClick={handleSave} disabled={saving}>
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Log'}
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8"><LoadingSpinner /></div>
            ) : (
              <NutritionLogComponent foods={foods} onRemove={removeFood} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
