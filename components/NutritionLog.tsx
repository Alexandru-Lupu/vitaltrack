'use client';

import type { Food } from '@/types';
import { Trash2, Utensils } from 'lucide-react';
import { Badge } from './ui/badge';

interface NutritionLogProps {
  foods: Food[];
  onRemove: (idx: number) => void;
}

export default function NutritionLog({ foods, onRemove }: NutritionLogProps) {
  if (foods.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <Utensils className="h-8 w-8 text-zinc-300" />
        <p className="text-sm text-zinc-400">No foods logged yet. Search above to add.</p>
      </div>
    );
  }

  const totals = foods.reduce(
    (acc, f) => ({
      calories: acc.calories + f.calories,
      protein: acc.protein + f.protein,
      carbs: acc.carbs + f.carbs,
      fat: acc.fat + f.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  return (
    <div className="space-y-3">
      <div className="divide-y divide-zinc-100">
        {foods.map((food, i) => (
          <div key={i} className="flex items-center justify-between py-3 first:pt-0">
            <div>
              <p className="text-sm font-medium capitalize text-zinc-900">{food.name}</p>
              <div className="flex flex-wrap gap-2 mt-0.5">
                <span className="text-xs text-zinc-400">{food.servingSize}</span>
                <span className="text-xs text-zinc-400">·</span>
                <span className="text-xs text-orange-600 font-medium">{food.calories} kcal</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex gap-1">
                <Badge variant="outline" className="text-xs">P: {food.protein}g</Badge>
                <Badge variant="outline" className="text-xs">C: {food.carbs}g</Badge>
                <Badge variant="outline" className="text-xs">F: {food.fat}g</Badge>
              </div>
              <button
                type="button"
                onClick={() => onRemove(i)}
                className="rounded-md p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Totals */}
      <div className="rounded-lg bg-zinc-50 border border-zinc-200 px-4 py-3">
        <p className="text-xs font-semibold text-zinc-500 mb-2">Daily Totals</p>
        <div className="grid grid-cols-4 gap-2 text-center">
          <div>
            <p className="text-base font-bold text-orange-600">{Math.round(totals.calories)}</p>
            <p className="text-xs text-zinc-400">kcal</p>
          </div>
          <div>
            <p className="text-base font-bold text-blue-600">{Math.round(totals.protein * 10) / 10}g</p>
            <p className="text-xs text-zinc-400">Protein</p>
          </div>
          <div>
            <p className="text-base font-bold text-yellow-600">{Math.round(totals.carbs * 10) / 10}g</p>
            <p className="text-xs text-zinc-400">Carbs</p>
          </div>
          <div>
            <p className="text-base font-bold text-red-500">{Math.round(totals.fat * 10) / 10}g</p>
            <p className="text-xs text-zinc-400">Fat</p>
          </div>
        </div>
      </div>
    </div>
  );
}
