# 🎯 Appium Hangman Suite — Android E2E for a Compose Game on a Real Supabase Backend

[![CI](https://img.shields.io/github/actions/workflow/status/Kal9941/appium-save-the-stickman/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/Kal9941/appium-save-the-stickman/actions/workflows/ci.yml)
![Appium](https://img.shields.io/badge/Appium-3.9-EA5906?style=for-the-badge&logo=appium&logoColor=white)
![WebdriverIO](https://img.shields.io/badge/WebdriverIO-10-EA5906?style=for-the-badge&logo=webdriverio&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Node%2018%2B-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Cucumber](https://img.shields.io/badge/Cucumber-BDD-23D96C?style=for-the-badge&logo=cucumber&logoColor=white)
![Supabase](https://img.shields.io/badge/Backend-real%20Supabase%20dev-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
[![AI Governance](https://img.shields.io/badge/AI%20Governance-ACF-blueviolet?style=for-the-badge)](#-ai-agent-governance-agents)

> **100 tests** · Android (UiAutomator2) · *Salve o Boneco*, a Kotlin + Jetpack Compose hangman game, driven end to end against its real Supabase `dev` database with no mocks — every expected text is computed from the live config tables at run time. <!-- R-COUNT -->

[![Allure Report](https://img.shields.io/badge/Allure%20report-view%20live%20%E2%86%92-FF6A00?style=for-the-badge)](https://kal9941.github.io/appium-save-the-stickman/)

---

## ⚡ Executive Summary

| Capability | Implementation | Result |
| :--- | :--- | :--- |
| **Stable Compose selectors** | `Modifier.testTag` exposed as `resource-id` (`testTagsAsResourceId`), read through `UiSelector().resourceId` | The app is located by id only — no XPath; text lookups only in the phone's browser (8.11) |
| **Real backend, no mocks** | `SupabaseService` checks the `dev` database (and anonymous sign-ins) before the run and reads `level_config`, `game_rules`, `difficulty_points`, `categories` | Level thresholds, hint cost, error count and the "how to earn points" text are asserted from live data, never from literals |
| **Oracle for a random word** | The server draws the word, so the game scenarios assert rules that hold for any word | 2.2: every guess is a hit XOR a miss; 2.3: misses = `max_errors` (5) and the revealed word contains every hit and none of the misses |
| **Hermetic state** | `mobile: clearApp` + relaunch before every scenario → a brand-new anonymous guest | Every scenario starts at level 1 with 0 points (asserted in 1.1, 2.1 and 3.1) |
| **Repeatability gate** | A new scenario runs 2× isolated before it counts | every scenario green twice on a real Android 16 device, each on the request's published APK (`T-001`…`T-006`, 2026-12-13/14) |
| **Traceable builds** | Only immutable `T-NNN_YYYYMMDD-HHmm.apk` builds, SHA-256 checked against `docs/apk/MANIFEST.md`, installed once per run | A build without a manifest line or with a different hash stops the run as `apk_missing` |
| **Failure triage** | 8-category classifier + auto-discovered categories; screenshot, UI dump, screen recording and the app's log per failure, attached to Allure | A timeout whose 48 KB dump held only system UI pointed to a locked screen, not to the app |
| **AI agent governance** | [Agents Context Framework](https://github.com/Kal9941/agents-context-framework) hot/cold memory in `.agents/` | Request queues with the app (`T`/`Q`) and the database (`S`) repositories, rules with stable anchors |

### 🧰 Appium Features in Use

Each feature below works inside a real scenario, run on a real Android phone against the published build. The last column names one scenario to open first.

| Area | Appium features | What the tests prove | See it in |
| :--- | :--- | :--- | :--- |
| 👆 **Gestures** | W3C Actions (`performActions`), `mobile: clickGesture`, `mobile: scrollGesture` | A win in under 3 seconds gives no points; a fast double tap on the free hint gives one hint, not two | [`2.game`](tests/features/2.game.feature) · *2.8 A win in under three seconds shows the too fast text and gives no points* |
| 🔎 **Locators** | `UiSelector` by `resourceId` and `childSelector`, element attributes (`enabled`, `checked`, `bounds`, `content-desc`) | Each guessed letter disables its key and either reveals letters or costs one error, whatever the word | [`2.game`](tests/features/2.game.feature) · *2.2 Each guessed letter disables its key and either reveals letters or costs one error* |
| 🔄 **App lifecycle** | `mobile: clearApp`, `mobile: activateApp`, `mobile: startActivity` with intent extras, `am force-stop` | Every scenario starts as a new guest, and a game survives the app being killed | [`2.game`](tests/features/2.game.feature) · *2.7 Killing the app mid-game and playing again resumes the same game* |
| 📡 **Network** | `mobile: shell`: firewall for one app, Wi-Fi and mobile data off, `dumpsys connectivity` | Practice works with no connection, and the word in progress is kept when the internet returns | [`7.offline`](tests/features/7.offline.feature) · *7.6 The connection returning mid practice keeps the word and the result offers playing for points* |
| 🔔 **Notifications & permissions** | `openNotifications`, `pm grant` and `pm revoke`, the system permission dialog | The daily reminder reaches the notification shade and opens the app; the permission is asked only once | [`5.daily`](tests/features/5.daily.feature) · *5.11 The notification permission is asked once, back home after the first finished word of the day* |
| 🧭 **Other apps** | `getCurrentPackage`, `back`, locators on system screens | The test follows the player out of the app, to the browser and the Google account sheet, and back | [`8.settings`](tests/features/8.settings.feature) · *8.11 A guest opens the privacy policy in the browser and comes back to the settings screen* |
| 🌗 **Device settings** | `cmd uimode night`, `settings put system user_rotation`, `dumpsys window`, `getWindowRect` | The status bar icons follow the app's theme, not the phone's; the app stays in portrait when the phone is turned | [`8.settings`](tests/features/8.settings.feature) · *8.14 The status bar icons follow the app's dark mode on a phone in dark mode* |
| 📜 **App logs** | `getLogs('logcat')`, `run-as` to read the app's own log file | What the screen does not show: Home reads the word of the day once, not twice | [`5.daily`](tests/features/5.daily.feature) · *5.6 Coming back to the home screen reads the word of the day once* |
| ⌨️ **Text & keyboard** | `setValue`, `isKeyboardShown`, `hideKeyboard`, driver setting `waitForIdleTimeout` | An invalid and a taken nickname are refused, each with its own message, and a free one is saved | [`4.account`](tests/features/4.account.feature) · *4.10 Choosing a nickname rejects an invalid and a taken name and saves a free one* |
| 🎥 **Failure evidence** | `startRecordingScreen`, `takeScreenshot`, `getPageSource`, `logcat` | A failed scenario keeps its video, screen tree and app log; a passed one keeps no video | [`evidence.js`](tests/support/evidence.js) |

**Three problems behind these tests**

* **A notice that was gone before Appium looked.** The app shows some messages for 3.5 seconds, but UiAutomator2 waits up to 10 seconds for the screen to be idle before each search. The suite turns that wait off while it reads the notice, then turns it back on → [`4.account.steps.js`](tests/steps/4.account.steps.js)
* **An offline phone that still said it was online.** Blocking only the app keeps Android reporting a working internet, and some screens read that report. Those scenarios turn the phone's Wi-Fi and mobile data off. In one full run, 3 scenarios started offline because Wi-Fi was still coming back, so the suite now waits until Android confirms the connection → [`device.js`](tests/support/device.js)
* **An app that came back right after being stopped.** Android started a background process of the app 250 ms after the stop, so waiting for "no process" failed. The suite now waits only for the processes that existed before the stop → [`appLifecycle.js`](tests/support/appLifecycle.js)

The first fix, in code:

```js
export async function noticeText(tag) {
  const page = new BasePage(driver)
  await driver.updateSettings({ waitForIdleTimeout: 0 })
  try {
    await page.waitForVisible(tag, 20000)
    return await page.labelOf(tag)
  } finally {
    await driver.updateSettings({ waitForIdleTimeout: 10000 })
  }
}
```

---

## 🔍 Code Tour

* **[wdio.shared.conf.js](wdio.shared.conf.js):** lifecycle — `onPrepare` (database check → APK select, hash check, install, data wipe verified), `beforeScenario` (clear app → launch with the first-game guide off, or on with `@guide` → wait for Home or Offline), `afterScenario` (failure artifacts, network, clock and phone dark mode always restored); every scenario is screen-recorded (`startRecordingScreen`), kept only on failure.
* **[tests/pages/GamePage.js](tests/pages/GamePage.js):** `guess(letter)` taps a key and waits for the server's answer — key disabled plus one error spent or letters revealed, or the end screen — and returns what changed; the steps decide the assertion.
* **[tests/steps/2.game.steps.js](tests/steps/2.game.steps.js):** the random-word oracle (hit XOR miss, loss check against the revealed word, accents normalized as the keyboard matches them).
* **[tests/pages/BasePage.js](tests/pages/BasePage.js):** `byTag`, `waitForVisible` (tolerant to duplicate ids during screen transitions), `labelOf` (Compose button text lives in an id-less child), `scrollUntilVisible` for `LazyColumn` rows.
* **[tests/services/SupabaseService.js](tests/services/SupabaseService.js):** read-only REST checks with the anon key — only what row-level security grants to `anon`.
* **[tests/support/apk.js](tests/support/apk.js):** APK naming contract with the app's repository, cumulative request ranges (`T-001..T-005+T-008`), manifest hash, `run-as` check that the app's storage is empty after install.
* **[tests/support/errorHandler.js](tests/support/errorHandler.js) + [failureArtifacts.js](tests/support/failureArtifacts.js):** classification, per-session `failures.jsonl`, `last-failure.log`, screenshot and `page-source.xml` with a too-small-dump warning. **[evidence.js](tests/support/evidence.js):** screen recording and `logcat -s Forca` from the scenario start, saved and attached to the Allure report on failure.
* **[tests/support/device.js](tests/support/device.js):** network and clock control that switches technique on a real phone (per-app firewall chain instead of turning Wi-Fi off, `cmd alarm set-time` instead of root `date`).

---

## 🏗️ Architecture

```mermaid
graph TD
    subgraph "Run lifecycle"
        CFG[wdio.android.conf.js] --> PREP[onPrepare: db check → APK select · SHA-256 · install · wipe]
        PREP --> BS[beforeScenario: clearApp → launch → Home / Offline]
        BS --> AS[afterScenario: artifacts · restore network / clock]
    end

    subgraph "Test layer"
        FEAT[features/*.feature] --> STEPS[steps: assertions]
        STEPS --> POM[Page Objects: Home · Game · Result · Points · Offline]
        POM --> BASE[BasePage: resource-id selectors]
        STEPS --> SVC[SupabaseService: read-only config tables]
    end

    subgraph "System under test"
        BASE -->|UiAutomator2| APP[Android app: Kotlin + Compose]
        APP -->|RPCs, RLS| DB[(Supabase dev)]
        SVC -->|REST, anon key| DB
    end

    subgraph "Failure observability"
        AS --> CLS[classifier: 8 categories + discovered]
        AS --> ART[tests/reports/SESSION_LABEL: jsonl · log · png · page-source.xml]
    end
```

The app, the database and this suite live in three repositories that talk through request queues in their `.agents/ROADMAP.md`: the app asks for a validation (`T-NNN`), the suite reports a finding (`A-NNN`) and asks the app for a fix (`Q-NNN`) or the database for test data (`S-NNN`).

---

## 🧪 Test Distribution

| Feature | Scope | Tests |
| :--- | :--- | :---: |
| `tests/features/1.home.feature` | new guest: title, guest label, level / points / points missing from `level_config`, entry buttons; forced update screen below, at and above the minimum version | 3 |
| `tests/features/2.game.feature` | new game (category, errors, hidden word, keyboard), hit XOR miss, loss with the revealed word, hint confirm / cancel, resume after leaving and after an app kill, a win under 3 s worth no points; on the fixed test words: win with the score breakdown and level up, accented letters revealed by the plain key, two hints at most on levels 4 and 5; words in the app's language (an open game keeps its own, the next one follows the switch, notice when there are no words); the guided first game: every step, losing and retrying, skipping, the welcome bonus once per player and kept when the connection drops | 20 |
| `tests/features/3.levels.feature` | every level with threshold, word mix and state; "how to earn points" from the rules; back to Home; the scoring help with its worked example and sections computed from the config | 2 |
| `tests/features/4.account.feature` | dev QA login and QA guest, account and sign-out (stay / sign out / offline), Google sheet cancel log, nickname rules and filter, Google sign-in, no email sign-in entry (email login hidden), one free nickname change then paid, first nickname choice, terms of use link | 18 |
| `tests/features/5.daily.feature` | word of the day: card available / in progress / done, daily game badge, lost and won daily result, guest lock, streak and its milestone bonus (seeded through a QA helper), one status read per return to Home (app debug log), the daily reminder (run on demand: shown, skipped when played, notification opens Home) and the notification permission asked once; a win without a nickname asks for one, then shows the position; one attempt a day even when the language changes | 13 |
| `tests/features/6.ranking.feature` | daily, weekly and monthly points ranking with the own row, quick tab switching, portrait when the phone is turned, guest login dialog, own history sheet, the result card of a closed day or week (texts, both buttons, system back, shown once, oldest first), hiding and reporting another player (masked row, cancel, offline, daily and weekly limits, under review) and a refused nickname | 17 |
| `tests/features/7.offline.feature` | no connection → offline screen on launch and on starting a game; connection back + retry; offline practice: free hints and their double-tap guard, win, loss and the connection returning mid word, the word read from the pack inside the APK under test (`@offline`, network always restored); practice in English and Spanish with that language's words | 9 |
| `tests/features/8.settings.feature` | dark mode saved across restarts, guest account section, Google sheet cancel, app version, daily reminder on/off for a signed-in player and none for guests, data deletion (keep, confirm, offline) and account deletion (dialog kept, and confirmed on a disposable account), privacy policy link opened in the browser and its warning on a phone with no browser (turned off for the scenario, then restored), status bar icons following the app theme, the app in English and Spanish (kept across restarts, same game when changed mid-game) | 18 |
| **Total** | **Home · Game · Points and levels · Account · Word of the day · Ranking · Offline · Settings** | **100** <!-- R-COUNT --> |

The scenario-by-scenario inventory and the coverage matrix live in [`.agents/PROJECT_CONTEXT.md`](.agents/PROJECT_CONTEXT.md).

---

## 🩺 Failure Diagnostics

Every failed scenario writes, under `tests/reports/<SESSION_LABEL>/` (one folder per run, so concurrent runs never collide):

| Artifact | Content |
| :--- | :--- |
| `last-failure.log` / `failures.log` | category, message, screenshot, page-source (size flagged when under 1.5 KB), logcat and video paths |
| `failures.jsonl` | one JSON record per failure of the run |
| `<scenario>.png` · `<scenario>.page-source.xml` | screenshot and UiAutomator2 tree at the moment of failure |
| `<scenario>.mp4` · `<scenario>.logcat.txt` | screen recording of the whole scenario and the app's own log (`logcat -s Forca`, one line per Supabase call) since it started; both also attached to the Allure result |
| `apk-used.json` | the build under test: name, requests covered, SHA-256, `versionName` |

`tests/reports/error-categories.json` keeps auto-discovered categories across runs: the same normalized error shape always gets the same name, and a shape that repeats is promoted to a rule. Diagnosis order: log → category → app log → dump → screenshot → video.

---

## ⚙️ Getting Started

**Prerequisites:** Node 18+, Android SDK platform-tools (`adb`), a device or emulator with USB debugging, Java 17+ for the Appium driver.

```bash
git clone https://github.com/Kal9941/appium-save-the-stickman.git
cd appium-save-the-stickman
npm ci
```

Create `env.local.json` (git-ignored) with the database the app points to:

```json
{ "supabase": { "url": "https://<project>.supabase.co", "anonKey": "<anon key>" } }
```

Drop the build under test in `docs/apk/` as `T-NNN_YYYYMMDD-HHmm.apk` with its SHA-256 line in `docs/apk/MANIFEST.md`.

| Command | What it does |
| :--- | :--- |
| `npm run db:check` | the database is reachable and anonymous sign-ins are on |
| `npm test` | the whole suite (one worker, one Appium session on port 4723) |
| `npm run test:spec -- tests/features/2.game.feature:20` | one scenario by line |
| `DEVICE_UDID=<serial> npm test` | run on another device without editing `env.json` |
| `APK=T-017 npm test` | the newest build that covers request `T-017` |
| `APK=T-014_20261215-0130.apk npm test` | pin one exact build (a request that names an older APK) |
| `APK_ALREADY_INSTALLED=1 npm test` | debug the suite against the installed app (result not traceable to a build) |
| `npm run report:allure:generate` · `report:allure:open` | Allure report from the accumulated results |
| `ALLURE_RESULTS_DIR=tests/reports/allure-publish/results npm test` → `npm run report:publish` | one run in its own results folder, then published to GitHub Pages (`gh-pages`): image/video attachments stripped, refused if any text holds an e-mail, a JWT or an `env.local.json` value; trends carried over (`--dry-run` builds without pushing) |
| `npm run docs:lint` | validate `.agents/` (hot/cold rules) |

---

## 🔄 CI/CD

The suite needs an Android device and the live `dev` database, so the scenarios run locally on a dedicated emulator or a USB device, and the last full run is the [published Allure report](https://kal9941.github.io/appium-save-the-stickman/), as-is (failures included) and text only: screenshots and videos stay local because they can show the device's accounts. [GitHub Actions](.github/workflows/ci.yml) checks everything that does not need a device on every push to `main` and every pull request: `npm ci` from the lockfile, a Cucumber dry-run that fails on any undefined or ambiguous step, `node --check` on every script and the `.agents` docs lint. A hosted emulator job is on the roadmap.

---

## 🤖 AI Agent Governance (`.agents/`)

AI coding agents work on this repository under the [Agents Context Framework](https://github.com/Kal9941/agents-context-framework): rules, system facts, backlog and history live in four files, each split into a hot part read at every session start and a cold part opened on demand.

| File | Holds |
| :--- | :--- |
| [`AGENTS.md`](.agents/AGENTS.md) | operating rules with stable anchors (`[R-*]`): test by id never by screenshot, no mocks, evidence before any fix, a diagnostic budget, 2× isolated runs |
| [`PROJECT_CONTEXT.md`](.agents/PROJECT_CONTEXT.md) | architecture, error categories, the scenario inventory and the coverage matrix |
| [`ROADMAP.md`](.agents/ROADMAP.md) | backlog (P0–P2), findings and the queue of test requests from the app |
| [`LOGS.md`](.agents/LOGS.md) | what was validated and delivered |

Session skills in `.agents/skills/`: `init-project-context`, `update-context`, `pre-commit`; `request-monitor` watches the request queues of the three repositories. `npm run docs:lint` checks the structure.

---

## 🔮 Roadmap

* [x] **Framework:** WebdriverIO + Cucumber + UiAutomator2, APK contract, classifier, real-database check.
* [x] **R1 coverage, first pass:** Home, Game (hit/miss, loss, hints, resume after leaving and after an app kill), Points and levels, Offline (on launch and on starting a game).
* [x] **R2 first pass:** dev QA login, Settings (dark mode, version), account and sign-out, Google sheet cancel log, Google sign-in, nickname, rankings, word of the day.
* [x] **Known-word scenarios:** win, score breakdown, level up, accented reveal, hint limit — through the QA login and the fixed database words (`S-001`).
* [ ] **Dedicated emulator** with São Paulo time zone and fixed DNS, then a hosted emulator CI job.
* [x] **R3 / R4 first pass:** offline practice (free hints, win, loss, connection back), weekly ranking, streak and the day-3 milestone bonus on a won word of the day.
* [x] **R2 / R6 coverage:** data and account deletion, daily reminder, forced update, privacy policy link.
* [x] **Showcase evidence:** every scenario screen-recorded, video + app logcat attached on failure; text-only Allure report published to GitHub Pages.

---

## 👤 Author

**Klismam Monteiro** — QA Automation Engineer
* **LinkedIn:** [klismam-monteiro](https://www.linkedin.com/in/klismam-monteiro-17bb37201)
* **GitHub:** [@Kal9941](https://github.com/Kal9941)
* **Email:** [klismammonteiro1994@gmail.com](mailto:klismammonteiro1994@gmail.com)

**License:** distributed under the MIT License — see [LICENSE](LICENSE).
