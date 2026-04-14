import { NextRequest, NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
import { getWorkouts, createWorkout } from '@/lib/firestore';

export async function GET(req: NextRequest) {
  const uid = req.nextUrl.searchParams.get('uid');
  if (!uid) return NextResponse.json({ error: 'uid required' }, { status: 400 });

  try {
    const workouts = await getWorkouts(uid);
    return NextResponse.json({ workouts });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { uid?: string; date?: string; exercises?: unknown[]; duration?: number; notes?: string };
    const { uid, date, exercises, duration, notes } = body;
    if (!uid || !date || !exercises) {
      return NextResponse.json({ error: 'uid, date, and exercises are required' }, { status: 400 });
    }
    const id = await createWorkout({ uid, date, exercises: exercises as never, duration: duration || 0, notes, createdAt: new Date().toISOString() });
    return NextResponse.json({ id }, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
