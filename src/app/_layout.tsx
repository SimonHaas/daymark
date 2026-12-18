import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { brand } from '@/constants/brand';
import { HabitsProvider } from '@/services/habits';
import { PurchasesProvider } from '@/services/purchases';

void SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <PurchasesProvider>
        <HabitsProvider>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: brand.paper } }}>
            <Stack.Screen name="index" options={{ title: 'Daymark — Habit score' }} />
            <Stack.Screen name="unlock" options={{ presentation: 'modal', title: 'Daymark Unlimited' }} />
          </Stack>
        </HabitsProvider>
      </PurchasesProvider>
    </SafeAreaProvider>
  );
}
