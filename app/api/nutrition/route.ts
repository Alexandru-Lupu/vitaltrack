import { NextRequest, NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
import { getNutritionLogs, createNutritionLog } from '@/lib/firestore';
import type { Food } from '@/types';

export async function GET(req: NextRequest) {
  const uid = req.nextUrl.searchParams.get('uid');
  if (!uid) return NextResponse.json({ error: 'uid required' }, { status: 400 });

  try {
    const logs = await getNutritionLogs(uid);
    return NextResponse.json({ logs });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      uid?: string;
      date?: string;
      foods?: Food[];
      totalCalories?: number;
      totalProtein?: number;
      totalCarbs?: number;
      totalFat?: number;
    };
    const { uid, date, foods, totalCalories = 0, totalProtein = 0, totalCarbs = 0, totalFat = 0 } = body;
    if (!uid || !date || !foods) {
      return NextResponse.json({ error: 'uid, date, and foods are required' }, { status: 400 });
    }
    const id = await createNutritionLog({ uid, date, foods, totalCalories, totalProtein, totalCarbs, totalFat });
    return NextResponse.json({ id }, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
