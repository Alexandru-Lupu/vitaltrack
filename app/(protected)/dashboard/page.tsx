'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import AuthGuard from '@/components/AuthGuard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import LoadingSpinner from '@/components/LoadingSpinner';
import { getWorkouts, getNutritionLogByDate } from '@/lib/firestore';
import { computeStreak, computeAchievements, todayISO, formatDate } from '@/lib/utils';
import type { Workout, NutritionLog } from '@/types';
import { Dumbbell, Utensils, Flame, Target, TrendingUp, Plus, Award } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function DashboardPage() {
  return (
    <AuthGuard>
      <Dashboard />
    </AuthGuard>
  );
}

function Dashboard() {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [todayNutrition, setTodayNutrition] = useState<NutritionLog | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function load() {
      try {
        const [w, n] = await Promise.all([
          getWorkouts(user!.uid),
          getNutritionLogByDate(user!.uid, todayISO()),
        ]);
        setWorkouts(w);
        setTodayNutrition(n);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  if (loading) return <LoadingSpinner fullPage />;

  const streak = computeStreak(workouts.map((w) => w.date.slice(0, 10)));
  const achievements = computeAchievements(workouts, streak);
  const earnedBadges = achievements.filter((a) => a.earned);
  const recentWorkouts = workouts.slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">
            Good {getGreeting()}, {user?.displayName?.split(' ')[0] ?? 'there'} 👋
          </h1>
          <p className="text-sm text-zinc-500">{formatDate(todayISO())}</p>
        </div>
        <Button asChild>
          <Link href="/workouts"><Plus className="h-4 w-4" /> Log Workout</Link>
        </Button>
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard
          icon={<Flame className="h-5 w-5 text-orange-500" />}
          label="Current Streak"
          value={`${streak} day${streak !== 1 ? 's' : ''}`}
          bg="bg-orange-50"
        />
        <StatCard
          icon={<Dumbbell className="h-5 w-5 text-emerald-500" />}
          label="Total Workouts"
          value={workouts.length.toString()}
          bg="bg-emerald-50"
        />
        <StatCard
          icon={<Utensils className="h-5 w-5 text-blue-500" />}
          label="Calories Today"
          value={todayNutrition ? `${todayNutrition.totalCalories} kcal` : '—'}
          bg="bg-blue-50"
        />
        <StatCard
          icon={<Award className="h-5 w-5 text-purple-500" />}
          label="Badges Earned"
          value={`${earnedBadges.length} / ${achievements.length}`}
          bg="bg-purple-50"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent workouts */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base">Recent Workouts</CardTitle>
              <Button asChild variant="ghost" size="sm">
                <Link href="/workouts">View all</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {recentWorkouts.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-8 text-center">
                  <Dumbbell className="h-8 w-8 text-zinc-300" />
                  <p className="text-sm text-zinc-400">No workouts logged yet.</p>
                  <Button asChild size="sm">
                    <Link href="/workouts">Log your first workout</Link>
                  </Button>
                </div>
              ) : (
                <ul className="divide-y divide-zinc-100">
                  {recentWorkouts.map((w) => (
                    <li key={w.id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="text-sm font-medium text-zinc-900">
                          {w.exercises.map((e) => e.name).join(', ').slice(0, 40) || 'Workout'}
                        </p>
                        <p className="text-xs text-zinc-400">{formatDate(w.date)} · {w.duration} min</p>
                      </div>
                      <Badge variant="secondary">{w.exercises.length} exercise{w.exercises.length !== 1 ? 's' : ''}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Today's nutrition */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base">Today&apos;s Nutrition</CardTitle>
              <Button asChild variant="ghost" size="sm">
                <Link href="/nutrition">Log food</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {!todayNutrition ? (
                <p className="text-sm text-zinc-400">Nothing logged today.</p>
              ) : (
                <div className="space-y-2">
                  <MacroRow label="Calories" value={`${todayNutrition.totalCalories} kcal`} />
                  <MacroRow label="Protein" value={`${todayNutrition.totalProtein}g`} />
                  <MacroRow label="Carbs" value={`${todayNutrition.totalCarbs}g`} />
                  <MacroRow label="Fat" value={`${todayNutrition.totalFat}g`} />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Achievements */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Achievements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2">
                {achievements.map((a) => (
                  <div
                    key={a.id}
                    title={a.description}
                    className={`flex flex-col items-center gap-1 rounded-lg p-2 text-center ${
                      a.earned ? 'bg-emerald-50' : 'bg-zinc-50 opacity-40 grayscale'
                    }`}
                  >
                    <span className="text-xl">{a.icon}</span>
                    <span className="text-xs font-medium text-zinc-700 leading-tight">{a.label}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick nav */}
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {[
          { href: '/progress', icon: TrendingUp, label: 'View Progress', desc: 'Charts & trends' },
          { href: '/goals', icon: Target, label: 'Manage Goals', desc: 'Set weekly targets' },
          { href: '/nutrition', icon: Utensils, label: 'Log Nutrition', desc: 'Track macros' },
        ].map(({ href, icon: Icon, label, desc }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
              <Icon className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-zinc-900">{label}</p>
              <p className="text-xs text-zinc-400">{desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, bg }: { icon: React.ReactNode; label: string; value: string; bg: string }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 pt-6">
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${bg}`}>{icon}</div>
        <div>
          <p className="text-xs text-zinc-400">{label}</p>
          <p className="text-lg font-bold text-zinc-900">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function MacroRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-zinc-500">{label}</span>
      <span className="font-medium text-zinc-900">{value}</span>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
