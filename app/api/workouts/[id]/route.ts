import { NextRequest, NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
import { getWorkout, updateWorkout, deleteWorkout } from '@/lib/firestore';
import type { Workout } from '@/types';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const workout = await getWorkout(params.id);
    if (!workout) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ workout });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json() as Partial<Workout>;
    await updateWorkout(params.id, body);
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await deleteWorkout(params.id);
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
