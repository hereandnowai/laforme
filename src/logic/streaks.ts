import { shiftKey } from '@/lib/dates';

/**
 * Consecutive logged days ending at `today`.
 * An empty `today` doesn't break the streak — the day isn't over yet — but it
 * only counts once something is logged.
 */
export function computeStreak(loggedDays: Set<string>, today: string): number {
  let streak = 0;
  let cursor = loggedDays.has(today) ? today : shiftKey(today, -1);
  while (loggedDays.has(cursor)) {
    streak += 1;
    cursor = shiftKey(cursor, -1);
  }
  return streak;
}
