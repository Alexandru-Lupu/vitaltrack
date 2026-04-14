'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import AuthGuard from '@/components/AuthGuard';
import WorkoutForm from '@/components/WorkoutForm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import LoadingSpinner from '@/components/LoadingSpinner';
import { getWorkouts, createWorkout, deleteWorkout } from '@/lib/firestore';
import { formatDate } from '@/lib/utils';
import type { Workout } from '@/types';
import { Plus, Dumbbell, Trash2, ChevronRight, X } from 'lucide-react';

export default function WorkoutsPage() {
  return (
    <AuthGuard>
      <Workouts />
    </AuthGuard>
  );
}

function Workouts() {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const loadWorkouts = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const data = await getWorkouts(user.uid);
    setWorkouts(data);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    loadWorkouts();
  }, [loadWorkouts]);

  async function handleSave(data: Omit<Workout, 'id' | 'createdAt'>) {
    const createdAt = new Date().toISOString();
    const id = await createWorkout({ ...data, uid: user!.uid, createdAt });
    setWorkouts((prev) => [{ ...data, uid: user!.uid, id, createdAt }, ...prev]);
    setShowForm(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this workout?')) return;
    await deleteWorkout(id);
    setWorkouts((prev) => prev.filter((w) => w.id !== id));
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Workouts</h1>
          <p className="text-sm text-zinc-500">{workouts.length} session{workouts.length !== 1 ? 's' : ''} logged</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? <><X className="h-4 w-4" /> Cancel</> : <><Plus className="h-4 w-4" /> Log Workout</>}
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>New Workout</CardTitle>
          </CardHeader>
          <CardContent>
            <WorkoutForm onSave={handleSave} onCancel={() => setShowForm(false)} />
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner /></div>
      ) : workouts.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-zinc-300 py-16 text-center">
          <Dumbbell className="h-10 w-10 text-zinc-300" />
          <div>
            <p className="font-medium text-zinc-600">No workouts yet</p>
            <p className="text-sm text-zinc-400">Click &quot;Log Workout&quot; to get started.</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {workouts.map((w) => (
            <Card key={w.id} className="hover:shadow-md transition-shadow">
              <CardContent className="flex items-center justify-between py-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
                    <Dumbbell className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-medium text-zinc-900">
                      {w.exercises.map((e) => e.name).join(', ').slice(0, 50) || 'Workout Session'}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <span>{formatDate(w.date)}</span>
                      {w.duration > 0 && <><span>·</span><span>{w.duration} min</span></>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{w.exercises.length} exercise{w.exercises.length !== 1 ? 's' : ''}</Badge>
                  <Link
                    href={`/workouts/${w.id}`}
                    className="rounded-md p-2 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                  <button
                    onClick={() => handleDelete(w.id)}
                    className="rounded-md p-2 text-zinc-400 hover:text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
