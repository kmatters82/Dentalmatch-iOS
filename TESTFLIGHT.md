# Publishing DentalMatch to TestFlight (iOS)

## Prerequisites
- A Mac with **Xcode** (latest version) and **CocoaPods** (`sudo gem install cocoapods` or `brew install cocoapods`)
- An **Apple Developer Program** membership ($99/year)
- An app record created in **App Store Connect** with Bundle ID `com.despia.dentalmatchllc` — this matches the existing TestFlight build (App Store Connect ID 6819049742, build 10271657). Do **not** create a new app record with `com.dentalmatch.app`; that was the old value in this zip and does not match the TestFlight app.

## Steps
1. **Install dependencies & build the React app:**
   ```bash
   npm install
   npm run build
   ```
2. **Generate the iOS Xcode project:**
   ```bash
   npx cap add ios
   npm run ios:sync
   ```
3. **Open in Xcode:**
   ```bash
   npm run ios:open
   ```
4. **Configure Signing & Capabilities in Xcode:**
   - Select the **App** target -> **Signing & Capabilities**.
   - Choose your **Team** (Apple Developer account) and verify the **Bundle Identifier** matches App Store Connect.
   - Set **Version** (e.g. `1.0.0`) and **Build** (e.g. `1`).
5. **Archive & Upload to TestFlight:**
   - In Xcode's top bar, set the destination to **Any iOS Device (arm64)**.
   - Click **Product -> Archive**.
   - When the Organizer window opens, click **Distribute App -> App Store Connect -> Upload**.
6. **Invite Testers:**
   - Open **App Store Connect -> TestFlight**; once Apple finishes processing the build (~10–20 minutes), add internal or external testers.
