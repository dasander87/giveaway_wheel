# Giveaway Wheel Spinner

A standalone, responsive giveaway name wheel spinner built for PC and mobile—branded **Owned By GreyhoundPicking**. Designed to run completely offline as a single HTML file, installable PWA, or packaged Android APK via Capacitor.

## Features
- **Interactive Wheel Spinner:** Smooth spinning animations with customizable center spin button image (zoom and text-overlay toggles) and custom background images.
- **Last Man Standing Mode:** Automatically eliminate picked names with history restoration so you can undo or replay rounds.
- **Effects & Audio:** Built-in Web Audio pick sound effects, confetti, fireworks, and sad-face animations.
- **Built-in Help & Versioning:** Includes an in-app tutorial, version history, and branding modal.
- **Offline & Mobile Ready:** Export a self-contained offline HTML file, install as a PWA on Android, or compile into a native `.apk` with Capacitor.

## Running Locally
Because the app is self-contained with zero external dependencies, you can run it directly:
1. Open `wheel-spinner.html` in any modern web browser (PC or mobile).
2. *(Optional)* Serve locally for full PWA testing using any static server (e.g., VS Code Live Server or `npx serve .`).

## Building the Android APK (Capacitor)
If you want to package the app as an Android APK:

```powershell
# Install dependencies (first time only)
npm install

# Sync web assets to the Android project
npx cap sync android

# Open in Android Studio or build via Gradle
cd android
.\gradlew assembleDebug