import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { create } from 'zustand';

import { db } from '@/lib/firebase';
import { todayKey } from '@/lib/dates';
import { useAuth } from '@/store/auth';
import { DiaryDay, DiaryEntry, EMPTY_DIARY_DAY, ExerciseEntry, MacroSet } from '@/types/models';

type DiaryState = {
  /** Date key currently shown in the diary, e.g. "2026-07-24". */
  date: string;
  day: DiaryDay;
  loading: boolean;
  setDate: (date: string) => void;
  addEntry: (entry: DiaryEntry) => Promise<void>;
  removeEntry: (id: string) => Promise<void>;
  addExercise: (entry: ExerciseEntry) => Promise<void>;
  removeExercise: (id: string) => Promise<void>;
  setWaterMl: (waterMl: number) => Promise<void>;
};

let unsubscribe: (() => void) | null = null;

function dayRef(date: string) {
  const uid = useAuth.getState().user?.uid;
  if (!uid) throw new Error('Not signed in');
  return doc(db, 'users', uid, 'diary', date);
}

export const useDiary = create<DiaryState>((set, get) => {
  const listen = (date: string) => {
    unsubscribe?.();
    set({ date, day: EMPTY_DIARY_DAY, loading: true });
    unsubscribe = onSnapshot(
      dayRef(date),
      (snap) => {
        const data = snap.data();
        set({
          day: {
            entries: data?.entries ?? [],
            exercise: data?.exercise ?? [],
            waterMl: data?.waterMl ?? 0,
          },
          loading: false,
        });
      },
      () => set({ loading: false }),
    );
  };

  /** Apply a change to the current day and persist the whole day doc (offline-safe). */
  const mutate = async (mutator: (day: DiaryDay) => DiaryDay) => {
    const { date, day } = get();
    const next = mutator(day);
    set({ day: next }); // optimistic; the snapshot listener confirms
    await setDoc(dayRef(date), next);
  };

  return {
    date: todayKey(),
    day: EMPTY_DIARY_DAY,
    loading: false,
    setDate: listen,
    addEntry: (entry) => mutate((d) => ({ ...d, entries: [...d.entries, entry] })),
    removeEntry: (id) => mutate((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== id) })),
    addExercise: (entry) => mutate((d) => ({ ...d, exercise: [...d.exercise, entry] })),
    removeExercise: (id) =>
      mutate((d) => ({ ...d, exercise: d.exercise.filter((e) => e.id !== id) })),
    setWaterMl: (waterMl) => mutate((d) => ({ ...d, waterMl })),
  };
});

/** Start (or restart) listening — call once the user is signed in. */
export function startDiaryListener() {
  useDiary.getState().setDate(useDiary.getState().date);
}

export function stopDiaryListener() {
  unsubscribe?.();
  unsubscribe = null;
}

export function sumEntries(entries: MacroSet[]): MacroSet {
  return entries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.calories,
      proteinG: acc.proteinG + e.proteinG,
      carbsG: acc.carbsG + e.carbsG,
      fatG: acc.fatG + e.fatG,
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  );
}

export function sumExercise(exercise: ExerciseEntry[]): number {
  return exercise.reduce((acc, e) => acc + e.caloriesBurned, 0);
}

export function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
