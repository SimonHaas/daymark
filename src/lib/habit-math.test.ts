import assert from 'node:assert/strict';
import { test } from 'node:test';

import { canAddHabit, dateOffset, parseHabits, scoreFor, trackedDayCount, type Habit } from './habit-math.ts';

const today = '2026-03-02';
const habit = (days: string[], createdOn = '2026-02-27'): Habit => ({
  id: 'a',
  name: 'Walk',
  createdOn,
  days: Object.fromEntries(days.map((d) => [d, true])) as Habit['days'],
});

test('dateOffset crosses month boundaries', () => {
  assert.equal(dateOffset('2026-03-01', 1), '2026-02-28');
});

test('a habit created today with no check-in scores 0, with one scores 100', () => {
  assert.equal(scoreFor(habit([], today), today), 0);
  assert.equal(scoreFor(habit([today], today), today), 100);
});

test('recent days weigh more than older ones', () => {
  const recent = scoreFor(habit([today]), today);
  const old = scoreFor(habit(['2026-02-27']), today);
  assert.ok(recent > old);
  assert.equal(trackedDayCount(habit([]), today), 4);
});

test('parseHabits drops malformed entries and fills createdOn', () => {
  const raw = JSON.stringify([{ id: 'x', name: 'Read', days: { '2026-01-05': true } }, { name: 'bad' }, null]);
  const parsed = parseHabits(raw, today);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].createdOn, '2026-01-05');
  assert.deepEqual(parseHabits('not json', today), []);
});

test('free version is limited, pro is not', () => {
  assert.equal(canAddHabit(2, false, 3), true);
  assert.equal(canAddHabit(3, false, 3), false);
  assert.equal(canAddHabit(30, true, 3), true);
});
