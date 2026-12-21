# LOGS.md — Validation and Delivery Changelog · appium-jogo-forca

> **Write-only:** never read at session start; look up by `Grep` of date, `T`/`A`/`Q`/`S`-NNN or scenario `N.M`. Writing rules in `AGENTS.md` §0.1 `[R-DOC]` and §6.2.
> **What goes where:** §1 = one line per event (validation, sign-off, revalidation, closed request, fix or rule change outside the backlog) · §2 = only delivered **backlog items** (≤ 3 lines; detail stays in the PR/commit) · §3 = undated or pre-ACF history. Every §1/§2 entry starts with `- YYYY-MM-DD`, newest first; lines ≤ 600 characters (the lint checks all of it).

## 1. Validations and increments
> One line per event, most recent first: `- <YYYY-MM-DD> (<session>) · <scenario/identifiers> · request · result`.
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

## 3. Historical notes
