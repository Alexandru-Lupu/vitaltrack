import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, parseISO, subDays } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string): string {
  return format(parseISO(dateStr), 'MMM d, yyyy');
}

export function todayISO(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function getLast7Days(): string[] {
  return Array.from({ length: 7 }, (_, i) =>
    format(subDays(new Date(), 6 - i), 'yyyy-MM-dd')
  );
}

export function getLast30Days(): string[] {
  return Array.from({ length: 30 }, (_, i) =>
    format(subDays(new Date(), 29 - i), 'yyyy-MM-dd')
  );
}

export function computeStreak(workoutDates: string[]): number {
  if (!workoutDates.length) return 0;
  const sorted = [...workoutDates].sort().reverse();
  let streak = 0;
  let check = format(new Date(), 'yyyy-MM-dd');
  for (const date of sorted) {
    if (date === check) {
      streak++;
      check = format(subDays(parseISO(check), 1), 'yyyy-MM-dd');
    } else {
      break;
    }
  }
  return streak;
}

export function computeAchievements(workouts: { date: string }[], streak: number) {
  return [
    {
      id: 'first_workout',
      label: 'First Step',
      description: 'Log your first workout',
      icon: '🏃',
      earned: workouts.length >= 1,
    },
    {
      id: 'five_workouts',
      label: 'Getting Started',
      description: 'Complete 5 workouts',
      icon: '💪',
      earned: workouts.length >= 5,
    },
    {
      id: 'ten_workouts',
      label: 'Consistent',
      description: 'Complete 10 workouts',
      icon: '🔥',
      earned: workouts.length >= 10,
    },
    {
      id: 'twenty_five_workouts',
      label: 'Dedicated',
      description: 'Complete 25 workouts',
      icon: '🏆',
      earned: workouts.length >= 25,
    },
    {
      id: 'streak_3',
      label: '3-Day Streak',
      description: 'Work out 3 days in a row',
      icon: '⚡',
      earned: streak >= 3,
    },
    {
      id: 'streak_7',
      label: 'Week Warrior',
      description: 'Work out 7 days in a row',
      icon: '🌟',
      earned: streak >= 7,
    },
  ];
}
