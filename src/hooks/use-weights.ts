import { collection, documentId, limitToLast, onSnapshot, orderBy, query } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { db } from '@/lib/firebase';
import { useAuth } from '@/store/auth';

export type WeightPoint = { date: string; weightKg: number };

/** Weight log, oldest first, capped to the most recent 90 entries. */
export function useWeights(): WeightPoint[] {
  const uid = useAuth((s) => s.user?.uid);
  const [points, setPoints] = useState<WeightPoint[]>([]);

  useEffect(() => {
    if (!uid) return;
    const q = query(
      collection(db, 'users', uid, 'weights'),
      orderBy(documentId(), 'asc'),
      limitToLast(90),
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
