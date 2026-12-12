# DentalMatch — TestFlight-ready package (Dec 11, 2026)

Source: the fixed copy Kristina approved Dec 11
(`dentalmatch-mobile-fixed-bundle-id.zip`). This package is that same code
**plus the generated iOS project**, so it is ready to open in Xcode.

## What is already done and verified

- `npm install` + `npm run build` succeed. Production bundle builds clean
  (Vite 5.4.21, React 18, Capacitor 6).
- iOS project scaffolded with `npx cap add ios`. Web assets are copied into
  `ios/App/App/public`.
- **Bundle ID verified in the Xcode project** (`ios/App/App.xcodeproj/
  project.pbxproj`, Debug and Release): `com.despia.dentalmatchllc` —
  matches the existing TestFlight app (App Store Connect ID 6819049742).
  This will update the same app, not create a second one.
- Shift-link, clock in/out, lunch break, and 15% fee code are all in
  `src/App.jsx` (see `WHAT-I-CHECKED.md` in this package).

## What still needs a Mac with Xcode (cannot be done from here)

- CocoaPods is not installed on the machine that built this package, so
  `pod install` was skipped. Run it on the Mac (see steps below).
- Archive and upload to App Store Connect must run in Xcode on a Mac.

## Mac steps

1. Unzip this package and open a terminal in the
   `dentalmatch-mobile-fixed` folder.
2. `npm install`
3. `npm run build`
4. `npm run ios:sync` (this runs `pod install` — CocoaPods required:
   `brew install cocoapods` if it is missing)
5. Open **`ios/App/App.xcworkspace`** in Xcode — the workspace, not the
   `.xcodeproj` file.
6. Select the **App** target → **Signing & Capabilities**. Choose your
   Apple Developer Team and confirm the Bundle Identifier reads
   `com.despia.dentalmatchllc`.
7. Check Version (1.0.0) and Build. If App Store Connect rejects the build
   number, raise it (the previous Despia build used a different numbering
   scheme).
8. Set the destination to **Any iOS Device (arm64)**, then
   **Product → Archive**. When Organizer opens:
   **Distribute App → App Store Connect → Upload**.
9. In App Store Connect → TestFlight, wait for processing (~10–20 min),
   then add testers.

## Still true from the earlier check

- No real Stripe or backend in this code — Pay, payouts, and bookings are
  sample screens and local state. Nothing charges a card or pays a hygienist.
- The receipt hardcodes the sample hygienist "Jordan M., RDH", not Kristina.
  Before real use, the name must come from the signed-in account.
- Sample shifts/dates are baked in (Dec 4–15, 2026). Demo data, not live
  bookings.
- The shift link (`dentalmatchllc.com/shift/...`) only opens the receipt
  once that address serves this app. The separate receipt page built Dec 11
  (`dentalmatch-shift-receipt`) is the fix for the website side.

## No-Mac path (Codemagic) — added Dec 11, 2026

If you have no Mac, use `CODEMAGIC.md` + `codemagic.yaml` in this same
package instead of the Mac steps above. The config builds the `.ipa` on
Codemagic's cloud Mac and uploads it to TestFlight. The Dec 11 evening
fix added the missing signing and archive steps and the shared `App`
scheme, and the workflow bumps the build number past 10271657.
