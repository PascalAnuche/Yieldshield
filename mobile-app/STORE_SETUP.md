# YieldShield — Store Build & Native Sign-In Setup

This is the exact path to a real, downloadable app (App Store + Play Store) with **native Google
and Apple sign-in working on both iOS and Android**. The code is already written for it; this guide
covers the accounts, credentials, and builds that turn it into an installable app.

> **Why not Expo Go?** Expo Go is a testing sandbox and is the *only* place Google sign-in is
> blocked. A **build** (preview or production) is the real app — Google and Apple work natively.
> You're on iPhone, so the iOS steps are called out first; Android is included so the Play Store
> build works too.

Identifiers already configured (do not change): bundle id / package = `com.yieldshield.app`.

---

## Phase A — Accounts (one-time)

| Account | Cost | Needed for | Link |
|---|---|---|---|
| **Expo** | Free | Cloud builds (EAS) | https://expo.dev/signup |
| **Apple Developer Program** | $99/year | App Store + "Sign in with Apple" | https://developer.apple.com/programs/enroll |
| **Google Play Console** | $25 once | Play Store | https://play.google.com/console/signup |

These are Apple's and Google's requirements for **every** app — unavoidable for publishing.
For testing on your **iPhone**, the Apple Developer account is required (Windows can't sign iOS
builds any other way). Android preview builds need **none** of the paid accounts.

---

## Phase B — EAS (build tooling)

In `mobile-app/`:

```bash
npm install --global eas-cli
eas login                # your Expo account
eas build:configure      # links the project to Expo (creates the project id)
```

`eas.json` already exists with `development`, `preview`, and `production` profiles.

---

## Phase C — Google OAuth client IDs (the native popup)

Create these in **Google Cloud Console → APIs & Services → Credentials** (same project as the
existing Web client `1029625720359-…`).

### iOS client ID
1. **Create Credentials → OAuth client ID → iOS**.
2. Bundle ID: `com.yieldshield.app`.
3. Google shows a **client ID** and an **iOS URL scheme** (the reversed client ID,
   `com.googleusercontent.apps.1029625720359-XXXX`).
4. Put the client ID in `.env`:
   ```
   EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=1029625720359-XXXX.apps.googleusercontent.com
   ```
5. Add the URL scheme to `app.json` under `"ios"` (replace with your reversed client ID):
   ```json
   "ios": {
     "bundleIdentifier": "com.yieldshield.app",
     "usesAppleSignIn": true,
     "supportsTablet": true,
     "infoPlist": {
       "CFBundleURLTypes": [
         { "CFBundleURLSchemes": ["com.googleusercontent.apps.1029625720359-XXXX"] }
       ]
     }
   }
   ```

### Android client ID
1. **Create Credentials → OAuth client ID → Android**.
2. Package name: `com.yieldshield.app`.
3. SHA-1 fingerprint: get it from EAS (it manages the signing key) —
   ```bash
   eas credentials            # Android → Keystore → shows SHA-1
   ```
   (or run one `eas build --profile preview --platform android` first; the keystore is created then.)
4. Put the client ID in `.env`:
   ```
   EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=1029625720359-YYYY.apps.googleusercontent.com
   ```

> The app reads these env vars automatically (`app/screens/auth/AuthScreen.tsx`). When they're
> present in a real build, the button runs the **real Google flow** instead of the Expo Go dev
> path. No other code changes needed.

### Google consent screen
Under **OAuth consent screen**, add your Gmail as a **Test user** (while the app is in "Testing"),
or publish the consent screen — otherwise Google shows "Access blocked".

---

## Phase D — Preview builds (test real sign-in on a device)

### iPhone (needs Apple Developer account)
```bash
eas build --profile preview --platform ios
```
EAS asks you to sign in with your Apple ID and handles certificates. When it finishes, install the
build on your iPhone from the EAS link (or via TestFlight). Real Google **and** Apple popups work.

### Android (free, no Mac, no accounts)
```bash
eas build --profile preview --platform android
```
Download the APK, install on any Android phone, test the real Google popup.

After changing `.env` or `app.json`, rebuild for the change to take effect (native config is
compiled into the build).

---

## Phase E — Publish to the stores

```bash
eas build --profile production --platform all
eas submit --profile production --platform ios       # App Store Connect
eas submit --profile production --platform android    # Play Console
```
Then complete the store listing (screenshots, description, privacy) and submit for review.

---

## Backend note

Sign-in, diagnoses, and data already run against the live cloud backend
(`https://yieldshield-api.onrender.com`, Supabase database) — production builds use the same URL,
so no change is needed. Before public launch, move off the free Render tier (it sleeps when idle)
and rotate the dev secrets (see `render.yaml` / `api/.env`).

## Still to polish before store review
- **App icon & splash image** — add real assets in `app.json` (`icon`, `splash.image`); currently
  only background colors are set.
- **Privacy policy URL** — both stores require a hosted privacy policy link.
- For an OS-native account-picker sheet (vs. the secure in-app browser), optionally swap to
  `@react-native-google-signin/google-signin` — a UX upgrade, not a requirement.
