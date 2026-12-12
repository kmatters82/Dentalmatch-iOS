# DentalMatch mobile app — what I checked and fixed (Dec 11, 2026)

Source: the `dentalmatch_mobile_app.zip` Kristina uploaded Dec 11. This folder is that
same code, with only the two bundle-ID fixes below. Nothing else was changed.

## Fixed in this copy

1. **`capacitor.config.json` — appId changed**
   - Was: `com.dentalmatch.app`
   - Now: `com.despia.dentalmatchllc` — matches the existing TestFlight app
     (App Store Connect ID 6819049742, build 10271657).
   - Building from the original zip for TestFlight would have created a
     second, mismatched app. This copy will not.
2. **`TESTFLIGHT.md` — prerequisite corrected** to the same bundle ID, with a
   note not to create a new App Store Connect record under the old ID.

## Verified by building it (Dec 11)

- `npm install` + `npm run build` succeed. Production bundle builds clean
  (Vite 5.4.21, React 18, Capacitor 6).
- **Shift link works in code:** Complete shift builds
  `https://dentalmatchllc.com/shift/<id>#shift=<encoded payload>` and the app
  reads `#shift=` on load and opens the receipt. Encode/decode, fee math
  (gross − 15%), lunch exclusion, and Central-time stamps are all in
  `src/App.jsx` (see `encodeShift` / `decodeShift` / `shiftTotals`).
- **Clock, lunch, and persistence are in the code:** clock in/out, lunch
  start/end, completed-shift totals, and state saved to localStorage
  (`dentalmatch-app-state-v1`), so a shift survives a reload.

## Still not done — do not mistake this for a launch-ready app

- **The link host does not serve this app yet.** `dentalmatchllc.com` is the
  marketing site, not this code, so a practice tapping
  `dentalmatchllc.com/shift/...` today gets nothing. The app has to be
  deployed at that address (or the link changed) before the link works
  outside the mockup. Text/email versions carry the full numbers, so the
  practice still gets the hours and pay that way.
- **No real Stripe or backend.** Pay, payouts, and bookings are sample
  screens and local state. Nothing here charges a card or pays a hygienist.
- **Sample name is hardcoded.** The receipt and the "signed in as" line say
  "Jordan M., RDH" — a sample hygienist, not Kristina. Before anyone real
  uses this, the name has to come from the signed-in account.
- **Sample shifts/dates are baked in** (Dec 4–15, 2026 practices and payouts
  in `src/App.jsx`). They are demo data, not live bookings.
- **No iOS project in the zip.** Still needs a Mac + Xcode:
  `npx cap add ios`, then archive and upload to TestFlight.

## How to use this copy

- To build for TestFlight: `npm install`, `npm run build`, `npx cap add ios`,
  `npm run ios:sync`, open in Xcode, check the Bundle Identifier reads
  `com.despia.dentalmatchllc`, archive and upload.
- To make the shift link work for real: deploy this build so
  `dentalmatchllc.com/shift/...` serves it, or change the link host in
  `src/App.jsx` (the `handleCompleteShift` link line) to wherever this app
  is actually hosted.
