import { NextRequest, NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const bodyPart = req.nextUrl.searchParams.get('bodyPart');
  const rapidApiKey = process.env.RAPIDAPI_KEY;

  if (!rapidApiKey) {
    return NextResponse.json({ error: 'RapidAPI key not configured' }, { status: 503 });
  }

  const url = bodyPart
    ? `https://exercisedb.p.rapidapi.com/exercises/bodyPart/${encodeURIComponent(bodyPart)}?limit=20`
    : 'https://exercisedb.p.rapidapi.com/exercises?limit=20';

  try {
    const res = await fetch(url, {
      headers: {
        'x-rapidapi-key': rapidApiKey,
        'x-rapidapi-host': 'exercisedb.p.rapidapi.com',
      },
    });

    if (!res.ok) {
      const err = await res.text();
      return NextResponse.json({ error: 'ExerciseDB API error', detail: err }, { status: res.status });
    }

    const exercises = await res.json();
    return NextResponse.json({ exercises });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
