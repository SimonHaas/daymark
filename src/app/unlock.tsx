import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { brand as colors, FREE_HABIT_LIMIT } from '@/constants/brand';
import { usePurchases } from '@/services/purchases';

const PERKS = [
  ['∞', 'Unlimited habits', `Track as many habits as you like, not just ${FREE_HABIT_LIMIT}.`],
  ['✓', 'Pay once, keep it', 'A single purchase. No subscription, no renewals.'],
  ['●', 'Still private', 'Your habits stay on your device. The purchase only unlocks the limit.'],
] as const;

export default function UnlockScreen() {
  const router = useRouter();
  const { isUnlimited, storeAvailable, price, simulated, purchase, restore } = usePurchases();
  const [busy, setBusy] = useState<'buy' | 'restore' | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  function close() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  async function buy() {
    setBusy('buy');
    setMessage(null);
    try {
      const result = await purchase();
      if (result === 'unlocked') close();
      else if (result === 'unavailable') setMessage('The store isn’t available right now. Please try again later.');
    } catch {
      setMessage('The purchase didn’t go through. You haven’t been charged.');
    } finally {
      setBusy(null);
    }
  }

  async function restorePurchase() {
    setBusy('restore');
    setMessage(null);
    try {
      const owned = await restore();
      if (owned) close();
      else setMessage('No earlier purchase was found for this account.');
    } catch {
      setMessage('Purchases couldn’t be restored. Please try again later.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.page}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={close} hitSlop={10} style={styles.close}>
          <Text style={styles.closeText}>×</Text>
        </Pressable>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>∞</Text>
        </View>
        <Text style={styles.eyebrow}>DAYMARK UNLIMITED</Text>
        <Text style={styles.title} accessibilityRole="header">
          Room for every{'\n'}habit you care about.
        </Text>
        <Text style={styles.lede}>
          The free version tracks up to {FREE_HABIT_LIMIT} habits. Unlock unlimited habits with a one-time purchase.
        </Text>

        <View style={styles.perks}>
          {PERKS.map(([icon, title, text]) => (
            <View key={title} style={styles.perk}>
              <View style={styles.perkIcon}>
                <Text style={styles.perkIconText}>{icon}</Text>
              </View>
              <View style={styles.flex}>
                <Text style={styles.perkTitle}>{title}</Text>
                <Text style={styles.perkText}>{text}</Text>
              </View>
            </View>
          ))}
        </View>

        {isUnlimited ? (
          <View style={styles.owned}>
            <Text style={styles.ownedText}>✓ Daymark Unlimited is unlocked. Thank you!</Text>
          </View>
        ) : (
          <>
            <Pressable
              accessibilityRole="button"
              disabled={!storeAvailable || busy !== null}
              onPress={buy}
              style={({ pressed }) => [styles.buy, (!storeAvailable || busy) && styles.disabled, pressed && styles.buyPressed]}>
              {busy === 'buy' ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.buyText}>{price ? `Unlock for ${price}` : 'Unlock unlimited habits'}</Text>
              )}
            </Pressable>
            <Text style={styles.fine}>One-time payment · No subscription</Text>
            <Pressable
              accessibilityRole="button"
              disabled={!storeAvailable || busy !== null}
              onPress={restorePurchase}
              style={[styles.restore, !storeAvailable && styles.disabled]}>
              {busy === 'restore' ? (
                <ActivityIndicator color={colors.green} />
              ) : (
                <Text style={styles.restoreText}>Restore purchase</Text>
              )}
            </Pressable>
            {!storeAvailable && (
              <Text style={styles.message}>
                {Platform.OS === 'web'
                  ? 'Purchases aren’t set up for this website yet.'
                  : 'Connecting to the store… If this persists, check your connection.'}
              </Text>
            )}
            {simulated && <Text style={styles.dev}>Development build: no store key set, so the purchase is simulated.</Text>}
          </>
        )}
        {message && <Text style={styles.message}>{message}</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.paper },
  flex: { flex: 1 },
  page: { width: '100%', maxWidth: 520, alignSelf: 'center', paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40, alignItems: 'center' },
  close: { alignSelf: 'flex-end', width: 36, height: 36, borderRadius: 18, backgroundColor: '#ECEAE3', alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 22, color: colors.muted, marginTop: -2 },
  badge: { width: 64, height: 64, borderRadius: 20, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center', marginTop: 12, marginBottom: 20 },
  badgeText: { color: colors.white, fontSize: 36, fontWeight: '700', marginTop: -4 },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 1.6, color: colors.green, marginBottom: 10 },
  title: { fontSize: 30, lineHeight: 35, fontWeight: '800', letterSpacing: -1.2, color: colors.ink, textAlign: 'center', marginBottom: 12 },
  lede: { fontSize: 15, lineHeight: 23, color: colors.muted, textAlign: 'center' },
  perks: { alignSelf: 'stretch', gap: 10, marginTop: 28, marginBottom: 28 },
  perk: { flexDirection: 'row', gap: 12, alignItems: 'center', padding: 14, borderRadius: 13, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line },
  perkIcon: { width: 32, height: 32, borderRadius: 9, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  perkIconText: { color: colors.greenDark, fontSize: 16, fontWeight: '700' },
  perkTitle: { fontSize: 14, fontWeight: '700', color: colors.ink },
  perkText: { fontSize: 12, lineHeight: 17, color: colors.muted, marginTop: 2 },
  buy: { alignSelf: 'stretch', minHeight: 52, borderRadius: 12, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  buyPressed: { backgroundColor: colors.greenDark },
  buyText: { color: colors.white, fontSize: 16, fontWeight: '700' },
  disabled: { opacity: 0.5 },
  fine: { fontSize: 11, color: colors.muted, marginTop: 10 },
  restore: { marginTop: 18, minHeight: 24, justifyContent: 'center' },
  restoreText: { fontSize: 13, fontWeight: '600', color: colors.green },
  owned: { alignSelf: 'stretch', padding: 16, borderRadius: 12, backgroundColor: colors.mint },
  ownedText: { textAlign: 'center', fontSize: 14, fontWeight: '600', color: colors.greenDark },
  message: { marginTop: 16, fontSize: 12, lineHeight: 18, color: colors.danger, textAlign: 'center' },
  dev: { marginTop: 14, fontSize: 11, color: colors.faint, textAlign: 'center' },
});
