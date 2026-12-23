# ROADMAP.md — Status, Backlog, Findings and the T Queue · appium-save-the-stickman

> **Updated:** 2026-12-23 · **How to read:** hot up to `<!-- end-hot -->` — §1 status, §2 backlog table, §3 operator decisions, §4 open findings. Cold: §6 `T-NNN` queue (from the app), §8 item bodies. History: `LOGS.md`.

## 1. Status
- **Phase:** running — framework built (`P0-01`, 2026-12-12); scenarios run on the operator's phone over USB with the immutable `T-NNN` APKs in `docs/apk/` since `T-001` (2026-12-13). The dedicated AVD (`P0-02`) is still pending, so `P0-01` stays open by its own criterion (§8).
- **67 scenarios** (1.1–1.3 · 2.1–2.8 · 3.1–3.2 · 4.1–4.17 · 5.1–5.11 · 6.1–6.9 · 7.1–7.7 · 8.1–8.10) — same source as `PROJECT_CONTEXT.md` §1. Active `@wip`/`@skip`: none; all 67 signed off. <!-- R-COUNT -->
- **Device for now (operator, 2026-12-12):** the operator's phone over **USB** (`DEVICE_UDID=<usb-serial>`), installing the `T-NNN` APK from `docs/apk/` (`[R-APK]`), until the AVD (`P0-02`) exists.
- **Queues** (open or unacknowledged only; closed requests in `LOGS.md` §1):
  - `T-NNN` received (§6): none open
  - `Q-NNN` sent (app §7): `Q-008` done, acknowledged 2026-12-21 · `S-NNN` sent (db §6): `S-008` done, acknowledged 2026-12-21.
- **Last commit:** 2026-12-21, `T-036` (Google sign-in on the R8 build); before it `86a2ed7`, `T-025`, `T-033`–`T-035` (6.6–6.9 new).
- **Repository:** branch `main`, first commit 2026-12-12 (framework + 9 scenarios + README); remote `origin` = github.com/Kal9941/appium-save-the-stickman (public; renamed from `appium-jogo-forca`).

---

## 2. Backlog
> ID prefix = priority (`P0` stability/infra · `P1` coverage · `P2` improvements). Body in §8. A delivered item becomes ≤ 3 lines in `LOGS.md` §2.

| ID | Item | Summary | Detail |
|---|---|---|---|
| P0-01 | Framework bootstrap | Built 2026-12-12; pending the first live run on the AVD with a real APK | §8 |
| P0-02 | Dedicated AVD | Emulator with BRT timezone and DNS; port 4723 | §8 |
| P0-03 | Test data request | `S-001` usable since 2026-12-13 (QA login `T-003`, credentials in `env.local.json`); `S-002` raised anon sign-ins | §8 |
| P0-04 | Allure button in the README | portfolio standard (operator, 2026-12-23): one clickable badge to the live report, alone under the summary line | §8 |
| P1-01 | R1 coverage | 11 scenarios signed off (2.7/7.2 from `T-001`); win/score/level up/accent now reachable via QA login — not written (needs a request) | §8 |
| P1-02 | R2 coverage | dev QA login, account/sign-out, Google cancel 4.1–4.9 and Settings 8.1–8.3 signed off; nickname 4.10, Google sign-in 4.11, rankings 6.1–6.3, version 8.4, word of the day 5.1–5.5 signed off; D-34 manual; account deletion | §8 |
| P1-03 | R3 coverage | No-connection screen, offline practice | §8 |
| P2-01 | Inventory generator | `npm run inventory` → `PROJECT_CONTEXT.md` §6 and README coverage | §8 |
| P2-02 | Appium showcase gaps (portfolio) | CI on an emulator, W3C Actions, background, parallel/cloud (failure video + logcat and the published Allure report done 2026-12-17; rotation and text input already in 6.x/4.10) | §8 |

---

## 3. Operator decisions
- 2026-12-21: `T-004` closed; its items 3–4 (guest **with** points linking to Google, D-34 discard dialog) stay manual, outside the suite.
- 2026-12-14 (`T-008`): the QA account always uses an obvious test nickname (`qa_teste_<6>`, `freeNickname`), never a real name — it shows in the `dev` ranking; Google link of a guest **with** points (D-34) stays manual; 4.11 may leave the app signed in to the device's Google account (the next scenario's reset clears it).
- 2026-12-13: `[R-SCOPE]` — test only what the app (`T-NNN`) or the operator requests; regression (whole suite) only with the operator's express approval.
- 2026-12-12: after `Q-001` was refused, wait for the app's R2-01 (`P-06` email test login) for the known-word scenarios (win, score, level up, accents); no workaround, no non-deterministic win scenario.
- 2026-12-12: test only what the app already delivered (R1); run on the operator's phone over USB until the AVD exists.
- 2026-12-11: stack WebdriverIO + Cucumber (JS); English docs/commits without AI attribution; `main` through PRs (since 2026-12-22); queues `T` (received), `Q` (to the app), `S` (to the db); no mocks.

---

## 4. Open findings (app/db bugs seen by the suite) `[R-FINDING]`
> Format: `- **A-NNN** · date · scenario (T-NNN) · kind · description · evidence · request (Q/S-NNN) · status`.
- (none open — closed findings: `LOGS.md` §1)

---

<!-- end-hot -->

# On-demand sections (cold) — original numbering preserved

