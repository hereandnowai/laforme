import { addDays as addDaysFns, format, isSameDay, parseISO } from 'date-fns';

/** Local-timezone diary key, e.g. "2026-07-24". Used as the Firestore doc id. */
export function dateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function todayKey(): string {
  return dateKey(new Date());
}

export function shiftKey(key: string, days: number): string {
  return dateKey(addDaysFns(parseISO(key), days));
}

/** "Today", "Yesterday", "Tomorrow", or "Mon, Jul 21". */
export function friendlyDate(key: string): string {
  const date = parseISO(key);
  const now = new Date();
  if (isSameDay(date, now)) return 'Today';
  if (isSameDay(date, addDaysFns(now, -1))) return 'Yesterday';
  if (isSameDay(date, addDaysFns(now, 1))) return 'Tomorrow';
  return format(date, 'EEE, MMM d');
}

/** The last `count` date keys ending at (and including) today, oldest first. */
export function lastNDays(count: number): string[] {
  const today = new Date();
  return Array.from({ length: count }, (_, i) => dateKey(addDaysFns(today, i - count + 1)));
}
