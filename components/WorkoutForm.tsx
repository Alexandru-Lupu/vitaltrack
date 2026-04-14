'use client';

import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent } from './ui/card';
import ErrorMessage from './ErrorMessage';
import type { Exercise, Workout } from '@/types';
import { Plus, Trash2, Save } from 'lucide-react';
import { todayISO } from '@/lib/utils';

interface WorkoutFormProps {
  initial?: Partial<Workout>;
  onSave: (data: Omit<Workout, 'id' | 'createdAt'>) => Promise<void>;
  onCancel?: () => void;
}

const emptyExercise = (): Exercise => ({ name: '', sets: 3, reps: 10, weight: undefined, duration: undefined });

export default function WorkoutForm({ initial, onSave, onCancel }: WorkoutFormProps) {
  const [date, setDate] = useState(initial?.date?.slice(0, 10) ?? todayISO());
  const [duration, setDuration] = useState(initial?.duration?.toString() ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [exercises, setExercises] = useState<Exercise[]>(initial?.exercises?.length ? initial.exercises : [emptyExercise()]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function addExercise() {
    setExercises((prev) => [...prev, emptyExercise()]);
  }

  function removeExercise(idx: number) {
    setExercises((prev) => prev.filter((_, i) => i !== idx));
  }

  function updateExercise(idx: number, field: keyof Exercise, value: string) {
    setExercises((prev) =>
      prev.map((ex, i) =>
        i === idx
          ? { ...ex, [field]: ['sets', 'reps', 'weight', 'duration'].includes(field) ? (value === '' ? undefined : Number(value)) : value }
          : ex
      )
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const validExercises = exercises.filter((ex) => ex.name.trim());
    if (!validExercises.length) {
      setError('Add at least one exercise with a name.');
      return;
    }
    setSaving(true);
    try {
      const cleanExercises = validExercises.map((ex) => {
        const e: Record<string, unknown> = { name: ex.name, sets: ex.sets, reps: ex.reps };
        if (ex.weight != null) e.weight = ex.weight;
        if (ex.duration != null) e.duration = ex.duration;
        return e;
      });
      await onSave({
        uid: '',
        date,
        exercises: cleanExercises as never,
        duration: Number(duration) || 0,
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      });
    } catch (err: unknown) {
      const msg = (err as Error).message ?? String(err);
      setError(`Failed to save workout: ${msg}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <ErrorMessage message={error} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="date">Date</Label>
          <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="duration">Total Duration (min)</Label>
          <Input
            id="duration"
            type="number"
            min="0"
            placeholder="45"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          />
        </div>
      </div>

      {/* Exercises */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-zinc-900">Exercises</h3>
          <Button type="button" variant="outline" size="sm" onClick={addExercise}>
            <Plus className="h-3.5 w-3.5" /> Add Exercise
          </Button>
        </div>
        {exercises.map((ex, idx) => (
          <Card key={idx} className="border-zinc-200">
            <CardContent className="pt-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2 flex items-center gap-2">
                  <div className="flex-1 space-y-1">
                    <Label className="text-xs">Exercise Name</Label>
                    <Input
                      placeholder="e.g. Bench Press"
                      value={ex.name}
                      onChange={(e) => updateExercise(idx, 'name', e.target.value)}
                    />
                  </div>
                  {exercises.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeExercise(idx)}
                      className="mt-5 rounded-md p-2 text-zinc-400 hover:text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Sets</Label>
                  <Input
                    type="number"
                    min="1"
                    placeholder="3"
                    value={ex.sets || ''}
                    onChange={(e) => updateExercise(idx, 'sets', e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Reps</Label>
                  <Input
                    type="number"
                    min="1"
                    placeholder="10"
                    value={ex.reps || ''}
                    onChange={(e) => updateExercise(idx, 'reps', e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Weight (lbs, optional)</Label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="135"
                    value={ex.weight ?? ''}
                    onChange={(e) => updateExercise(idx, 'weight', e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Duration (min, optional)</Label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="10"
                    value={ex.duration ?? ''}
                    onChange={(e) => updateExercise(idx, 'duration', e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes (optional)</Label>
        <textarea
          id="notes"
          rows={3}
          placeholder="How did it feel? Any PBs?"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
        />
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Workout'}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
