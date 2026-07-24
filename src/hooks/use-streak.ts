import { collection, documentId, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { db } from '@/lib/firebase';
import { todayKey } from '@/lib/dates';
import { computeStreak } from '@/logic/streaks';
import { useAuth } from '@/store/auth';

/** Days that actually have at least one food entry, from the last ~90 diary docs. */
export function useLoggedDays(): Set<string> {
  const uid = useAuth((s) => s.user?.uid);
  const [loggedDays, setLoggedDays] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!uid) return;
    const q = query(
      collection(db, 'users', uid, 'diary'),
      orderBy(documentId(), 'desc'),
      limit(90),
    );
    return onSnapshot(q, (snap) => {
      const days = new Set<string>();
      snap.forEach((docSnap) => {
        const entries = docSnap.data().entries as unknown[] | undefined;
        if (entries && entries.length > 0) days.add(docSnap.id);
      });
      setLoggedDays(days);
    });
  }, [uid]);

  return loggedDays;
}

export function useStreak(): number {
  return computeStreak(useLoggedDays(), todayKey());
}
