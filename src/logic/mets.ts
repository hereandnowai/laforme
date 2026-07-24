import METS from '@/data/mets.json';

export type MetActivity = { name: string; met: number };

export const MET_ACTIVITIES: MetActivity[] = METS;

/**
 * Standard MET energy formula: kcal/min = MET × 3.5 × weightKg / 200.
 */
export function caloriesBurned(met: number, weightKg: number, minutes: number): number {
  return Math.round(((met * 3.5 * weightKg) / 200) * minutes);
}
