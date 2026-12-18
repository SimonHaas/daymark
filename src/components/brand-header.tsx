import { StyleSheet, Text, View } from 'react-native';

import { brand as colors } from '@/constants/brand';

export function BrandHeader({ isUnlimited }: { isUnlimited: boolean }) {
  return (
    <View style={styles.topbar}>
      <View style={styles.brand} accessibilityRole="header">
        <View style={styles.mark}>
          <Text style={styles.markText}>d</Text>
        </View>
        <Text style={styles.name}>daymark</Text>
        {isUnlimited && (
          <View style={styles.pill}>
            <Text style={styles.pillText}>UNLIMITED</Text>
          </View>
        )}
      </View>
      <View style={styles.note}>
        <View style={styles.lock} />
        <Text style={styles.noteText}>Stays on this device</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { width: 31, height: 31, borderRadius: 10, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  markText: { color: colors.white, fontSize: 20, fontWeight: '700', marginTop: -2 },
  name: { fontWeight: '800', fontSize: 19, letterSpacing: -0.7, color: colors.ink },
  pill: { backgroundColor: colors.mint, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 3 },
  pillText: { fontSize: 9, fontWeight: '700', letterSpacing: 1, color: colors.greenDark },
  note: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  lock: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.green },
  noteText: { fontSize: 11, color: colors.muted },
});
