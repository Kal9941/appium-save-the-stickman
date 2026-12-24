# LOGS.md — Validation and Delivery Changelog · appium-jogo-forca

> **Write-only:** never read at session start; look up by `Grep` of date, `T`/`A`/`Q`/`S`-NNN or scenario `N.M`. Writing rules in `AGENTS.md` §0.1 `[R-DOC]` and §6.2.
> **What goes where:** §1 = one line per event (validation, sign-off, revalidation, closed request, fix or rule change outside the backlog) · §2 = only delivered **backlog items** (≤ 3 lines; detail stays in the PR/commit) · §3 = undated or pre-ACF history. Every §1/§2 entry starts with `- YYYY-MM-DD`, newest first; lines ≤ 600 characters (the lint checks all of it).

## 1. Validations and increments
> One line per event, most recent first: `- <YYYY-MM-DD> (<session>) · <scenario/identifiers> · request · result`.
- 2026-12-24 (Appium) · T-040 (app) · passed: three languages and the weekly report limit (6.17, 8.16, 8.17); acknowledged by the app. Not validated: a phone in a language without texts, the 9:00 reminder in the language, the reset hour in another time zone.
- 2026-12-24 (Appium) · new 6.17, 8.16 (2 examples), 8.17 (signed off); 1.1, 5.2, 5.8, 6.1, 6.16, 8.1, 8.2, 8.4, 8.5 re-run · `T-040` (app), `Q-009` · passed on the A25 (USB, `T-040_20261224-1620.apk`); new ones green 2x, each seen red once with a temporary change. First attempt killed before any test: computer short of memory.
- 2026-12-24 (Appium) · S-011 (db) · done: report limits 3 a day (`JF024`) and 7 a week (`JF027`), both checked through the API with the QA account; acknowledged. 6.16 green once on the A25 with the new limit (`T-039_20261223-1904.apk`), after one red run while the app's session was using the phone.
- 2026-12-24 (Appium) · 6.16 · operator request (`JF024`) · signed off; 2 green isolated runs on the A25 (`T-039_20261223-1904.apk`), seen red once with a wrong expected text.
- 2026-12-24 (Appium) · S-010 (db) · done: `qa_seed_reports` state `limit`, checked through the API and in 6.16; acknowledged.
- 2026-12-23 (Appium) · T-039 (app) · passed: 4.10, 4.15–4.18, 6.1, 6.2, 6.10–6.15 on the A25 (`T-039_20261223-1904.apk`); acknowledged by the app. Not validated: daily report limit (`JF024`).
- 2026-12-23 (Appium) · 6.10–6.15 · `T-039` items 1–4, 6, 7 · signed off by the operator; 2 green isolated runs each; seen red once with a wrong expected value, except 6.13 (same row check as 6.10).
- 2026-12-23 (Appium) · 4.18 · `T-039` item 5 · signed off by the operator; the browser address helper is now shared with 8.11, re-run green once.
- 2026-12-23 (Appium) · S-009 (db) · done: `qa_seed_reports` called through the API with the QA account in the three states (6.10–6.15); acknowledged.
- 2026-12-23 (Appium - app) · new 2.9, 2.10, 2.11, 5.12 `@wip` · operator request · passed on the A25 (USB, `T-038_20261222-1705.apk`), each seen red once with a wrong expected value. 2.9 red once: race in `GamePage.guess`, fixed (one page source per poll), then green 3x.
- 2026-12-23 (Appium - app) · `wdio.shared.conf.js` · operator's OK · an error in `onPrepare` (APK, database) now stops the run; checked with a missing APK (exit 1, no scenario run) and 2.10 green.
- 2026-12-23 (Appium - app) · 2.9, 2.10, 2.11, 5.12, 8.15 · operator "aprovados" · signed off; `@wip` removed.
- 2026-12-23 (Appium - app) · new 8.15 `@wip`; 4.9, 4.11, 8.3 on the A25 (Google account added) · operator request · passed; 8.15 seen red once. 4.11 needed the first-time Google consent (operator's OK, `GOOGLE_CONSENT=1`), then 2x green.
- 2026-12-23 (Appium - app) · 2.2, 2.3, 2.6, 2.7, 4.2, 5.2–5.4, 5.8, 5.10, 5.11, 7.4–7.6 · operator's OK · re-run after the `GamePage.guess` fix: 14 passed on the A25 (`T-038_20261222-1705.apk`). Not re-run: 6.5, 6.7, 8.7, 8.8.
- 2026-12-23 (Appium - app) · `wdio.shared.conf.js`, `device.js` · operator request · `onComplete` stops `io.appium.settings`, whose location service stayed on after the runs.
- 2026-12-23 (acf) · `.agents/`, `AGENTS.md`, `.claude/settings.json`, CI · operator request · ACF v2.11.0: `check-tests.js` runs on CI as a warning, context warning above 200k tokens, root `AGENTS.md` that points to `.agents/`; no test changed.
- 2026-12-23 (readme) · `README.md` · operator request · `### 🧰 Appium Features in Use` inside the Executive Summary, same format as the sibling suites; rule in `AGENTS.md` §7.
- 2026-12-23 (acf) · `.agents/`, `README.md` · operator request · ACF v2.10.0: `R-COUNT` anchors in every line that states the test count, compared by the lint; 67 scenarios recounted in the `.feature` files, no difference.
- 2026-12-22 (acf) · `.agents/` · operator request · ACF v2.9.0: the lint requires a Reading map row for each cold section and counts `[HOT]` in backticks; guard, watcher and `pre-commit` fixes. Rows added to the Reading map: §4.x, §5, §7, §7.2.
- 2026-12-22 (Testes) · 8.11, 8.12, 8.13, 8.14 · operator "aprovados" · signed off; `@wip` removed.
- 2026-12-22 (Testes) · new 8.11–8.14 `@wip`; 8.1, 8.2, 8.4, 8.7, 8.9 re-run · `T-037`, `T-038` (app) · passed on the A25 (USB, `T-038_20261222-1705.apk`); new ones green 2x, 8.14 red on the `T-037` APK (no fix). "No browser" notice not tested. Archived from `ROADMAP.md` §6 after the app's Ack.
- 2026-12-22 (Testes) · `killApp` · 8.7 red once · Android started a service-only process 250 ms after `force-stop`; now waits only for the earlier pids. Re-run: 8.7 2x, 8.2, 8.14. Not re-run: the other dependents (`1.home`, `2.game`, `7.offline`, 8.5).
- 2026-12-22 (acf) · `.agents/`, `.github/` · operator request · ACF v2.8.0: merge policy `auto-on-green`, `main` only through squash PRs, commit messages checked on CI; folder renamed from `appium-jogo-forca` to `appium-save-the-stickman`, branch `master` to `main`.
- 2026-12-22 (acf) · `.agents/` · operator request · ACF v2.7.0: `ask-destructive.js` no longer asks when nothing is lost (temporary folders, build output, local database reset, text); `[R-DESTRUCT]` and `[R-QUEUE]` adjusted; docs lint green.
- 2026-12-21 (Testes) · `T-004` (app) · closed by the operator, passed partially: 1, 2, 5 green (4.5–4.8); 3–4 (D-34, guest with points) not tested by the suite, manual; archived from `ROADMAP.md` §6 after the app's Ack.
- 2026-12-21 (Testes) · 4.9, 8.3, 4.11 · `T-036` (app) · passed 3/3 on the R8 build (`T-035_20261221-2216.apk`, POCO X7 Pro, wifi adb); one-off reopen check: Google session restored; archived from `ROADMAP.md` §6 after the app's Ack.
- 2026-12-21 (Testes) · 6.6, 6.7, 6.8, 6.9 · operator "aprovo" · signed off; `@wip` removed.
- 2026-12-21 (Testes) · `T-036` (app) · blocked: no Google account on the A25; on the R8 build 8.3 green, 4.9 and 4.11 red by the "add an account" screen; operator to provide the account or the POCO.
- 2026-12-21 (Testes) · new 6.6–6.9 `@wip` · `T-034` (app), `S-008` (db `qa_seed_turns`) · turn card of a closed day/week green 2x on the A25 (`T-034_20261221-2219.apk`). Shared `expectHistory` fixed (row description on a child node): 6.5 depends on it: re-run once, green (operator OK). Not covered: week-first order (Monday), outside tap. Archived after the app's Ack.
- 2026-12-21 (Testes) · `A-007` · `Q-008` (app) done, acknowledged · `ranking_turn_text_position` is hidden from the tree on purpose; app inventory fixed, no APK; 6.6–6.9 keep asserting the position by `ranking_turn_text_place`.
- 2026-12-21 (Testes) · 1.1, 2.1, 7.3–7.7, 8.1, 8.7–8.10 · `T-035` (app) · passed 12/12 on the R8 build (`T-035_20261221-2216.apk`, A25, USB); 7.7, 8.7–8.10 needed a re-run (USB drop left the phone without network); 5.x cannot run on it (`run-as`); archived from `ROADMAP.md` §6 after the app's Ack.
- 2026-12-21 (Testes) · 1.1, 2.1, 8.1 · `T-033` (app) · smoke passed 1x each on the A25 (USB, `T-033_20261221-2003.apk`, `devDebug`; the minified release build not tested); archived from `ROADMAP.md` §6 after the app's Ack.
- 2026-12-21 (Testes) · 7.3 · `T-025` (app) · passed 2x isolated on the A25 (USB, `T-033_20261221-2003.apk`); with the 2026-12-18/20 regression (all green after re-runs) closes the D-54 screen scale request; archived from `ROADMAP.md` §6 after the app's Ack.
- 2026-12-21 (acf) · `.agents/` · operator request · ACF v2.6.0: new common rules (`[R-RESULT]`, `[R-TESTGUARD]`, `[R-DESTRUCT]`, `[R-REUSE]`, `[R-DEPS]`), profile rules revised, `guards/` added; docs lint green.
- 2026-12-21 (acf) · `.agents/` · operator request · ACF v2.5.0: linter and skills from the templates, new `[R-FRESH]`; docs lint green.
- 2026-12-21 (Testes) · 2.8, 8.9, 8.10 · operator "aprovados" · signed off; `@wip` removed.
- 2026-12-21 (Testes) · `T-032` (app) · passed: late 401 ignored, 8.9 3/3, 6.1 3/3, 2.8 2/3 (network, test fixed, then 2/2), 4.1; archived from `ROADMAP.md` §6 after the app's Ack.
- 2026-12-21 (Testes) · `T-031` (app) · passed: account/data deletion, 8.7–8.10, regression 4.1, 4.13, 4.14, 8.1–8.6; guest with points not covered (0 pts used); archived from `ROADMAP.md` §6 after the app's Ack.
- 2026-12-21 (Testes) · `T-026` (app) · passed: anti-farm text, 2.8; full regression 50/56 on 2026-12-18, the other six green later on USB; archived from `ROADMAP.md` §6 after the app's Ack.
- 2026-12-21 (Testes) · `A-006` · `Q-007` (app) done, acknowledged · closed on `T-032_20261221-1912.apk`: a late 401 of a replaced session is ignored (`stale_rejection ignored` in 6 green runs); 8.9 3/3, 6.1 3/3, 4.1 green.
- 2026-12-21 (Testes) · `S-007` (db) · done, acknowledged: `qa_recreate_account` gives a disposable signed-in account; new 8.10 `@wip` green 2x (`T-031` (2)).
- 2026-12-21 (Testes) · 2.8 · fix: a guess slower than the tap interval (2.2 s, network) left the game unfinished; an unfinished game is now replayed, up to 3; green 2x (`T-026`).
- 2026-12-21 (Testes) · 1.2, 1.3, 4.13, 4.14, 8.7, 8.8 · operator "aprovados" · signed off; `@wip` removed.
- 2026-12-21 (Testes) · `T-030` (app) · passed: forced update, new 1.2 and 1.3 (`@wip` until the operator's OK), 1.1, 7.1, 8.1; archived from `ROADMAP.md` §6 after the app's Ack.
- 2026-12-21 (Testes) · `T-029` (app) · passed: no email entry point, 4.13 and 4.14 (`@wip` until the operator's OK), 4.1, 5.5, 8.1, 8.3; archived from `ROADMAP.md` §6 after the app's Ack.
- 2026-12-21 (Testes) · `T-028` (app) · passed: Crashlytics diagnostics, smoke 1.1, 2.1, 6.1, 6.3, 8.1; archived from `ROADMAP.md` §6 after the app's Ack.
- 2026-12-21 (Testes) · `T-028`, `T-029`, `T-030` on `T-031_20261221-1808.apk` (POCO, USB) · passed: 1.1, 2.1, 4.1, 5.5, 6.1, 6.3, 7.1, 8.1, 8.3; 4.13, 4.14 2x; new 1.2, 1.3 `@wip` 2x. 7.3 green too (`T-025`/`T-026`; the A25 still to run).
- 2026-12-21 (Testes) · `T-031`, `T-026` · new 8.7, 8.8 green 2x; 8.9 red 3/3 and 2.8 green 1/3 by `A-006` (`Q-007`); 8.2, 8.4–8.6 green; signed-in deletion waits for `S-007`.
- 2026-12-21 (Testes) · 6.x, 5.x ranking entry · fix: `QaAccountService.markTurnsSeen` before opening the ranking, because the turn cards (D-46) cover it since the first closed period; only 6.1 re-run, dependents not run: 6.2, 6.4, 6.5 and the daily result → ranking scenario.
- 2026-12-20 (Teste) · `T-018` · — · archived from `ROADMAP.md` §6 (`[R-QUEUE]`): passed partially — (1) 4.13/4.14 and (6) regression passed 2026-12-18; (2)–(5) superseded by D-56 (email login hidden, `T-029`); acknowledged by the app 2026-12-20.
- 2026-12-20 (Teste) · `T-027` · — · archived from `ROADMAP.md` §6 (`[R-QUEUE]`): refused as superseded by D-56, acknowledged by the app 2026-12-20.
- 2026-12-20 (Teste) · `A-005` · `Q-006` (app) done · closed: guest email sign-up `unexpected_failure` was the cancelled Gmail used as `dev` Auth SMTP (`535 BadCredentials`); operator hid email login (D-56, 0.7.7.3), so no re-run; `T-027` refused as superseded (`T-029` checks the entry points are gone).
- 2026-12-20 (Teste) · `T-026` on USB (A25, `T-026_20261218-1625.apk`) · 4.13, 7.3–7.7 · 4.13, 7.4–7.7 green; 7.3 red on environment (Samsung system-update dialog over the Offline screen), re-run pending.
- 2026-12-20 · `T-021`, `T-022`, `T-023` · — · archived from `ROADMAP.md` §6 (`[R-QUEUE]`): acknowledged by the app 2026-12-20; results in the 2026-12-18 `T-021`–`T-023` line. Left: `T-021` (3) turn card (checkable since 2026-12-19), `T-023` (2)–(3) from 2027-01-01.
- 2026-12-18 (Testes) · `T-013`, `T-015`, `T-016`, `T-017`, `T-019`, `T-020`, `T-024` · — · archived from `ROADMAP.md` §6 (`[R-QUEUE]`): all passed and acknowledged by the app; results in the `T-NNN` entries of this section.
- 2026-12-18 (Testes) · 6.5 · operator "aprovado" · signed off; `@wip` removed. `T-023` (2)–(3): wait for 2027-01-01 (operator). Full regression on `T-026` approved.
- 2026-12-18 (Testes) · `T-024` · portrait only + keyboard row 0.7.4.2 · passed: 6.4 turned via system `user_rotation` (Appium rotation refused); `killApp` (`am force-stop` + `pidof`) replaces `terminateApp`, which kept reporting "still running".
- 2026-12-18 (Testes) · `T-021`–`T-023` · rankings Diário/Semanal/Mensal + history (6.x rewritten, new 6.5 `@wip` green 2x), Home layout, monthly level (inactive until 2027-01-01) · passed partially: turn card from 2026-12-19; `T-023` (2) to the operator.
- 2026-12-18 (Testes) · 4.15–4.17 · operator "aprovado" · signed off; `@wip` removed.
- 2026-12-18 (Testes) · `T-020` · nickname limit 0.7.2.1 (run on 0.7.3.1) · passed: 4.15–4.17 new `@wip` green 2x (db `S-005`, `S-006`); 4.10 4th attempt (operator): idle wait off around save + notice; tagged TextViews read by own text.
- 2026-12-18 (Testes) · 3.2 · operator "aprovado" · signed off; `@wip` removed.
- 2026-12-18 (Testes) · `T-019` · scoring help 0.7.1.1 · passed: 3.2 new `@wip` green 2x (`BasePage.descriptionOf`: Compose puts an icon button's description on the inner icon).
- 2026-12-18 (Testes) · `T-018` (6) · 3.x/4.x/5.x/6.x/8.x green on 0.7.1.1 incl. 4.11; adapted to 0.7.0.2 (`home_button_login`, password rule, account copy without "Google").
- 2026-12-18 (Testes) · 4.13, 4.14 · operator "aprovado" · signed off; `@wip` removed.
- 2026-12-18 (Testes) · `T-018` item 1 · 4.13, 4.14 new `@wip`, green 2x: eye state read from the toggle's description (`password` attribute stays true), one field error at a time, Samsung Pass save offer declined after a filled form.
- 2026-12-18 (Testes) · 5.9–5.11, 8.5, 8.6 · operator "aprovado" · signed off; `@wip` removed.
- 2026-12-18 (Testes) · `T-016` · app daily-word reminder 0.6.0.1 (on `T-018` 0.7.0.1) · passed: 5.9–5.11, 8.5, 8.6 new `@wip` green 2x; 4.x/5.x/8.x green 1x except 4.11 (Google consent pending on the new phone); 4.5, 4.6, 4.8, 5.5 updated to the T-018 texts.
- 2026-12-18 (Testes) · `A-004` / `Q-004` · reminder hint untagged in 0.6.x (8.5, `T-016`) · app tagged `settings_text_notify_hint` in 0.7.0.1; 8.5 reads it by id, green 2x on `T-018_20261217-2344.apk`; `A-004` closed, `Q-004` acknowledged.
- 2026-12-17 (Testes) · `T-017` / `Q-003` / `A-003` · app 0.6.1.1 scrolls the content to the hint card · passed: 7.3 green 2x on the A25, 2.x/3.x/7.x green 1x; `A-003` closed, `Q-003` acknowledged.
- 2026-12-17 (Testes) · 4.12 · operator "aprovado" · signed off; `@wip` removed.
- 2026-12-17 (Testes) · `T-015` · db `F-010` nickname filter · passed: 4.12 new green 2x on `T-014_20261215-0130.apk` (pinned, `APK=<file name>`) and 2x on `T-016`; 4.10 green 1x.
- 2026-12-17 (Testes) · regression 43 scenarios · operator approved (report publication) · 36 passed, 7 failed on the new Samsung A25 (`T-014`): 7.4, 7.6, 8.1 started offline after a radios scenario (fix: `restoreNetwork` waits for a validated network; green), 4.10 and 7.1 phone network timeouts (4.10 green on re-run), 4.11 Google first-time consent screen (device setup, operator), 7.3 hint card cut above the keyboard (`A-003` → `Q-003`).
- 2026-12-17 (Testes) · `P2-02` item 4 · operator · failure video + `logcat -s Forca` attached to Allure (`tests/support/evidence.js`); validated on the Samsung A25.
- 2026-12-15 (Testes) · `T-007`–`T-012`, `T-014` · — · archived from `ROADMAP.md` §6 (`[R-QUEUE]`): all passed and acknowledged by the app; results in the `T-NNN` entries of this section.
- 2026-12-15 (Testes) · 7.7 · operator "aprovado" · signed off; `@wip` removed.
- 2026-12-15 (Testes) · `T-014` · app review minors 0.5.1.1 · passed: 7.7 new (free hint double-tap guard) green 2x; 7.6 "Conexão disponível" and network proven by `dumpsys connectivity` (wifi did not rejoin, LTE drops ICMP), 7.3–7.6 green 2x, 7.1/7.2, 5.x, 6.x green 1x.
- 2026-12-15 (Testes) · 5.1, 5.3–5.8, 6.4, 7.3–7.6 · operator "aprovados" · signed off; `@wip` removed from all 12.
- 2026-12-15 (Testes) · `T-013`, db `S-003` · app R4-01 streak + weekly · passed: 6.4 (weekly tab, rotation), 5.7/5.8 (seeded streak, day-3 win +10 inside the total) after the db's QA helpers; streak absence in 5.1/5.3/5.5; green 2x on `T-013_20261214-2309.apk`. `S-003` acknowledged.
- 2026-12-15 (Testes) · `T-011`, `T-012` · app R3-01 offline practice, 150-word pack · passed: 7.3–7.6 new (radios off over USB, word read from the APK's pack), 7.1 footer updated; green 2x; 7.2, 2.4, 2.5 green 1x.
- 2026-12-15 (Testes) · `T-010` · app R2-05 daily polish · passed: 5.4 frame poll, 5.5 locked-card screenshot, 5.6 one `daily_status` per Home return (app log); 5.1–5.5, 8.4 re-run green.
- 2026-12-14 (Testes) · 4.10, 4.11, 5.1–5.5, 6.1–6.3, 8.4 · operator "aprovados" · signed off; `@wip` removed from all 11.
- 2026-12-14 (Testes) · `T-009` · app R2 plan 3 · passed: 5.1–5.5 new (daily finished by losing), green 2x on `T-009_20261214-1436.apk`; impacted regression only (operator): 1.1, 4.3–4.5, 4.7, 4.9, 6.3 fixed for the scrolling Home, green 1x.
- 2026-12-14 (Testes) · `T-007`, `T-008` · app nickname/ranking, version · passed: 4.10 green 2x on `T-008` (missing "Salvar" fixed by the app); 8.4, 4.11 (Google sign-in) new, green 2x; nickname `qa_teste_<6>`.
- 2026-12-14 (ACF 2.2.0) · `T-001`–`T-003`, `T-005`, `T-006`, findings `A-001`/`A-002` · — · archived from `ROADMAP.md` §6/§4 (`[R-QUEUE]`): all closed and acknowledged by the app; results in the `T-NNN` entries of this section.
- 2026-12-14 (Testes) · 4.1–4.9, 8.1–8.3 · operator "Aprovo os 12" (pre-commit) · signed off; `@wip` removed. ROADMAP §6 long app lines split into sub-items (wording unchanged), authorized by the operator.
- 2026-12-14 (Testes) · `A-002` → `Q-002` done · app · inventory §10.9 updated (row carries the dark state, switch visual only); no re-run needed (8.1/8.2 read the row); closed.
- 2026-12-14 (Testes) · `T-006` · app Google cancel log · items 1–2 passed: 4.9, 8.3 new `@wip`, green 2x on APK `T-006_20261214-0023.apk` (logcat read via Appium `getLogs`); R1 regression not run (operator's decision); closed passed.
- 2026-12-14 (Testes) · `T-005` · app Settings · items 1–5 passed: 8.1–8.2 new, 4.5–4.8 moved to Settings, `@wip`, green 2x (APKs `T-005`/`T-006`); `A-002` → `Q-002`; R1 regression not run (operator's decision); closed passed.
- 2026-12-13 (Testes) · `T-004` · app R2 plan 1 Task 3 · items 1, 2, 5 passed (4.5–4.8 `@wip`, green 2x on APK `T-004_20261213-2108.apk`); items 3–4 blocked (Google test user + deterministic guest points; operator: manual for now).
- 2026-12-13 (Testes) · `T-003` · app D-36 · passed: 4.1–4.4 written `@wip`, green 2x on APK `T-003_20261213-2048.apk`; R1 recheck 11/11 (approved regression); `QaAccountService` + `launchWithExtras` added.
- 2026-12-13 (Testes) · `A-001` → `S-002` · db · `dev` anonymous sign-in rate limit (30/h) broke 4 R1 re-runs; raised to 300/h; re-runs green, closed.
- 2026-12-13 (Testes) · `T-002` · app `[R-APKUPDATE]` · passed (docs only): rule acknowledged in `AGENTS.md` §9 `[R-APK]`; no scenario.
- 2026-12-13 (Testes) · 2.7, 7.2 · operator "aprovado" · signed off; `@wip` removed.
- 2026-12-13 (Testes) · `T-001` · app R1-07 · passed: APK `T-001_20261213-1922.apk`; items → 1.1, 3.1, 2.1, 2.2, 2.4/2.5, 2.7 (new), 2.3, 7.2 (new); new ones 2x isolated, all 11 green 1x on the APK; `apk.js` reads the `publish-apk.sh` MANIFEST block format.
- 2026-12-12 (bootstrap) · 1.1, 2.1–2.6, 3.1, 7.1 · operator "ok" · signed off; `@wip` removed from all 9.
- 2026-12-12 (bootstrap) · `Q-001` · app · refused: email test login is `P-06`, planned with R2-01; known-word scenarios wait for it or an operator decision.
- 2026-12-12 (bootstrap) · `S-001` done → `Q-001` · monitor · db delivered QA account + fixed words + `qa_reset_player`; unusable via the app (guest-only R1, no credentials in `env.local.json`) → `Q-001` (dev-only email sign-in hook) opened to the app.
- 2026-12-12 (bootstrap) · 1.1, 2.1–2.6, 3.1, 7.1 · operator ("test what was delivered") · 9 scenarios written `@wip`, each green 2x isolated on the operator's phone (USB, installed dev app, no traceable APK); `S-001` opened to the db.
- 2026-12-12 (bootstrap) · `P0-01` · operator · framework built from `appium-prime-visita-3` (wdio configs, support, `BasePage`, `SupabaseService`, `db:check`); db check green; no device run yet (no AVD, no APK).
- 2026-12-11 (setup) · `.agents/`, `.claude/skills/monitor-pedidos` · — · ACF 2.1.0 installed (QA profile) with the rules of `appium-prime-visita-3` adapted; queues `T-NNN` (received, §6), `Q-NNN` (to the app), `S-NNN` (to the db); stack WDIO + Cucumber.

## 2. Executive Delivery Log (most recent first)
> A delivered item becomes ≤ 3 lines here (date, commit, result, scenarios).
- 2026-12-24 · **P1-01** R1 coverage · 1.x–3.x signed off, the last ones (2.9–2.11) on 2026-12-23; accented reveal proven with Ã (2.10): no fixed word has Ç.
- 2026-12-24 · **P0-03** Test data request · fixed words and QA account (`S-001`), anonymous sign-in limit (`S-002`); in use since 2026-12-13, later data came through `S-003`–`S-009`.
- 2026-12-23 · **P1-03** R3 coverage · no-connection screen 7.1, 7.2 and offline practice 7.3–7.7, signed off on 2026-12-15; closed in the backlog cleanup.
- 2026-12-23 · **P0-04** Allure button in the README · one badge alone under the summary line; top-row badge and text link removed, the note on what is published moved to CI/CD.

## 3. Historical notes
