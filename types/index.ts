export interface User {
  uid: string;
  displayName: string | null;
  email: string | null;
  createdAt: string;
  goals: UserGoals;
}

export interface UserGoals {
  weeklyWorkouts?: number;
  dailyCalories?: number;
  dailyProtein?: number;
  dailyWater?: number;
  weightGoal?: number;
}

export interface Exercise {
  name: string;
  sets: number;
  reps: number;
  weight?: number;
  duration?: number; // in minutes
}

export interface Workout {
  id: string;
  uid: string;
  date: string; // ISO string
  exercises: Exercise[];
  duration: number; // total minutes
  notes?: string;
  createdAt: string;
}

export interface Food {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize: string;
}

export interface NutritionLog {
  id: string;
  uid: string;
  date: string; // ISO date string YYYY-MM-DD
  foods: Food[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}

export interface Goal {
  id: string;
  uid: string;
  type: 'workouts' | 'calories' | 'protein' | 'water' | 'weight';
  label: string;
  target: number;
  current: number;
  unit: string;
  period: 'daily' | 'weekly';
  createdAt: string;
}

export interface Achievement {
  id: string;
  label: string;
  description: string;
  icon: string;
  earned: boolean;
}

export interface NutritionixFood {
  food_name: string;
  nf_calories: number;
  nf_protein: number;
  nf_total_carbohydrate: number;
  nf_total_fat: number;
  serving_qty: number;
  serving_unit: string;
}

export interface ExerciseDBExercise {
  id: string;
  name: string;
  bodyPart: string;
  equipment: string;
  target: string;
  gifUrl: string;
}
