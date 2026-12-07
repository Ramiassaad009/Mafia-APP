# مافيا — Mafia party game (Android + iPhone)

Arabic party game. One phone creates the game, everyone else joins with a 4-digit code,
and each phone gets a secret role card (hold the card to reveal it).

* Mafia: شيخ المافيا · مافيا تسكيت · مافيا  (1 → شيخ, 2 → + تسكيت, 3 → + مافيا)
* Citizens: العمدة + الإسعاف (always), الولد الصالح + المحقق (optional), rest مواطن
* Host can be the narrator (sees every role + night order) or play as a normal player.
* Phones connect over the internet (Wi-Fi or mobile data). Any connection works —
  phones do NOT need to be on the same Wi-Fi.

Project layout: `www/` = the app, `resources/` = icon, `build-android.yml` = cloud build recipe.

---------------------------------------------------------------------
## A. Get the Android APK (free, ~10 min first time, no PC tools needed)

1. Create a free account at github.com.
2. Top-right **+** → **New repository** → name it `mafia` → choose **Public** → **Create repository**.
3. On the new repo page click **uploading an existing file**. Unzip `mafia-app.zip` on your
   computer, open the `mafia-app` folder, select everything inside it (www, resources,
   package.json, capacitor.config.json, README.md, build-android.yml) and drag it in.
   Click **Commit changes**.
4. Add the build recipe (GitHub hides folders starting with a dot, so create it by hand):
   **Add file → Create new file** → in the name box type exactly
   `.github/workflows/build-android.yml` → paste the full content of `build-android.yml`
   → **Commit changes**.
5. Open the **Actions** tab. The "Build Android APK" job starts by itself (≈5 min).
   Green tick = done. (If it didn't start: Actions → Build Android APK → **Run workflow**.)
6. Go to the repo's main page → **Releases** (right side) → newest release → **Mafia.apk**.
   That link is your download link.

## B. Share the APK with friends (Android)

* Send the **Releases link** (or the Mafia.apk file itself) on WhatsApp / Telegram / Nearby Share.
* On each phone: tap the file → Android asks to allow installing from this source
  (WhatsApp, Chrome, Files…) → **Settings → Allow** → back → **Install**.
* Google Play Protect may say "unknown app / unsafe" → **More details → Install anyway**.
  (Normal for apps not from the Play Store.)
* To update later: change files on GitHub → a new APK appears in Releases → install over the old one.

---------------------------------------------------------------------
## C. iPhone (iOS) — Apple's rules

Apple does not allow installing app files (like an APK) sent on WhatsApp. An iPhone app can
only reach other people's iPhones through Apple: **TestFlight** or the **App Store**, and both need
the **Apple Developer Program (US$99/year)**. Building also needs a **Mac with Xcode**
(or a cloud Mac service).

### C1. Build on a Mac
1. Install Xcode (Mac App Store) and Node.js 22 (nodejs.org).
2. In Terminal, inside the `mafia-app` folder:
   ```
   npm install
   npx cap add ios
   npx cap sync ios
   npx cap open ios
   ```
3. In Xcode: click **App** (left) → **Signing & Capabilities** → Team = your Apple ID.
   Set the app icon: Assets → AppIcon → drop `resources/icon-1024.png`.
   General → Deployment Info → iPhone Orientation: Portrait only.
4. Plug your iPhone in, select it at the top, press ▶ to test.
   (With a FREE Apple ID this works only on your own iPhone and expires after 7 days.)

### C2. Share with friends' iPhones (needs the US$99 membership)
1. Enroll at developer.apple.com/programs.
2. In App Store Connect → **My Apps → +** → new app with bundle id `com.mafiagame.lb`.
3. Xcode: device = **Any iOS Device** → **Product → Archive** → **Distribute App →
   App Store Connect → Upload**.
4. App Store Connect → your app → **TestFlight** → create an **External** group →
   add the build (first time Apple does a short review, usually ~1 day) →
   **Enable Public Link**.
5. Send the public link. Friends install **TestFlight** from the App Store, open the link,
   tap **Install**. (Builds last 90 days; upload a new one to refresh.)

---------------------------------------------------------------------
## How to play
1. Everyone opens the app and writes their name.
2. The host taps **إنشاء لعبة**, picks number of players, mafia (max 3), optional roles,
   and whether he is the narrator → **إنشاء**. A 4-digit code appears.
3. Others tap **انضمام للعبة** and type the code.
4. When the count is full the host taps **وزّع البطاقات**. Each player holds their card to see it.
   Mafia members also see who their teammates are.
5. **جولة جديدة** re-deals new roles to the same players. If someone's app closes, reopening it
   shows **رجوع للعبة**.

Tip: test it at home first in a 4-player game (min players is 4).

Role texts are in `www/app.js` (the ROLES block at the top) if you want to change the rules wording.
