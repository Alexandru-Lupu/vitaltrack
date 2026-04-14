import { NextRequest, NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';

interface USDAFood {
  description: string;
  foodNutrients: { nutrientId: number; value: number }[];
  servingSize?: number;
  servingSizeUnit?: string;
}

// USDA nutrient IDs
const KCAL = 1008;
const PROTEIN = 1003;
const CARBS = 1005;
const FAT = 1004;

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q');
  if (!q) return NextResponse.json({ error: 'Query required' }, { status: 400 });

  const apiKey = process.env.USDA_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'USDA API key not configured' }, { status: 503 });

  try {
    const res = await fetch(
      `https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(q)}&pageSize=10&api_key=${apiKey}`
    );

    if (!res.ok) throw new Error(`USDA API error: ${res.status}`);

    const data = await res.json() as { foods?: USDAFood[] };

    const foods = (data.foods || [])
      .filter((f) => f.description)
      .map((f: USDAFood) => {
        const get = (id: number) => f.foodNutrients.find((n) => n.nutrientId === id)?.value ?? 0;
        const servingQty = f.servingSize ?? 100;
        const unit = f.servingSizeUnit ?? 'g';
        const ratio = servingQty / 100;
        return {
          food_name: f.description,
          nf_calories: Math.round(get(KCAL) * ratio),
          nf_protein: Math.round(get(PROTEIN) * ratio * 10) / 10,
          nf_total_carbohydrate: Math.round(get(CARBS) * ratio * 10) / 10,
          nf_total_fat: Math.round(get(FAT) * ratio * 10) / 10,
          serving_qty: servingQty,
          serving_unit: unit,
        };
      });

    return NextResponse.json({ foods });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
