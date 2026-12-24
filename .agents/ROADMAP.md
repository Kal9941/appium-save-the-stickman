# ROADMAP.md — Status, Backlog, Findings and the T Queue · appium-save-the-stickman

> **Updated:** 2026-12-24 · **How to read:** hot up to `<!-- end-hot -->` — §1 status, §2 backlog table, §3 operator decisions, §4 open findings. Cold: §6 `T-NNN` queue (from the app), §8 item bodies. History: `LOGS.md`.

## 1. Status
- **Phase:** running — framework built (`P0-01`, 2026-12-12); scenarios run on the operator's phone over USB with the immutable `T-NNN` APKs in `docs/apk/` since `T-001` (2026-12-13). The dedicated AVD (`P0-02`) is still pending, so `P0-01` stays open by its own criterion (§8).
- **89 scenarios** (1.1–1.3 · 2.1–2.11, 2.11 with 2 examples · 3.1–3.2 · 4.1–4.18 · 5.1–5.12 · 6.1–6.17 · 7.1–7.7 · 8.1–8.17, 8.16 with 2 examples) — same source as `PROJECT_CONTEXT.md` §1. Active `@wip`/`@skip`: none; all 89 signed off. <!-- R-COUNT -->
- **Device for now (operator, 2026-12-12):** the operator's phone over **USB** (`DEVICE_UDID=<usb-serial>`), installing the `T-NNN` APK from `docs/apk/` (`[R-APK]`), until the AVD (`P0-02`) exists.
- **Queues** (open or unacknowledged only; closed requests in `LOGS.md` §1):
  - `T-NNN` received (§6): `T-040` passed 2026-12-24, waiting for the app's Ack (three languages, weekly report limit)
  - `Q-NNN` sent (app §7): `Q-009` done, acknowledged 2026-12-24 (weekly report limit notice, `JF027`) · `S-NNN` sent (db §6): `S-008` done, acknowledged 2026-12-21; `S-011` done, acknowledged 2026-12-24 (3 a day `JF024`, 7 a week `JF027`).
- **Last commit:** 2026-12-24, `T-040` scenarios (6.17, 8.16, 8.17); before it `aa477c8`, daily report limit (6.16).
- **Repository:** branch `main`, first commit 2026-12-12 (framework + 9 scenarios + README); remote `origin` = github.com/Kal9941/appium-save-the-stickman (public; renamed from `appium-jogo-forca`).

---

## 2. Backlog
> ID prefix = priority (`P0` stability/infra · `P1` coverage · `P2` improvements). Body in §8. A delivered item becomes ≤ 3 lines in `LOGS.md` §2.

| ID | Item | Summary | Detail |
|---|---|---|---|
| P0-01 | Framework bootstrap | Built 2026-12-12; pending the first live run on the AVD with a real APK | §8 |
| P0-02 | Dedicated AVD | Emulator with BRT timezone and DNS; port 4723 | §8 |
| P1-02 | R2 coverage | account, nickname, Google sign-in, rankings, word of the day, reminder, deletion and privacy link covered; nickname prompt after the daily word (5.12) and the "no browser" notice (8.15) signed off 2026-12-23; left: only what waits for 2027-01-01 (§8) | §8 |
| P2-01 | Inventory generator | `npm run inventory` → `PROJECT_CONTEXT.md` §6 and README coverage | §8 |
| P2-02 | Appium showcase gaps (portfolio) | CI on an emulator, W3C Actions, background, parallel/cloud (failure video + logcat and the published Allure report done 2026-12-17; rotation and text input already in 6.x/4.10) | §8 |

---

## 3. Operator decisions
- 2026-12-24: nickname reports limited to **3 a day and 7 a week** (was 20 a day); asked with `S-011` (db) and `Q-009` (app). 6.16 green with the new daily limit; the weekly limit gets its own scenario with the app's `T-040`.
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
#### T-040 Three languages and the weekly report limit
- **ID:** `T-040`
- **Date / origin:** 2026-12-24 · app `R6-09` part 1 and `Q-009`/`B-017`, `73cbcdd`, PR #16, 0.11.0.1 (32).
- **What changed:**
  - Settings › "Aparência": new row "Idioma" (`settings_button_language`), below "Modo escuro". It opens the sheet `language_sheet` with `language_text_title`, `language_button_pt`, `language_button_en`, `language_button_es` and `language_button_close`. Tapping a language rebuilds the screen in it and the choice survives a restart. Tags do not change with the language; texts do.
  - Every text in English and Spanish; a phone in another language reads English. Portuguese texts are the same on a phone in Brasília's time; in another time zone the reset texts show the local hour ("Troca às 19:00.").
  - The 9:00 reminder follows the app's language.
  - `JF027`: notice "Você já fez muitas denúncias nesta semana. Tente na próxima." (info); nothing is hidden and the list stays.
  - Words stay in Portuguese in every language until part 2.
- **Impact on existing scenarios (texts unchanged in Portuguese):**
  - 8.1–8.15: one more row above notifications and account, so lower rows sit further down and may need a scroll on a small screen.
  - 6.16: same daily text (`JF024`), limit now 3 a day.
  - A language left by a scenario stays on the phone: put Portuguese back at the end, or every text check after it fails.
- **Validate:**
  - Run again: 1.1, 5.2, 5.8, 6.1, 6.16, 8.1, 8.2, 8.4, 8.5.
  - New: change to English and to Spanish in Settings, with Home, Game and Ranking titles in the language and still so after a restart; back to Portuguese.
  - New: change the language with a game open: same game, letters kept.
  - New: weekly limit next to 6.16 (`qa_seed_reports('week_limit')`).
  - Optional: phone in a language without texts and without Portuguese in its list → English (not checked by me).
- **Status:** passed on 2026-12-24 — A25 (USB), `T-040_20261224-1620.apk` (0.11.0.1): 1.1, 5.2, 5.8, 6.1, 6.16, 8.1, 8.2, 8.4, 8.5 green; new 6.17, 8.16 (English and Spanish), 8.17 green 2x, each check seen red once. 8.17 changes the language from outside the app (as the phone settings do), not through the sheet. Not validated: the optional phone in a language without texts, the 9:00 reminder in the language, the reset hour in another time zone.


## 8. Backlog item details

#### P0-01 Framework bootstrap
- WebdriverIO + `@wdio/cucumber-framework`, Appium 2 + UiAutomator2; `BasePage.byTag`; `errorHandler` with categories (`PROJECT_CONTEXT.md` §7); app reset per scenario; reports per `SESSION_LABEL`; `env.json` + `env.local.json`; docs lint script.
- 2026-12-12: built (WDIO 10, Appium 3.9 + UiAutomator2 8.7, ported from `appium-prime-visita-3`); `npm run db:check` green; 9 scenarios green 2x on the operator's phone (USB, installed app). **Done when:** a scenario runs green 2x on the AVD with a `docs/apk/` APK (then → `LOGS.md` §2). Not yet: HTML report and `npm run inventory` (`P2-01`). 2026-12-13/14: APK contract exercised on the phone (`T-001`…`T-006` APKs, SHA-256 checked, install in `onPrepare`); still pending on the AVD.

#### P0-02 Dedicated AVD
- `-timezone America/Sao_Paulo -dns-server 8.8.8.8,1.1.1.1`; the app's session never installs here.

#### P1-02 R2 coverage
- Waits for 2027-01-01: monthly turn card and monthly level (`T-023`). Manual by decision (§3): guest with points linking to Google (D-34). Not automatable: turn at 00:00 BRT (`T-009` item 6).
- Covered: map in `PROJECT_CONTEXT.md` §8.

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
