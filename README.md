# DentalMatch Mobile & Web Starter

This project packages your DentalMatch React app (`src/App.jsx`) with Vite, Tailwind CSS, PWA mobile metadata, and Capacitor configuration so you can publish it to the web or wrap it as an iOS/Android app.

## 1. Run locally
```bash
npm install
npm run dev
```

## 2. Publish to the web (PWA)
Build the production bundle:
```bash
npm run build
```
Then deploy the `dist/` folder to **Vercel**, **Netlify**, or **Cloudflare Pages** (for example, `npx vercel --prod` or dragging `dist/` into Netlify Drop). On iPhone/Android, opening the published URL lets you tap **Add to Home Screen** to install it like a native app.

## 3. Build for iOS & Android (Capacitor)
Install the Capacitor platforms after `npm install` and `npm run build`:
```bash
npm install @capacitor/ios @capacitor/android
npx cap add ios
npx cap add android
npm run cap:sync
```
Then open the native projects:
- **iOS (macOS + Xcode required):** `npx cap open ios`
- **Android (Android Studio required):** `npx cap open android`
