import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  setDoc,
} from 'firebase/firestore';
import { getFirebaseDb } from './firebase';
import type { Workout, NutritionLog, Goal, User } from '@/types';

// ─── User ────────────────────────────────────────────────────────────────────

export async function createUserProfile(uid: string, data: Partial<User>) {
  await setDoc(doc(getFirebaseDb(), 'users', uid), {
    ...data,
    createdAt: new Date().toISOString(),
    goals: {},
  });
}

export async function getUserProfile(uid: string): Promise<User | null> {
  const snap = await getDoc(doc(getFirebaseDb(), 'users', uid));
  return snap.exists() ? ({ uid: snap.id, ...snap.data() } as User) : null;
}

export async function updateUserGoals(uid: string, goals: User['goals']) {
  await updateDoc(doc(getFirebaseDb(), 'users', uid), { goals });
}

// ─── Workouts ─────────────────────────────────────────────────────────────────

export async function createWorkout(data: Omit<Workout, 'id'>): Promise<string> {
  const clean = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined));
  const ref = await addDoc(collection(getFirebaseDb(), 'workouts'), {
    ...clean,
    createdAt: new Date().toISOString(),
  });
  return ref.id;
}

export async function getWorkouts(uid: string): Promise<Workout[]> {
  const q = query(collection(getFirebaseDb(), 'workouts'), where('uid', '==', uid));
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() } as Workout))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 50);
}

export async function getWorkout(id: string): Promise<Workout | null> {
  const snap = await getDoc(doc(getFirebaseDb(), 'workouts', id));
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as Workout) : null;
}

export async function updateWorkout(id: string, data: Partial<Workout>) {
  await updateDoc(doc(getFirebaseDb(), 'workouts', id), data);
}

export async function deleteWorkout(id: string) {
  await deleteDoc(doc(getFirebaseDb(), 'workouts', id));
}

// ─── Nutrition ────────────────────────────────────────────────────────────────

export async function createNutritionLog(data: Omit<NutritionLog, 'id'>): Promise<string> {
  const clean = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined));
  const ref = await addDoc(collection(getFirebaseDb(), 'nutritionLogs'), {
    ...clean,
    createdAt: new Date().toISOString(),
  });
  return ref.id;
}

export async function getNutritionLogs(uid: string): Promise<NutritionLog[]> {
  const q = query(collection(getFirebaseDb(), 'nutritionLogs'), where('uid', '==', uid));
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() } as NutritionLog))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 30);
}

export async function getNutritionLogByDate(uid: string, date: string): Promise<NutritionLog | null> {
  const q = query(
    collection(getFirebaseDb(), 'nutritionLogs'),
    where('uid', '==', uid),
    where('date', '==', date)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as NutritionLog;
}

export async function updateNutritionLog(id: string, data: Partial<NutritionLog>) {
  await updateDoc(doc(getFirebaseDb(), 'nutritionLogs', id), data);
}

// ─── Goals ───────────────────────────────────────────────────────────────────

export async function createGoal(data: Omit<Goal, 'id'>): Promise<string> {
  const clean = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined));
  const ref = await addDoc(collection(getFirebaseDb(), 'goals'), {
    ...clean,
    createdAt: new Date().toISOString(),
  });
  return ref.id;
}

export async function getGoals(uid: string): Promise<Goal[]> {
  const q = query(collection(getFirebaseDb(), 'goals'), where('uid', '==', uid));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Goal));
}

export async function updateGoal(id: string, data: Partial<Goal>) {
  await updateDoc(doc(getFirebaseDb(), 'goals', id), data);
}

export async function deleteGoal(id: string) {
  await deleteDoc(doc(getFirebaseDb(), 'goals', id));
}
