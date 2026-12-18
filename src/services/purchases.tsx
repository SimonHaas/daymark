import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import Purchases, { PURCHASES_ERROR_CODE, type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';

/**
 * The one-time "Daymark Unlimited" unlock, sold through RevenueCat as a non-consumable product
 * (App Store, Google Play, and RevenueCat Web Billing on the web). Owning the `unlimited`
 * entitlement removes the free version's habit limit.
 */
export const ENTITLEMENT_ID = 'unlimited';

// Last known entitlement, so the unlock also works offline and on the first frame.
const CACHE_KEY = 'daymark.unlimited.v1';
// Development-only stand-in for a purchase when no RevenueCat key is set.
const DEV_UNLOCK_KEY = 'daymark.dev-unlock.v1';

function apiKey(): string | undefined {
  const key = Platform.select({
    ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
    android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
    web: process.env.EXPO_PUBLIC_REVENUECAT_WEB_KEY,
  });
  return key && !key.includes('your_public') ? key : undefined;
}

export type PurchaseResult = 'unlocked' | 'cancelled' | 'unavailable';

type PurchasesContextValue = {
  /** Whether the unlimited unlock is owned. */
  isUnlimited: boolean;
  /** Whether the store can be reached (a RevenueCat key is configured and an offering loaded). */
  storeAvailable: boolean;
  /** The localized price of the unlock, such as "€4.99", once loaded. */
  price: string | null;
  /** True in development builds without a RevenueCat key: purchases are simulated. */
  simulated: boolean;
  purchase: () => Promise<PurchaseResult>;
  restore: () => Promise<boolean>;
};

const PurchasesContext = createContext<PurchasesContextValue | null>(null);

let configured = false;

function hasEntitlement(info: CustomerInfo): boolean {
  return info.entitlements.active[ENTITLEMENT_ID] !== undefined;
}

export function PurchasesProvider({ children }: { children: ReactNode }) {
  const key = apiKey();
  const simulated = !key && __DEV__;
  const [isUnlimited, setIsUnlimited] = useState(false);
  const [unlockPackage, setUnlockPackage] = useState<PurchasesPackage | null>(null);

  const applyCustomerInfo = useCallback((info: CustomerInfo) => {
    const owned = hasEntitlement(info);
    setIsUnlimited(owned);
    void AsyncStorage.setItem(CACHE_KEY, owned ? '1' : '0');
  }, []);

  useEffect(() => {
    void AsyncStorage.getItem(simulated ? DEV_UNLOCK_KEY : CACHE_KEY).then((value) => {
      if (value === '1') setIsUnlimited(true);
    });
    if (!key) return;

    if (!configured) {
      Purchases.configure({ apiKey: key });
      configured = true;
    }
    Purchases.addCustomerInfoUpdateListener(applyCustomerInfo);
    Purchases.getCustomerInfo().then(applyCustomerInfo).catch(() => {});
    Purchases.getOfferings()
      .then((offerings) => {
        const current = offerings.current;
        setUnlockPackage(current?.lifetime ?? current?.availablePackages[0] ?? null);
      })
      .catch(() => setUnlockPackage(null));
    return () => {
      Purchases.removeCustomerInfoUpdateListener(applyCustomerInfo);
    };
  }, [key, simulated, applyCustomerInfo]);

  const purchase = useCallback(async (): Promise<PurchaseResult> => {
    if (simulated) {
      await AsyncStorage.setItem(DEV_UNLOCK_KEY, '1');
      setIsUnlimited(true);
      return 'unlocked';
    }
    if (!unlockPackage) return 'unavailable';
    try {
      const { customerInfo } = await Purchases.purchasePackage(unlockPackage);
      applyCustomerInfo(customerInfo);
      return hasEntitlement(customerInfo) ? 'unlocked' : 'unavailable';
    } catch (error) {
      const e = error as { userCancelled?: boolean; code?: string };
      if (e.userCancelled || e.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return 'cancelled';
      throw error;
    }
  }, [simulated, unlockPackage, applyCustomerInfo]);

  const restore = useCallback(async (): Promise<boolean> => {
    if (simulated) {
      return (await AsyncStorage.getItem(DEV_UNLOCK_KEY)) === '1';
    }
    if (!key) return false;
    const info = await Purchases.restorePurchases();
    applyCustomerInfo(info);
    return hasEntitlement(info);
  }, [simulated, key, applyCustomerInfo]);

  const value = useMemo<PurchasesContextValue>(
    () => ({
      isUnlimited,
      storeAvailable: simulated || unlockPackage !== null,
      price: unlockPackage?.product.priceString ?? null,
      simulated,
      purchase,
      restore,
    }),
    [isUnlimited, simulated, unlockPackage, purchase, restore],
  );

  return <PurchasesContext.Provider value={value}>{children}</PurchasesContext.Provider>;
}

export function usePurchases(): PurchasesContextValue {
  const value = useContext(PurchasesContext);
  if (!value) throw new Error('usePurchases must be used inside <PurchasesProvider>.');
  return value;
}
