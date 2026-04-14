'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import AuthGuard from '@/components/AuthGuard';
import ProgressChart from '@/components/ProgressChart';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import LoadingSpinner from '@/components/LoadingSpinner';
import { getWorkouts, getNutritionLogs } from '@/lib/firestore';
import { getLast30Days, getLast7Days, computeStreak } from '@/lib/utils';
import type { Workout, NutritionLog } from '@/types';
import { TrendingUp, Dumbbell, Utensils, Flame } from 'lucide-react';

export default function ProgressPage() {
  return (
    <AuthGuard>
      <Progress />
    </AuthGuard>
  );
}

function Progress() {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [nutritionLogs, setNutritionLogs] = useState<NutritionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<'7' | '30'>('30');

  useEffect(() => {
    if (!user) return;
    async function load() {
      const [w, n] = await Promise.all([getWorkouts(user!.uid), getNutritionLogs(user!.uid)]);
      setWorkouts(w);
      setNutritionLogs(n);
      setLoading(false);
    }
    load();
  }, [user]);

  if (loading) return <LoadingSpinner fullPage />;

  const days = range === '7' ? getLast7Days() : getLast30Days();

  // Workout frequency data
  const workoutMap = new Map<string, number>();
  workouts.forEach((w) => {
    const d = w.date.slice(0, 10);
    workoutMap.set(d, (workoutMap.get(d) || 0) + 1);
  });
  const workoutData = days.map((d) => ({ date: d, count: workoutMap.get(d) || 0 }));

  // Calorie/macro data
  const nutritionMap = new Map<string, NutritionLog>();
  nutritionLogs.forEach((l) => nutritionMap.set(l.date, l));
  const calorieData = days
    .filter((d) => nutritionMap.has(d))
    .map((d) => {
      const log = nutritionMap.get(d)!;
      return {
        date: d,
        calories: Math.round(log.totalCalories),
        protein: Math.round(log.totalProtein),
      };
    });

  const streak = computeStreak(workouts.map((w) => w.date.slice(0, 10)));
  const totalWorkoutsThisRange = workoutData.reduce((s, d) => s + d.count, 0);
  const avgCalories = calorieData.length
    ? Math.round(calorieData.reduce((s, d) => s + d.calories, 0) / calorieData.length)
    : 0;
  const avgProtein = calorieData.length
    ? Math.round(calorieData.reduce((s, d) => s + d.protein, 0) / calorieData.length)
    : 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Progress</h1>
          <p className="text-sm text-zinc-500">Visualize your health trends over time</p>
        </div>
        <div className="flex rounded-lg border border-zinc-200 overflow-hidden">
          {(['7', '30'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-4 py-1.5 text-sm font-medium transition-colors ${
                range === r ? 'bg-emerald-500 text-white' : 'bg-white text-zinc-600 hover:bg-zinc-50'
              }`}
            >
              {r === '7' ? '7 Days' : '30 Days'}
            </button>
          ))}
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {[
          { icon: <Flame className="h-5 w-5 text-orange-500" />, label: 'Current Streak', value: `${streak}d`, bg: 'bg-orange-50' },
          { icon: <Dumbbell className="h-5 w-5 text-emerald-500" />, label: `Workouts (${range}d)`, value: totalWorkoutsThisRange.toString(), bg: 'bg-emerald-50' },
          { icon: <Utensils className="h-5 w-5 text-blue-500" />, label: 'Avg Calories', value: avgCalories ? `${avgCalories} kcal` : '—', bg: 'bg-blue-50' },
          { icon: <TrendingUp className="h-5 w-5 text-purple-500" />, label: 'Avg Protein', value: avgProtein ? `${avgProtein}g` : '—', bg: 'bg-purple-50' },
        ].map(({ icon, label, value, bg }) => (
          <Card key={label}>
            <CardContent className="flex items-center gap-4 pt-6">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${bg}`}>{icon}</div>
              <div>
                <p className="text-xs text-zinc-400">{label}</p>
                <p className="text-lg font-bold text-zinc-900">{value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Dumbbell className="h-4 w-4 text-emerald-500" /> Workout Frequency
            </CardTitle>
            <CardDescription>Number of workouts per day</CardDescription>
          </CardHeader>
          <CardContent>
            <ProgressChart type="workouts" data={workoutData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Utensils className="h-4 w-4 text-blue-500" /> Daily Calories
            </CardTitle>
            <CardDescription>Calories consumed on logged days</CardDescription>
          </CardHeader>
          <CardContent>
            <ProgressChart type="calories" data={calorieData} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-500" /> Protein Intake
            </CardTitle>
            <CardDescription>Daily protein on logged days</CardDescription>
          </CardHeader>
          <CardContent>
            <ProgressChart type="macros" data={calorieData} height={220} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
