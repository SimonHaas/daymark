import { useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandHeader } from '@/components/brand-header';
import { HabitCard } from '@/components/habit-card';
import { brand as colors, FREE_HABIT_LIMIT } from '@/constants/brand';
import { canAddHabit, type Habit } from '@/lib/habit-math';
import { useHabits } from '@/services/habits';
import { usePurchases } from '@/services/purchases';

function confirmRemove(habit: Habit, remove: () => void) {
  const message = `Delete “${habit.name}” and its history?`;
  if (Platform.OS === 'web') {
    if (window.confirm(message)) remove();
    return;
  }
  Alert.alert('Delete habit', message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: remove },
  ]);
}

export default function HomeScreen() {
  const router = useRouter();
  const { habits, loaded, addHabit, removeHabit, toggleDay } = useHabits();
  const { isUnlimited } = usePurchases();
  const [name, setName] = useState('');

  useEffect(() => {
    if (loaded) void SplashScreen.hideAsync().catch(() => {});
  }, [loaded]);

  const canAdd = canAddHabit(habits.length, isUnlimited, FREE_HABIT_LIMIT);
  const todayLabel = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date());

  function submit() {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (!canAdd) {
      router.push('/unlock');
      return;
    }
    addHabit(trimmed);
    setName('');
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
          <BrandHeader isUnlimited={isUnlimited} />

          <View style={styles.intro}>
            <Text style={styles.eyebrow}>A KINDER WAY TO BUILD CONSISTENCY</Text>
            <Text style={styles.title} accessibilityRole="header">
              Progress, not perfection.
            </Text>
            <Text style={styles.lede}>
              Your score reflects how often you show up lately. Recent days matter more, and one missed day never
              resets your progress.
            </Text>
          </View>

          <View style={styles.overview}>
            <View style={styles.overviewHeading}>
              <View>
                <Text style={[styles.eyebrow, styles.eyebrowTight]}>YOUR OVERVIEW</Text>
                <Text style={styles.h2}>Your journey</Text>
              </View>
              <View style={styles.headingRight}>
                <Text style={styles.dateLabel}>{todayLabel}</Text>
                {!isUnlimited && (
                  <Text style={styles.usage}>
                    {Math.min(habits.length, FREE_HABIT_LIMIT)} of {FREE_HABIT_LIMIT} free habits
                  </Text>
                )}
              </View>
            </View>

            <View style={styles.list}>
              {habits.map((habit) => (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  onToggleDay={(day) => toggleDay(habit.id, day)}
                  onRemove={() => confirmRemove(habit, () => removeHabit(habit.id))}
                />
              ))}
            </View>

            {canAdd ? (
              <View style={styles.addForm}>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  onSubmitEditing={submit}
                  maxLength={48}
                  placeholder="Add a habit to focus on…"
                  placeholderTextColor={colors.faint}
                  accessibilityLabel="New habit name"
                  returnKeyType="done"
                  autoComplete="off"
                  style={styles.input}
                />
                <Pressable
                  accessibilityRole="button"
                  onPress={submit}
                  style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}>
                  <Text style={styles.addButtonText}>＋ Add habit</Text>
                </Pressable>
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityHint="Opens the one-time unlock"
                onPress={() => router.push('/unlock')}
                style={({ pressed }) => [styles.limitCard, pressed && styles.pressed]}>
                <View style={styles.limitIcon}>
                  <Text style={styles.limitIconText}>∞</Text>
                </View>
                <View style={styles.flex}>
                  <Text style={styles.limitTitle}>You’re tracking {FREE_HABIT_LIMIT} habits — the free limit.</Text>
                  <Text style={styles.limitText}>Unlock unlimited habits with a single, one-time purchase.</Text>
                </View>
                <Text style={styles.limitArrow}>→</Text>
              </Pressable>
            )}

            {loaded && habits.length === 0 && (
              <Text style={styles.empty}>Start with one small thing you’d like to do more often.</Text>
            )}
          </View>

          <View style={styles.how}>
            <View style={styles.howIcon}>
              <Text style={styles.howIconText}>↗</Text>
            </View>
            <View style={styles.flex}>
              <Text style={styles.howTitle}>A score that understands real life</Text>
              <Text style={styles.howText}>
                Each day has a weight of <Text style={styles.code}>1 ÷ (1 + days ago)</Text>. We divide the weighted
                days you completed by the total weight of all days since you started, so recent effort counts more
                while older days still matter.
              </Text>
            </View>
          </View>

          <Text style={styles.footer}>Made for steady progress · Stored only on this device</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.paper },
  flex: { flex: 1 },
  page: { width: '100%', maxWidth: 920, alignSelf: 'center', paddingHorizontal: 18, paddingTop: 16, paddingBottom: 32 },
  intro: { maxWidth: 620, alignSelf: 'center', alignItems: 'center', marginTop: 48, marginBottom: 34 },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 1.6, color: colors.green, marginBottom: 12, textAlign: 'center' },
  eyebrowTight: { marginBottom: 6, textAlign: 'left' },
  title: { fontSize: 38, lineHeight: 42, fontWeight: '800', letterSpacing: -1.6, color: colors.ink, textAlign: 'center', marginBottom: 14 },
  lede: { fontSize: 15, lineHeight: 24, color: colors.muted, textAlign: 'center', maxWidth: 520 },
  overview: { backgroundColor: colors.card, borderWidth: 1, borderColor: '#EEECE5', borderRadius: 18, padding: 18, paddingTop: 22, shadowColor: '#26372B', shadowOpacity: 0.06, shadowRadius: 24, shadowOffset: { width: 0, height: 12 }, elevation: 2 },
  overviewHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 18 },
  headingRight: { alignItems: 'flex-end', gap: 3 },
  h2: { fontSize: 19, fontWeight: '700', letterSpacing: -0.5, color: colors.ink },
  dateLabel: { fontSize: 12, color: colors.muted },
  usage: { fontSize: 11, color: colors.green, fontWeight: '600' },
  list: { gap: 11 },
  addForm: { flexDirection: 'row', gap: 9, marginTop: 16 },
  input: { flex: 1, minWidth: 0, borderWidth: 1, borderColor: colors.line, borderRadius: 9, backgroundColor: colors.white, paddingHorizontal: 13, paddingVertical: 12, fontSize: 14, color: colors.ink },
  addButton: { borderRadius: 9, backgroundColor: colors.green, paddingHorizontal: 14, justifyContent: 'center' },
  addButtonPressed: { backgroundColor: colors.greenDark },
  addButtonText: { color: colors.white, fontSize: 13, fontWeight: '600' },
  limitCard: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16, padding: 14, borderRadius: 12, backgroundColor: colors.mint, borderWidth: 1, borderColor: '#D5E3D7' },
  limitIcon: { width: 34, height: 34, borderRadius: 10, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  limitIconText: { color: colors.white, fontSize: 20, fontWeight: '700', marginTop: -2 },
  limitTitle: { fontSize: 13, fontWeight: '700', color: colors.ink },
  limitText: { fontSize: 12, color: colors.muted, marginTop: 3, lineHeight: 17 },
  limitArrow: { fontSize: 18, color: colors.greenDark },
  empty: { textAlign: 'center', color: colors.muted, fontSize: 13, paddingTop: 22, paddingBottom: 6 },
  how: { flexDirection: 'row', gap: 15, alignItems: 'flex-start', maxWidth: 620, alignSelf: 'center', marginTop: 30, marginBottom: 32, paddingHorizontal: 4 },
  howIcon: { width: 33, height: 33, borderRadius: 10, backgroundColor: '#E8ECE3', alignItems: 'center', justifyContent: 'center' },
  howIconText: { color: colors.green, fontSize: 18 },
  howTitle: { fontSize: 13, fontWeight: '700', color: colors.ink, marginBottom: 6 },
  howText: { fontSize: 12, lineHeight: 19, color: colors.muted },
  code: { fontSize: 11, color: colors.greenDark, backgroundColor: '#EAECE5', fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }) },
  footer: { textAlign: 'center', color: '#969991', fontSize: 10 },
  pressed: { opacity: 0.8 },
});
