import { collection, documentId, onSnapshot, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { db } from '@/lib/firebase';
import { shiftKey, todayKey } from '@/lib/dates';
import { useAuth } from '@/store/auth';

export type WeightPoint = { date: string; weightKg: number };

/**
 * Weight log for the last 180 days, oldest first.
 * Date-keyed doc IDs let us range-scan ascending — no composite index needed.
 */
export function useWeights(): WeightPoint[] {
  const uid = useAuth((s) => s.user?.uid);
  const [points, setPoints] = useState<WeightPoint[]>([]);

  useEffect(() => {
    if (!uid) return;
    const q = query(
      collection(db, 'users', uid, 'weights'),
      where(documentId(), '>=', shiftKey(todayKey(), -179)),
    );
    return onSnapshot(q, (snap) => {
      const next: WeightPoint[] = [];
      snap.forEach((docSnap) => {
        const weightKg = docSnap.data().weightKg;
        if (typeof weightKg === 'number') next.push({ date: docSnap.id, weightKg });
      });
      setPoints(next);
    });
  }, [uid]);

  return points;
}
