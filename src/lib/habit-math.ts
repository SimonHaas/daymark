/** Pure date and score helpers. No React Native imports, so `npm test` can run them in Node. */

export type DayKey = string; // YYYY-MM-DD in the device's local time zone

export type Habit = {
  id: string;
  name: string;
  createdOn: DayKey;
  days: Record<DayKey, true>;
};

const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

export function localDateKey(date: Date): DayKey {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function todayKey(now: Date = new Date()): DayKey {
  return localDateKey(now);
}

/** The day `days` days before `key`. */
export function dateOffset(key: DayKey, days: number): DayKey {
  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() - days);
  return localDateKey(date);
}

export function daysBetween(startKey: DayKey, endKey: DayKey): number {
  const [sy, sm, sd] = startKey.split('-').map(Number);
  const [ey, em, ed] = endKey.split('-').map(Number);
  return Math.round((Date.UTC(ey, em - 1, ed) - Date.UTC(sy, sm - 1, sd)) / 86_400_000);
}

/** The first day the habit counts from: its creation day, or an earlier recorded day. */
export function startDateFor(habit: Habit, today: DayKey = todayKey()): DayKey {
  const recorded = Object.keys(habit.days).filter((key) => DAY_KEY.test(key));
  return [habit.createdOn, ...recorded].filter(Boolean).sort()[0] ?? today;
}

/** Number of days shown and scored for a habit, today included. */
export function trackedDayCount(habit: Habit, today: DayKey = todayKey()): number {
  return Math.max(1, daysBetween(startDateFor(habit, today), today) + 1);
}

/**
 * Consistency score from 0 to 100. Each day weighs 1 / (1 + days ago); the score is the
 * weight of completed days divided by the weight of every day since the habit started.
 */
export function scoreFor(habit: Habit, today: DayKey = todayKey()): number {
  let earned = 0;
  let possible = 0;
  const dayCount = trackedDayCount(habit, today);
  for (let age = 0; age < dayCount; age++) {
    const weight = 1 / (1 + age);
    possible += weight;
    if (habit.days[dateOffset(today, age)]) earned += weight;
  }
  return possible ? Math.round((earned / possible) * 100) : 0;
}

/** Keeps only well-formed habits from stored JSON and fills in a missing creation day. */
export function parseHabits(raw: string | null, today: DayKey = todayKey()): Habit[] {
  let data: unknown;
  try {
    data = JSON.parse(raw || '[]');
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  return data
    .filter(
      (h): h is Habit =>
        !!h && typeof h.id === 'string' && typeof h.name === 'string' && !!h.days && typeof h.days === 'object',
    )
    .map((habit) => {
      if (habit.createdOn && DAY_KEY.test(habit.createdOn)) return habit;
      const recorded = Object.keys(habit.days).filter((key) => DAY_KEY.test(key)).sort();
      return { ...habit, createdOn: recorded[0] ?? today };
    });
}

/** Whether another habit may be added. */
export function canAddHabit(habitCount: number, isPro: boolean, freeLimit: number): boolean {
  return isPro || habitCount < freeLimit;
}
