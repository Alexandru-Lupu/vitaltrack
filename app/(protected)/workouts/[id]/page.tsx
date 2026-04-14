'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import AuthGuard from '@/components/AuthGuard';
import WorkoutForm from '@/components/WorkoutForm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import LoadingSpinner from '@/components/LoadingSpinner';
import { getWorkout, updateWorkout, deleteWorkout } from '@/lib/firestore';
import { formatDate } from '@/lib/utils';
import type { Workout } from '@/types';
import { ArrowLeft, Edit2, Trash2, Dumbbell, Clock, StickyNote } from 'lucide-react';

export default function WorkoutDetailPage() {
  return (
    <AuthGuard>
      <WorkoutDetail />
    </AuthGuard>
  );
}

function WorkoutDetail() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    async function load() {
      const w = await getWorkout(id);
      if (!w || w.uid !== user?.uid) {
        router.push('/workouts');
        return;
      }
      setWorkout(w);
      setLoading(false);
    }
    load();
  }, [id, user, router]);

  async function handleUpdate(data: Omit<Workout, 'id' | 'createdAt'>) {
    await updateWorkout(id, data);
    const updated = await getWorkout(id);
    setWorkout(updated);
    setEditing(false);
  }

  async function handleDelete() {
    if (!confirm('Delete this workout?')) return;
    await deleteWorkout(id);
    router.push('/workouts');
  }

  if (loading) return <LoadingSpinner fullPage />;
  if (!workout) return null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-4">
        <Button asChild variant="ghost" size="sm">
          <Link href="/workouts"><ArrowLeft className="h-4 w-4" /> Back</Link>
        </Button>
      </div>

      {editing ? (
        <Card>
          <CardHeader>
            <CardTitle>Edit Workout</CardTitle>
          </CardHeader>
          <CardContent>
            <WorkoutForm initial={workout} onSave={handleUpdate} onCancel={() => setEditing(false)} />
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="mb-6 flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-zinc-900">Workout</h1>
              <p className="text-sm text-zinc-500">{formatDate(workout.date)}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                <Edit2 className="h-4 w-4" /> Edit
              </Button>
              <Button variant="destructive" size="sm" onClick={handleDelete}>
                <Trash2 className="h-4 w-4" /> Delete
              </Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 mb-6">
            <Card>
              <CardContent className="flex items-center gap-3 pt-6">
                <Clock className="h-5 w-5 text-emerald-500" />
                <div>
                  <p className="text-xs text-zinc-400">Duration</p>
                  <p className="font-semibold">{workout.duration > 0 ? `${workout.duration} min` : '—'}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-3 pt-6">
                <Dumbbell className="h-5 w-5 text-emerald-500" />
                <div>
                  <p className="text-xs text-zinc-400">Exercises</p>
                  <p className="font-semibold">{workout.exercises.length}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="text-base">Exercises</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-zinc-100">
                {workout.exercises.map((ex, i) => (
                  <div key={i} className="py-3 first:pt-0 last:pb-0">
                    <p className="font-medium text-zinc-900">{ex.name}</p>
                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-zinc-500">
                      <span>{ex.sets} sets × {ex.reps} reps</span>
                      {ex.weight != null && <span>{ex.weight} lbs</span>}
                      {ex.duration != null && <span>{ex.duration} min</span>}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {workout.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <StickyNote className="h-4 w-4" /> Notes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-zinc-600 whitespace-pre-wrap">{workout.notes}</p>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
