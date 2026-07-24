import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { db } from '@/lib/firebase';
import { useAuth } from '@/store/auth';
import { DiaryDay, EMPTY_DIARY_DAY } from '@/types/models';

/**
 * Live view of a single diary day, independent of the diary tab's selected date.
 * Used by the dashboard (always "today") and progress queries.
 */
export function useDay(date: string): { day: DiaryDay; setWaterMl: (ml: number) => void } {
  const uid = useAuth((s) => s.user?.uid);
  const [day, setDay] = useState<DiaryDay>(EMPTY_DIARY_DAY);

  useEffect(() => {
    if (!uid) return;
    return onSnapshot(doc(db, 'users', uid, 'diary', date), (snap) => {
      const data = snap.data();
      setDay({
        entries: data?.entries ?? [],
        exercise: data?.exercise ?? [],
        waterMl: data?.waterMl ?? 0,
      });
    });
  }, [uid, date]);

  const setWaterMl = (waterMl: number) => {
    if (!uid) return;
    const next = { ...day, waterMl: Math.max(0, waterMl) };
    setDay(next);
    setDoc(doc(db, 'users', uid, 'diary', date), next).catch(() => {});
  };

  return { day, setWaterMl };
}
