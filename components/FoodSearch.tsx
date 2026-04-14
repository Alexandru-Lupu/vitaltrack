'use client';

import { useState, useCallback, useRef } from 'react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import LoadingSpinner from './LoadingSpinner';
import type { Food, NutritionixFood } from '@/types';
import { Search, Plus, X } from 'lucide-react';

interface FoodSearchProps {
  onAdd: (food: Food) => void;
}

export default function FoodSearch({ onAdd }: FoodSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<NutritionixFood[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const debounceRef = useRef<NodeJS.Timeout>();

  const search = useCallback(async (q: string) => {
    if (!q.trim()) { setResults([]); return; }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/nutrition/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Search failed');
      setResults(data.foods || []);
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(val), 400);
  }

  function handleAdd(item: NutritionixFood) {
    onAdd({
      name: item.food_name,
      calories: Math.round(item.nf_calories),
      protein: Math.round(item.nf_protein * 10) / 10,
      carbs: Math.round(item.nf_total_carbohydrate * 10) / 10,
      fat: Math.round(item.nf_total_fat * 10) / 10,
      servingSize: `${item.serving_qty} ${item.serving_unit}`,
    });
    setQuery('');
    setResults([]);
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
        <Input
          placeholder="Search foods (e.g. chicken breast, apple)"
          value={query}
          onChange={handleChange}
          className="pl-9"
        />
        {query && (
          <button
            type="button"
            onClick={() => { setQuery(''); setResults([]); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {loading && (
        <div className="flex justify-center py-4">
          <LoadingSpinner size="sm" />
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      {results.length > 0 && (
        <div className="rounded-lg border border-zinc-200 bg-white divide-y divide-zinc-100 overflow-hidden shadow-sm">
          {results.map((item, i) => (
            <div key={i} className="flex items-center justify-between px-4 py-3 hover:bg-zinc-50">
              <div>
                <p className="text-sm font-medium capitalize text-zinc-900">{item.food_name}</p>
                <p className="text-xs text-zinc-400">
                  {Math.round(item.nf_calories)} kcal · P: {Math.round(item.nf_protein)}g ·
                  C: {Math.round(item.nf_total_carbohydrate)}g · F: {Math.round(item.nf_total_fat)}g ·{' '}
                  {item.serving_qty} {item.serving_unit}
                </p>
              </div>
              <Button type="button" size="sm" variant="ghost" onClick={() => handleAdd(item)}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {!loading && query && results.length === 0 && !error && (
        <p className="text-sm text-zinc-400 text-center py-2">No results for &quot;{query}&quot;</p>
      )}
    </div>
  );
}
