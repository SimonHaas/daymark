# Daymark

Daymark is a local-first habit tracker for iOS, Android and the web, built with Expo. It gives each habit a consistency score from 0 to 100, with recent days weighted more heavily than older days. Habits are stored on the device (AsyncStorage, which is `localStorage` on the web) and are never sent to a server.

The free version tracks up to **3 habits**. **Daymark Unlimited**, a one-time purchase, removes the limit.

## Run locally

```bash
npm install
npx expo start
```

Press `w` for the web app. The iOS and Android apps include the native RevenueCat SDK, so they need a development build (`npx expo run:ios`, `npx expo run:android`, or an EAS `development` build) rather than Expo Go.

```bash
npm run typecheck
npm run lint
npm test          # score, date and free-limit logic (src/lib/habit-math.ts)
```

## How the score works

Each day has a weight of `1 ÷ (1 + days ago)`. The score is the weight of the completed days divided by the total weight of all days since the habit started. Today and yesterday can be checked off; older days are read-only. The logic lives in `src/lib/habit-math.ts`.

Habits use the storage key `daymark.habits.v1`, the same key as the original single-page browser version, so habits saved there appear unchanged in the web app served from the same origin.

## Free limit and the one-time unlock

- `FREE_HABIT_LIMIT` in `src/constants/brand.ts` sets the free limit (3). When it is reached, the add form is replaced by a card that opens `/unlock`. Habits are never hidden or deleted: an install that already has more habits keeps them all but cannot add more.
- Purchases go through [RevenueCat](https://www.revenuecat.com/) (`react-native-purchases`), which wraps StoreKit on iOS, Google Play Billing on Android, and RevenueCat Web Billing (Stripe) on the web. `src/services/purchases.tsx` holds the logic.
- `react-native-purchases` is pinned to version 11. Version 12 installs on iOS only through Swift Package Manager, which is still a preview in Expo SDK 58; with CocoaPods, iOS builds fail because its `PurchasesHybridCommon` 21.x pod isn't published to CocoaPods.
- Owning the entitlement **`unlimited`** unlocks the app. The last known state is cached on the device, so the unlock also works offline.
- In a development build without RevenueCat keys, the purchase is simulated so the flow can be tried out. A production build without a key shows the store as unavailable.

### Store setup

1. Create a **non-consumable** in-app product (for example `daymark_unlimited`) in App Store Connect and a one-time **in-app product** in Google Play Console. For the web, create a one-time product in RevenueCat Web Billing.
2. In RevenueCat, attach these products to an entitlement named `unlimited`, and add them as the **Lifetime** package of the current offering.
3. Copy `.env.example` to `.env.local` and fill in the public SDK keys (`EXPO_PUBLIC_REVENUECAT_IOS_KEY`, `…_ANDROID_KEY`, `…_WEB_KEY`). These are public keys meant for client apps; never use a RevenueCat secret key. For EAS builds, set the same variables as EAS environment variables.

On the web, RevenueCat identifies a buyer with an anonymous ID stored in the browser, so an unlock bought on the web stays with that browser.

## Build the apps (EAS)

The bundle identifier and Android package are `eu.simonhaas.daymark`. The app is linked to the Expo project `@simonhaas-team/daymark` (project ID in `app.json`). To build and submit:

```bash
eas build --profile production --platform all
eas submit --profile production
```

`.eas/workflows/create-production-builds.yml` runs both production builds as an EAS Workflow. App icons come from `assets/images/daymark-mark.svg`; re-render the PNGs with `node scripts/render-icons.cjs` (needs Playwright).

## Run the web app with Docker

The web app is a static export (`npx expo export --platform web`) served by nginx.

```bash
docker compose up --build -d
```

Open <http://localhost:8080>. To enable web purchases, set `EXPO_PUBLIC_REVENUECAT_WEB_KEY` in `.env.local` and pass it with `docker compose --env-file .env.local up --build -d`.

## Publish the container image

`.github/workflows/publish-image.yml` type-checks, lints and tests the app, then builds the image and publishes it to `ghcr.io` when code is pushed to `main` or `master`, or when a `v*` tag is pushed. Pull requests build the image without publishing it. To enable web purchases in the published image, set the `EXPO_PUBLIC_REVENUECAT_WEB_KEY` **Actions variable** under Settings → Secrets and variables → Actions → Variables.
