import { collection, documentId, onSnapshot, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { db } from '@/lib/firebase';
import { shiftKey, todayKey } from '@/lib/dates';
import { computeStreak } from '@/logic/streaks';
import { useAuth } from '@/store/auth';
import { DiaryEntry } from '@/types/models';

type DiaryHistory = {
  /** Days with at least one food entry. */
  loggedDays: Set<string>;
  /** Total kcal eaten per day key. */
  caloriesByDay: Map<string, number>;
};

/** Live summary of the last ~90 diary days. */
export function useDiaryHistory(): DiaryHistory {
  const uid = useAuth((s) => s.user?.uid);
  const [history, setHistory] = useState<DiaryHistory>({
    loggedDays: new Set(),
    caloriesByDay: new Map(),
  });

  useEffect(() => {
    if (!uid) return;
    // Date-keyed doc IDs let us range-scan ascending — no composite index needed
    // (descending orderBy on documentId() would require one).
    const q = query(
      collection(db, 'users', uid, 'diary'),
      where(documentId(), '>=', shiftKey(todayKey(), -89)),
    );
    return onSnapshot(q, (snap) => {
      const loggedDays = new Set<string>();
      const caloriesByDay = new Map<string, number>();
      snap.forEach((docSnap) => {
        const entries = (docSnap.data().entries ?? []) as DiaryEntry[];
        if (entries.length > 0) {
          loggedDays.add(docSnap.id);
          caloriesByDay.set(
            docSnap.id,
            entries.reduce((sum, e) => sum + e.calories, 0),
          );
        }
      });
      setHistory({ loggedDays, caloriesByDay });
    });
  }, [uid]);

  return history;
}

export function useStreak(): number {
  return computeStreak(useDiaryHistory().loggedDays, todayKey());
}
