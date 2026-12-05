# Aaj Kya Khaun?

An Android-first mobile app built with **React Native, Expo (SDK 58), Expo Router, and TypeScript** around one daily question:

> **"Abhi kya kha sakta hoon, aur kitna?"**

Designed for a **vegetarian, low-fat Apollo diet** with North Indian home food first, South Indian choices under **"Aaj South Indian?"**, simple Roman Hinglish labels, and chart measurements (**1 cup = 150 ml**, **1 glass = 200 ml**, cooked portions for rice, dal, sabzi, oats, and upma). Works **100% offline** with no login required.

---

## Features Implemented

- **7 Daily Local Reminders (`Asia/Kolkata` / IST)**:
  - Default times: `6:00 AM` (Morning), `8:30 AM` (Breakfast), `10:30 AM` (Mid-morning), `1:00 PM` (Lunch), `4:00 PM` (Evening snack), `8:00 PM` (Dinner), `9:00 PM` (Bedtime).
  - First complete option and exact portions are placed at the start of every notification body so truncated Android previews stay useful.
  - Daily rotation across approved options, avoiding yesterday's eaten option and avoiding today's Breakfast option first at Dinner.
  - Edit reminder time, toggle individual reminders on/off, and send immediate test notifications. Changing a time cancels and replaces the slot's existing notification without creating duplicates.
  - Tapping a notification (foreground, background, cold start, or an older notification later) opens that specific meal screen (`/meal/[slotId]`).
  - Displays actual permission status (`granted` / `denied` / `undetermined`) with a clear explanation and Android exact-alarm option.
- **Starter Menu & Meal Selection**:
  - **Home**: Next upcoming meal in `Asia/Kolkata`, prominent **"Kya kha sakta hoon?"** button, and all 7 meals for planning ahead.
  - **Meal Cards**: Clear visual badges for `Apollo Chart`, `Suggested Home-style`, `User Confirmed`, `Saath mein khaayein`, `Ek chunein`, and `South Indian`.
  - **Actions**: **"Aaj ye khaunga"** (select / change selection), **"Kha liya"** (mark eaten), Favourite (`♥`), and Hide (`eye-off`).
  - **Breakfast & Dinner Shared Pool**: Same approved chart pool + **"Portion confirm karna hai"** list (`Dry phulka with dal or sabzi`, `Besan chilla`, `Moong chilla`, `Poha`, `Namkeen daliya`, `Stuffed phulka`, `Oil-free dosa`) requiring user portion confirmation before appearing in meal suggestions.
  - **Mid-morning Mix & Match**: Choose 1 drink (`200 ml` diluted chaas, nimbu paani, tomato juice) + 1 snack (`1 cup` salad, `2` Marie/digestive biscuits).
  - **Lunch Presets + Plate Builder + Baaki Lunch Portions**: Preset thalis, interactive Grain + Dal + Sabzi builder, suggested `low-oil rajma` & `low-oil kala chana` review toggles, and visible `Baaki lunch portions` (`1 cup leafy sabzi`, `2–3 cups salad`, `1 cup plain dahi or chaas`, `100 g permitted fruit`, `1 cup clear vegetable soup`, `1 cup rasam`).
  - **Single-Option Slots**: `6:00 AM Morning` and `9:00 PM Bedtime` show `150 ml skimmed milk` plainly without invented variety.
  - **First-Launch Menu Review**: Guided 3-step onboarding to review starter options, toggle suggested North Indian variations, hide dislikes, confirm optional portions, and enable reminders.

---

## Development Setup

1. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
2. Run unit tests, TypeScript check, and Expo lint:
   ```bash
   npm test
   npm run typecheck
   npm run lint
   ```
3. Start Metro dev server:
   ```bash
   npx expo start
   ```

---

## Building the Standalone Android Test APK

1. Generate the Android native project via Continuous Native Generation:
   ```bash
   npx expo prebuild --platform android
   ```
2. Build the standalone release-bundled test APK (signed with the debug keystore so it installs directly on Android devices and works completely offline without Metro):
   ```powershell
   cd android
   .\gradlew.bat assembleRelease --no-daemon
   ```
3. Output APK path:
   ```text
   android/app/build/outputs/apk/release/app-release.apk
   ```

*(Alternatively, for cloud builds via EAS: `npx eas-cli@latest build --platform android --profile preview`)*

---

## Installing & Testing the APK on a Physical Android Phone

1. Enable **USB Debugging** on your Android phone (or copy `app-release.apk` to your phone and open it to install from unknown sources).
2. Install via ADB from your PC:
   ```bash
   adb install -r android/app/build/outputs/apk/release/app-release.apk
   ```
3. **Physical Device Checklist**:
   - Complete the 3-step **Menu Review & Setup** onboarding and tap **Reminders Enable Karein**.
   - Grant the Android **Notifications** permission (`POST_NOTIFICATIONS` on Android 13+) and optionally allow **Alarms & reminders** for exact-minute delivery on Android 14+.
   - Open **Reminders**, tap **Test Bhejein** on **Lunch**, verify the notification shows food + quantity (e.g., `2 phulke + 1 cup moong dal...`), and tap it from the notification shade (and again after swiping the app away from recents) to confirm it opens **Lunch**.
   - Change a reminder's time in **Reminders**, confirm the notification preview updates and only 1 reminder remains scheduled for that slot (`0 duplicates`), and verify scheduled alarms fire reliably at the configured `Asia/Kolkata` times while offline / Doze mode.
