import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { parseHabits, todayKey, type DayKey, type Habit } from '@/lib/habit-math';

// Same key as the original browser version of Daymark: on the web, AsyncStorage is backed by
// localStorage, so habits saved by the old page show up in the new app unchanged.
const STORAGE_KEY = 'daymark.habits.v1';

type HabitsContextValue = {
  habits: Habit[];
  loaded: boolean;
  addHabit: (name: string) => void;
  removeHabit: (id: string) => void;
  toggleDay: (id: string, day: DayKey) => void;
};

const HabitsContext = createContext<HabitsContextValue | null>(null);

export function HabitsProvider({ children }: { children: ReactNode }) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => setHabits(parseHabits(raw)))
      .catch(() => setHabits([]))
      .finally(() => setLoaded(true));
  }, []);

  const update = useCallback((change: (current: Habit[]) => Habit[]) => {
    setHabits((current) => {
      const next = change(current);
      void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const value = useMemo<HabitsContextValue>(
    () => ({
      habits,
      loaded,
      addHabit: (name) =>
        update((current) => [{ id: Crypto.randomUUID(), name, createdOn: todayKey(), days: {} }, ...current]),
      removeHabit: (id) => update((current) => current.filter((habit) => habit.id !== id)),
      toggleDay: (id, day) =>
        update((current) =>
          current.map((habit) => {
            if (habit.id !== id) return habit;
            const days = { ...habit.days };
            if (days[day]) delete days[day];
            else days[day] = true;
            return { ...habit, days };
          }),
        ),
    }),
    [habits, loaded, update],
  );

  return <HabitsContext.Provider value={value}>{children}</HabitsContext.Provider>;
}

export function useHabits(): HabitsContextValue {
  const value = useContext(HabitsContext);
  if (!value) throw new Error('useHabits must be used inside <HabitsProvider>.');
  return value;
}
