# DentalMatch — get this to TestFlight without a Mac (Codemagic)

This folder is the fixed Capacitor copy (bundle ID `com.despia.dentalmatchllc`,
verified in the committed `ios/` Xcode project) plus a `codemagic.yaml`
that tells Codemagic's cloud Mac how to build it and upload it to TestFlight.

**Fixed Dec 11 evening:** the first version of `codemagic.yaml` in this
package was missing the steps that actually produce the app file — code
signing and the archive/build step — so a build from it would have
finished with no `.ipa` and nothing to upload. It now includes the full
chain (keychain, fetch/create signing files, `use-profiles`, build-number
bump, `build-ipa`), and the shared Xcode scheme (`App.xcscheme`) the
build needs is now in the project. No change to your three steps below.

## Cost

Codemagic's free plan includes **500 Mac mini M2 minutes a month**.
A build takes about 15–25 minutes, so it fits in the free tier. No card
needed to start. (After 500 minutes it is $0.095/minute.)

## What you do (three things, all in your own accounts)

### 1. Put this code on GitHub (free)

- Go to github.com → New repository → name it `dentalmatch-ios` → Private
  is fine → Create.
- On the repo page: **Add file → Upload files** and upload everything in
  this folder (all files, including `ios/` and `codemagic.yaml`).
  No git commands needed — the web upload works.
- Commit.

### 2. Create an App Store Connect API key (one time)

This is what lets Codemagic sign the app and upload it to TestFlight.
You do this yourself in Apple's site — never share the key file with
anyone, including Muse.

- App Store Connect → **Users and Access** → **Integrations** →
  **App Store Connect API** → **Generate API Key**.
- Name it `Codemagic`, give it the **Admin** role (App Manager also works).
- **Download the .p8 file immediately** — Apple only lets you download it
  once. Save it somewhere safe.
- Note the **Key ID** and the **Issuer ID** shown on that page.

### 3. Connect Codemagic and build

- Go to codemagic.io → sign up free (use **Continue with GitHub**).
- **Add application** → pick the `dentalmatch-ios` repo. Codemagic
  detects the Capacitor project and this `codemagic.yaml`.
- Add the App Store Connect integration: in Codemagic, go to
  **Integrations → App Store Connect** (or Teams → Integrations),
  paste the **Issuer ID**, **Key ID**, and the **.p8 file**, and name
  the integration exactly **`DentalMatch ASC`** (that name is what
  `codemagic.yaml` refers to).
- Open the app → **Start new build** → workflow **DentalMatch iOS
  TestFlight**. Wait about 15–25 minutes.
- When it succeeds, the build is uploaded to App Store Connect.
  Open App Store Connect → your app → **TestFlight**, wait for Apple
  processing (~10–20 min), then add yourself as an internal tester
  and install it from the TestFlight app on your iPhone.

## What Codemagic does for you (no Mac needed)

- **Signing:** Codemagic uses your App Store Connect API key to create
  (or fetch) the distribution certificate and provisioning profile
  automatically. You do **not** need to upload a `.p12` certificate
  yourself.
- **Build number:** the last TestFlight build was 10271657, and Apple
  rejects a lower build number for the same version. The workflow reads
  the latest build number from App Store Connect and bumps it by one,
  so the new build is accepted.
- **The app file:** the workflow archives the `App` scheme from
  `ios/App/App.xcworkspace` and builds the `.ipa`, then submits it to
  TestFlight.

## If the first build fails

Codemagic shows the log for the step that failed. The two usual fixes:
- Signing: the integration name must match `DentalMatch ASC` exactly, or
  edit that name in `codemagic.yaml` to match yours. The API key needs
  the Admin (or App Manager) role, or Codemagic cannot create the
  signing files.
- Version/build number: if App Store Connect rejects the build, the
  workflow already bumps the build number past the latest one — check
  the "Increment build number" step log first.

## Fallback you already have

Your current TestFlight build was made by Despia (WebToApp), which wraps
a website URL — website changes show up in that app with no rebuild, and
rebuilds are included in its plan. That path does not build this Capacitor
code; it wraps a hosted site instead. Use Codemagic first — it builds
this exact code.
