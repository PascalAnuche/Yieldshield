# Running the YieldShield app (preview)

The app runs through **Expo**, which gives you both targets from one command:

- **iPhone** — via the **Expo Go** app (scan a QR code)
- **Web** — in your browser (`react-native-web`)

A built-in **mock data layer** (`CONFIG.useMock = true` in `app/constants/CONFIG.ts`) makes every
screen tappable with sample data — no backend or database required. Set `useMock` to `false` to talk
to the real API.

## Start it

```bash
cd "app"
npm run start      # Expo dev server + QR code
# then, in the Expo CLI:
#   press  w   → open in the browser (web)
#   press  i   → iOS simulator (Mac only)
```

### On your iPhone (Expo Go)
1. Make sure your phone and computer are on the **same Wi-Fi network**.
2. Run `npm run start`.
3. Open the **Camera** app on the iPhone and scan the QR code in the terminal (or scan it from
   inside Expo Go). The app opens in Expo Go.

### In the browser
```bash
cd "app"
npm run web        # opens http://localhost:8081 (or the printed URL)
```

## What works in preview

- Onboarding → **Continue as guest** (or any phone/OTP — the mock accepts anything)
- **Diagnose**: pick a category, tap the camera tile (adds a sample photo), then **Diagnose Now**
- **Result**: confidence badge, alternatives, treatment/prevention steps, **Ask AI**
- **History**, **Chat** (mock assistant reply), **Profile**

Camera/keychain are stubbed for preview; the camera tile inserts a sample image so the flow
completes.

## Going live (real backend)

1. Set `useMock = false` in `app/constants/CONFIG.ts` and point `apiBaseUrl` at your API.
2. Start the backend: configure `.env`, run Postgres, `cd api && npm run migrate:up && npm run dev`.

## Troubleshooting

- **Metro can't find `@shared`** — the alias is wired in `babel.config.js` (module-resolver) and
  `metro.config.js` watches the workspace root. Restart with `npm run start -- --clear`.
- **SVG icons don't render on web** — clear the cache (`--clear`); `react-native-svg` is included
  for web support.
