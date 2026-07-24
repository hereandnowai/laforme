import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { db } from '@/lib/firebase';
import { useAuth } from '@/store/auth';
import { FoodItem } from '@/types/models';

function foodsCol(kind: 'customFoods' | 'recentFoods') {
  const uid = useAuth.getState().user?.uid;
  if (!uid) throw new Error('Not signed in');
  return collection(db, 'users', uid, kind);
}

export async function saveCustomFood(item: FoodItem): Promise<void> {
  await setDoc(doc(foodsCol('customFoods'), item.id), { ...item, updatedAt: serverTimestamp() });
}

export async function deleteCustomFood(id: string): Promise<void> {
  await deleteDoc(doc(foodsCol('customFoods'), id));
}

/** Remember a food so it shows up under "Recent" next time. */
export async function recordRecentFood(item: FoodItem): Promise<void> {
  await setDoc(doc(foodsCol('recentFoods'), item.id), { ...item, loggedAt: serverTimestamp() });
}

function useFoodList(kind: 'customFoods' | 'recentFoods', orderField: string): FoodItem[] {
  const uid = useAuth((s) => s.user?.uid);
  const [items, setItems] = useState<FoodItem[]>([]);

  useEffect(() => {
    if (!uid) return;
    const q = query(
      collection(db, 'users', uid, kind),
      orderBy(orderField, 'desc'),
      limit(30),
    );
    return onSnapshot(q, (snap) => {
      setItems(snap.docs.map((d) => d.data() as FoodItem));
    });
  }, [uid, kind, orderField]);

  return items;
}

export function useCustomFoods(): FoodItem[] {
  return useFoodList('customFoods', 'updatedAt');
}

export function useRecentFoods(): FoodItem[] {
  return useFoodList('recentFoods', 'loggedAt');
}
