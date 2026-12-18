import { useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';

import { brand as colors } from '@/constants/brand';
import { dateOffset, scoreFor, todayKey, trackedDayCount, type Habit } from '@/lib/habit-math';

type Props = {
  habit: Habit;
  onToggleDay: (day: string) => void;
  onRemove: () => void;
};

export function HabitCard({ habit, onToggleDay, onRemove }: Props) {
  const today = todayKey();
  const score = scoreFor(habit, today);
  const dayCount = trackedDayCount(habit, today);
  const doneToday = Boolean(habit.days[today]);
  const scroller = useRef<ScrollViewInstance>(null);

  const dots = [];
  for (let age = dayCount - 1; age >= 0; age--) {
    const key = dateOffset(today, age);
    const completed = Boolean(habit.days[key]);
    // Only today and yesterday can be changed, like in a paper journal you fill in each evening.
    const editable = age <= 1;
    const style = [styles.dot, completed && styles.dotOn, age === 0 && styles.dotToday];
    dots.push(
      editable ? (
        <Pressable
          key={key}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: completed }}
          accessibilityLabel={`${age === 0 ? 'Today' : 'Yesterday'}, ${key}`}
          hitSlop={6}
          onPress={() => onToggleDay(key)}
          style={({ pressed }) => [...style, pressed && styles.dotPressed]}
        />
      ) : (
        <View key={key} style={style} />
      ),
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={styles.nameWrap}>
          <Text style={styles.name}>{habit.name}</Text>
          <Text style={styles.sub}>All-time consistency score</Text>
        </View>
        <View style={styles.score}>
          <Text style={styles.scoreValue}>{score}</Text>
          <Text style={styles.scoreMax}>/ 100</Text>
        </View>
      </View>

      <View
        style={styles.track}
        accessibilityRole="progressbar"
        accessibilityLabel={`${habit.name} score`}
        accessibilityValue={{ min: 0, max: 100, now: score }}>
        <View style={[styles.fill, { width: `${score}%` }]} />
      </View>

      <View style={styles.foot}>
        <ScrollView
          ref={scroller}
          horizontal
          showsHorizontalScrollIndicator={false}
          onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: false })}
          style={styles.history}
          contentContainerStyle={styles.historyContent}
          accessibilityLabel="Daily history since this habit was added, oldest to newest">
          {dots}
          <Text style={styles.caption}>
            {dayCount} day{dayCount === 1 ? '' : 's'}
          </Text>
        </ScrollView>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: doneToday }}
            onPress={() => onToggleDay(today)}
            style={({ pressed }) => [styles.toggle, doneToday && styles.toggleDone, pressed && styles.pressed]}>
            <Text style={[styles.toggleText, doneToday && styles.toggleTextDone]}>
              {doneToday ? '✓ Done today' : '＋ Mark today'}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Delete ${habit.name}`}
            hitSlop={8}
            onPress={onRemove}
            style={({ pressed }) => [styles.remove, pressed && styles.pressed]}>
            <Text style={styles.removeText}>×</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderColor: colors.line, borderRadius: 13, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 14, backgroundColor: colors.card },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 16 },
  nameWrap: { flex: 1, minWidth: 0 },
  name: { fontWeight: '600', fontSize: 15, color: colors.ink },
  sub: { fontSize: 11, color: colors.muted, marginTop: 4 },
  score: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  scoreValue: { fontSize: 26, fontWeight: '700', letterSpacing: -1, color: colors.greenDark },
  scoreMax: { fontSize: 11, color: colors.muted },
  track: { height: 5, backgroundColor: colors.track, borderRadius: 5, marginTop: 14, marginBottom: 13, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.green, borderRadius: 5 },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  history: { flexShrink: 1, flexGrow: 0 },
  historyContent: { alignItems: 'center', gap: 4, paddingVertical: 4, paddingHorizontal: 3 },
  dot: { width: 10, height: 10, borderRadius: 3, backgroundColor: colors.dotOff },
  dotOn: { backgroundColor: colors.greenSoft },
  dotToday: { outlineWidth: 1, outlineColor: colors.green, outlineOffset: 2, outlineStyle: 'solid' },
  dotPressed: { transform: [{ scale: 1.25 }] },
  caption: { fontSize: 10, color: colors.muted, marginLeft: 5 },
  actions: { flexDirection: 'row', alignItems: 'center' },
  toggle: { borderRadius: 8, paddingVertical: 8, paddingHorizontal: 12, backgroundColor: colors.mint },
  toggleDone: { backgroundColor: colors.green },
  toggleText: { fontSize: 12, fontWeight: '600', color: colors.greenDark },
  toggleTextDone: { color: colors.white },
  remove: { paddingHorizontal: 6, paddingVertical: 2, marginLeft: 2 },
  removeText: { fontSize: 20, color: '#A3A69F' },
  pressed: { opacity: 0.7 },
});