## 6. Queue of test requests from the app (`T-NNN`) — open entry for the app's session
> **Purpose:** the only place where the `app-save-the-stickman` session asks this suite for a **test** — "I changed X, validate it". The app checks only what the build proves and opens a `T-NNN` here for anything that needs live validation, with the APK in `docs/apk/` (`AGENTS.md` `[R-APK]`).
> **Who writes here:** the app's session opens the item; this session triages and writes status/result; a closed item leaves after the app's `Ack` (`AGENTS.md` `[R-QUEUE]`) and becomes 1 line in `LOGS.md` §1.
> **Format (one block per item):**
> - **ID:** `T-NNN` sequential, never reused.
> - **Date / origin:** `YYYY-MM-DD`, the `Q-NNN`/commit of the app that motivated it.
> - **What changed:** one line (screen, RPC, new/renamed tag — inventory in `app-save-the-stickman/.agents/PROJECT_CONTEXT.md` §10).
> - **Validate:** expected behavior — existing scenario to run (`<group>.<index>`) or new scenario to create.
> - **Status (this session):** `open` → `in triage` → `running` → `passed on YYYY-MM-DD (scenario N.M, APK …)` | `failed: A-NNN` | `blocked: reason`.

### Requests
(none open)

## 8. Backlog item details

#### P0-04 · Allure button in the README
- Request of the operator on 2026-12-23, from `cypress-bdd-suite` (PR #28), where the standard is live. The report itself is already published here: only the README changes.
- Do: put this line alone, right under the summary line (`> **N tests ...`) and before the first `---`; remove the `Allure-live report` badge from the top row and the `📊 Live Allure report` link; keep its note about what is published:
  `[![Allure Report](https://img.shields.io/badge/Allure%20report-view%20live%20%E2%86%92-FF6A00?style=for-the-badge)](https://kal9941.github.io/appium-save-the-stickman/)`
- Same size as the other badges, left aligned: a bigger centered button was refused by the operator.
- Done when: the button opens the live report from the README on GitHub, and `[R-README]` in `AGENTS.md`, if present, describes it.

#### P0-01 Framework bootstrap
- WebdriverIO + `@wdio/cucumber-framework`, Appium 2 + UiAutomator2; `BasePage.byTag`; `errorHandler` with categories (`PROJECT_CONTEXT.md` §7); app reset per scenario; reports per `SESSION_LABEL`; `env.json` + `env.local.json`; docs lint script.
- 2026-12-12: built (WDIO 10, Appium 3.9 + UiAutomator2 8.7, ported from `appium-prime-visita-3`); `npm run db:check` green; 9 scenarios green 2x on the operator's phone (USB, installed app). **Done when:** a scenario runs green 2x on the AVD with a `docs/apk/` APK (then → `LOGS.md` §2). Not yet: HTML report and `npm run inventory` (`P2-01`). 2026-12-13/14: APK contract exercised on the phone (`T-001`…`T-006` APKs, SHA-256 checked, install in `onPrepare`); still pending on the AVD.

#### P0-02 Dedicated AVD
- `-timezone America/Sao_Paulo -dns-server 8.8.8.8,1.1.1.1`; the app's session never installs here.

#### P0-03 Test data request
- Open `S-NNN` in `db-save-the-stickman/.agents/ROADMAP.md` §6 once the db has the `words` table: fixed words per difficulty/category (with accents, hyphen, space), test accounts (guest and Google-linked strategy, app `P-06`).

#### P1-01 R1 coverage
- Game: correct/wrong letter, accented reveal (C → Ç), 5 errors → loss, hints cost, category visible, resume after app kill; points and level thresholds.

#### P1-02 R2 coverage
- Login and guest linking, nickname rules, daily word once per day and turn at 00:00 BRT (`@clock`), daily/overall ranking, account deletion.

#### P1-03 R3 coverage
- No-connection screen with retry; offline practice without score.

#### P2-01 Inventory generator
- Generates §6 and README coverage from the `.feature` files.

#### P2-02 Appium showcase gaps (portfolio)
- Operator, 2026-12-14: the suite also shows recruiters Appium skills; resume later, in this order. Infra first (no new scenario), then real app behavior only (`[R-SCOPE]`: each scenario still needs an operator or `T-NNN` request).
1. CI: GitHub Actions job on an Android emulator (depends on `P0-02`), badge in the README.
2. ~~Allure report published~~ — done 2026-12-17: `npm run report:publish` (`scripts/publish-report.mjs`) → branch `gh-pages` → https://kal9941.github.io/appium-save-the-stickman/ (badge + link in the README); text only (operator: no screenshots/videos in public), privacy gate (e-mail, JWT, `env.local.json` values), trends carried over; first publication = the 2026-12-17 regression on `T-014` (36 passed, 7 failed, as run).
3. W3C Actions (`performActions`): long press, drag, multi-touch where the app has them.
4. ~~Failure evidence~~ — done 2026-12-17 (`tests/support/evidence.js`): every scenario recorded, video + `logcat -s Forca` since the scenario start kept and attached to Allure on failure; validated on the Samsung A25 (1.1 green, a throwaway failing scenario left `.mp4`, `.logcat.txt` and both Allure attachments).
5. `mobile: backgroundApp` (game resumes); orientation change already covered by 6.x (`setOrientation`).
6. ~~Text input~~ — already covered by the nickname 4.10 (`BasePage.type` → `setValue`).
7. Parallel / cloud devices (BrowserStack or Sauce Labs) — differentiator, has cost.
- Out on purpose: iOS (Android-only app), WebView/hybrid contexts (the app has none).
