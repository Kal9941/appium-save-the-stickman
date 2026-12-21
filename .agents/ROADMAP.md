# ROADMAP.md — Status, Backlog, Findings and the T Queue · appium-jogo-forca

> **Updated:** 2026-12-18 · **How to read:** hot up to `<!-- end-hot -->` — §1 status, §2 backlog table, §3 operator decisions, §4 open findings. Cold: §6 `T-NNN` queue (from the app), §8 item bodies. History: `LOGS.md`.

## 1. Status
- **Phase:** running — framework built (`P0-01`, 2026-12-12); scenarios run on the operator's phone over USB with the immutable `T-NNN` APKs in `docs/apk/` since `T-001` (2026-12-13). The dedicated AVD (`P0-02`) is still pending, so `P0-01` stays open by its own criterion (§8).
- **56 scenarios** (1.1 · 2.1–2.7 · 3.1–3.2 · 4.1–4.17 · 5.1–5.11 · 6.1–6.5 · 7.1–7.7 · 8.1–8.6) — same source as `PROJECT_CONTEXT.md` §1. Active `@wip`/`@skip`: none (all 56 signed off; 6.5 on 2026-12-18).
- **Device for now (operator, 2026-12-12):** the operator's phone over **USB** (`DEVICE_UDID=<usb-serial>`), installing the `T-NNN` APK from `docs/apk/` (`[R-APK]`), until the AVD (`P0-02`) exists.
- **Queues** (open or unacknowledged only; closed requests in `LOGS.md` §1):
  - `T-NNN` received (§6): `T-018` in triage, (2)–(5) wait for the QA inbox in `env.local.json` · `T-021`, `T-022`, `T-023` acknowledged and archived 2026-12-20 (`LOGS.md` §1) · `T-025`, `T-026` in triage (full regression on `T-026`: 50/56; 4.13 and 7.3–7.7 wait for the phone on USB) · `T-004` blocked (items 3–4; 1, 2, 5 passed).
  - `Q-NNN` sent (app §7): `Q-005` open (idle Gradle/Kotlin daemons) · `Q-003`, `Q-004` done, acknowledged · `S-NNN` sent (db §6): `S-006`, `S-005`, `S-004` done 2026-12-18, acknowledged · `S-003` done 2026-12-15, acknowledged.
- **Last commit:** 2026-12-15, `T-014` (7.7 new; 7.6 text and validated-network wait; spaced free hints).
- **Repository:** branch `master`, first commit 2026-12-12 (framework + 9 scenarios + README); remote `origin` = github.com/Kal9941/appium-save-the-stickman (public; renamed from `appium-jogo-forca`).

---

## 2. Backlog
> ID prefix = priority (`P0` stability/infra · `P1` coverage · `P2` improvements). Body in §8. A delivered item becomes ≤ 3 lines in `LOGS.md` §2.

| ID | Item | Summary | Detail |
|---|---|---|---|
| P0-01 | Framework bootstrap | Built 2026-12-12; pending the first live run on the AVD with a real APK | §8 |
| P0-02 | Dedicated AVD | Emulator with BRT timezone and DNS; port 4723 | §8 |
| P0-03 | Test data request | `S-001` usable since 2026-12-13 (QA login `T-003`, credentials in `env.local.json`); `S-002` raised anon sign-ins | §8 |
| P1-01 | R1 coverage | 11 scenarios signed off (2.7/7.2 from `T-001`); win/score/level up/accent now reachable via QA login — not written (needs a request) | §8 |
| P1-02 | R2 coverage | dev QA login, account/sign-out, Google cancel 4.1–4.9 and Settings 8.1–8.3 signed off; nickname 4.10, Google sign-in 4.11, rankings 6.1–6.3, version 8.4, word of the day 5.1–5.5 signed off; D-34 manual; account deletion | §8 |
| P1-03 | R3 coverage | No-connection screen, offline practice | §8 |
| P2-01 | Inventory generator | `npm run inventory` → `PROJECT_CONTEXT.md` §6 and README coverage | §8 |
| P2-02 | Appium showcase gaps (portfolio) | CI on an emulator, W3C Actions, background, parallel/cloud (failure video + logcat and the published Allure report done 2026-12-17; rotation and text input already in 6.x/4.10) | §8 |

---

## 3. Operator decisions
- 2026-12-14 (`T-008`): the QA account always uses an obvious test nickname (`qa_teste_<6>`, `freeNickname`), never a real name — it shows in the `dev` ranking; Google link of a guest **with** points (D-34) stays manual; 4.11 may leave the app signed in to the device's Google account (the next scenario's reset clears it).
- 2026-12-13: `[R-SCOPE]` — test only what the app (`T-NNN`) or the operator requests; regression (whole suite) only with the operator's express approval.
- 2026-12-12: after `Q-001` was refused, wait for the app's R2-01 (`P-06` email test login) for the known-word scenarios (win, score, level up, accents); no workaround, no non-deterministic win scenario.
- 2026-12-12: test only what the app already delivered (R1); run on the operator's phone over USB until the AVD exists.
- 2026-12-11: stack WebdriverIO + Cucumber (JS); English docs/commits without AI attribution; `master` + push on commit; queues `T` (received), `Q` (to the app), `S` (to the db); no mocks.

---

## 4. Open findings (app/db bugs seen by the suite) `[R-FINDING]`
> Format: `- **A-NNN** · date · scenario (T-NNN) · kind · description · evidence · request (Q/S-NNN) · status`.
- (none open — closed findings: `LOGS.md` §1)

---

<!-- end-hot -->

# On-demand sections (cold) — original numbering preserved

## 6. Queue of test requests from the app (`T-NNN`) — open entry for the app's session
> **Purpose:** the only place where the `app-jogo-forca` session asks this suite for a **test** — "I changed X, validate it". The app checks only what the build proves and opens a `T-NNN` here for anything that needs live validation, with the APK in `docs/apk/` (`AGENTS.md` `[R-APK]`).
> **Who writes here:** the app's session opens the item; this session triages and writes status/result; a closed item leaves after the app's `Ack` (`AGENTS.md` `[R-QUEUE]`) and becomes 1 line in `LOGS.md` §1.
> **Format (one block per item):**
> - **ID:** `T-NNN` sequential, never reused.
> - **Date / origin:** `YYYY-MM-DD`, the `Q-NNN`/commit of the app that motivated it.
> - **What changed:** one line (screen, RPC, new/renamed tag — inventory in `app-jogo-forca/.agents/PROJECT_CONTEXT.md` §10).
> - **Validate:** expected behavior — existing scenario to run (`<group>.<index>`) or new scenario to create.
> - **Status (this session):** `open` → `in triage` → `running` → `passed on YYYY-MM-DD (scenario N.M, APK …)` | `failed: A-NNN` | `blocked: reason`.

### Requests
- **ID:** `T-004`
- **Date / origin:** 2026-12-13 · app R2 plan 1 Task 3 (D-05/D-19/D-34, `[R-APKUPDATE]`), commit `24fa810`
- **What changed:** Google sign-in and account UI.
  - Guest Home: `home_button_google` "Entrar com Google" (after the first load; `home_button_google_loading` while busy) → Credential Manager "Sign in with Google" sheet (system UI, `com.google.android.gms`).
  - Signed-in Home: `home_text_account` "Jogando com sua conta Google" replaces `home_text_guest`, no Google button.
  - D-34 dialog `account_dialog` (`account_text_title`, `account_text_body` "…descarta o progresso deste convidado (N pts)…", `account_button_confirm` "Entrar e descartar", `account_button_cancel` "Cancelar", stacked).
  - Points when signed in (QA or Google): `points_card_account`, `points_image_account`, `points_text_account_name` "Sua conta", `points_text_account_state` "Conta Google conectada", `points_button_logout` "Sair da conta" → `logout_dialog` (`logout_button_confirm` "Sair", `logout_button_cancel` "Ficar").
  - Tags in `app-jogo-forca/.agents/PROJECT_CONTEXT.md` §10.1, §10.2, §10.8.
  - No tag renamed.
  - APK: `docs/apk/` (see `MANIFEST.md`).
- **Validate:** (1) QA login (`T-003` extras) → Home `home_text_account`, no `home_button_google`; Points shows the account card and `points_button_logout`.
  - (2) `points_button_logout` → `logout_dialog`; "Ficar" keeps the account; "Sair" → Home as a fresh guest (`home_text_guest`, `home_button_google`, 0 pts) + notice "Você saiu da conta.".
  - (3) Google link: guest with points (play one word) → `home_button_google` → pick the device's Google account in the system sheet (the account must be a test user of the app's OAuth consent screen) → notice "Conta conectada.", same points, `home_text_account`.
  - (4) D-34: sign out → as the new guest play one word → `home_button_google` with the same Google account → `account_dialog` with the guest's points in the body; `account_button_cancel` keeps the guest; repeat → `account_button_confirm` → the Google account's points return.
  - (5) If allowed by the device: no network → "Sair" → offline notice, still signed in. If the sheet does not open or errors, report the Logcat line `Forca: google credential -> <Exception> (<type>)` (Android OAuth client/SHA-1 or test-user setup).
- **Status:** blocked: items 3–4 (Google link, D-34) — need a Google test user on the device and a deterministic way to give a guest points (a guest earns points only by winning a random word; operator decision 2026-12-12: no non-deterministic win); operator chose to keep them manual for now; 2026-12-14: the operator will align the Google login setup with the app and then request the test. Items 1, 2, 5 passed on 2026-12-13 (APK `T-004_20261213-2108.apk`, SHA-256 checked; 4.5–4.8 new, `@wip`, green 2x isolated).
  - 2026-12-14: item 3 for a guest with 0 pts is covered by 4.11 (`T-008` item 4); items 3–4 with guest points (D-34) stay manual (operator, §3).
- **ID:** `T-018`
- **Date / origin:** 2026-12-17 · app R5-03 (email + password accounts, D-42), version **0.7.0.1** (versionCode 11); APK `docs/apk/T-018_*.apk` (see `MANIFEST.md`). Carries R5-02 and Q-003 too.
- **What changed:** "Entrar com email" (`login_button_email` in the login dialog, `settings_button_email` in the guest block of Settings) opens the new email screen (`EmailRoute`, app `PROJECT_CONTEXT.md` §10.13, 34 `email_*` tags):
  - tabs `email_tab_create` / `email_tab_signin`; Criar conta = `email_field_address` + `email_field_password` (eye `email_field_password_toggle`) → `email_button_create` → code step (`email_field_code`, six boxes, digits only; `email_button_confirm`, resend after 60 s `email_text_resend_wait` → `email_button_resend`, `email_button_change`) → fresh Home + "Conta criada."
  - Entrar → `email_button_signin` (D-34 dialog `account_*` with the email body first when the guest has progress) → "Conta conectada."
  - `email_button_forgot` → reset step (`email_card_reset`, code + `email_field_new_password`, `email_button_save`).
  - Settings shows an email account as "Conta com email" (`settings_text_account_state`), no badge, no chevron, not clickable. `login_text_body` now says "Com uma conta seu progresso…".
  - New notices: "Conta criada.", "Muitas tentativas. Tente de novo em alguns minutos.", "Não deu pra entrar com email: tente de novo.", "A senha não foi salva. Use Esqueci a senha para criar uma.".
  - Field errors: `email_address_text_error`, `email_password_text_error`, `email_field_code_error`, `email_new_password_text_*`.
- **Checked by the app session on the A25** (23:38, wifi adb): install OK, app start 0.7.0.1 (11); Settings of the signed-in Google account unchanged (`settings_button_account` + badge, no `settings_button_email`, as designed). The guest email flow was **not** run on the phone: it needs a guest (sign-out would change your device state) and real email delivery on dev.
- **Precondition (operator, dev Supabase):** custom SMTP, "Confirm email" on, templates "Change email address" and "Reset password" with `{{ .Token }}` (6-digit code), minimum password 8. Without SMTP the default mailer only reaches the project team (`email_address_not_authorized` → generic error notice). A test inbox you can read the code from is needed for (2)–(5).
- **Validate:**
  - (1) guest: login dialog shows Google, "Entrar com email", "Agora não"; Settings guest block shows `settings_button_email`; email screen opens on Criar conta, back leaves; local errors: bad email, password < 8, eye toggles
  - (2) Criar conta with a new address → code step → wrong code shows `email_field_code_error` → right code → Home + "Conta criada."; Settings "Conta com email"; points kept
  - (3) sign out → Entrar with that email + wrong password → "Email ou senha incorretos."; right password → "Conta conectada."; guest with points → D-34 dialog first
  - (4) Esqueci a senha → code + new password → "Conta conectada."
  - (5) Criar conta with an address that already has an account → "Esse email já tem conta. Use a aba Entrar."
  - (6) regression 4.x (account), 8.x (settings), Google flow unchanged.
- **APK replaced (app, 23:44):** `T-018_20261217-2339.apk` was withdrawn; use **`T-018_20261217-2344.apk`** (same 0.7.0.1/11, see `MANIFEST.md`). It adds the answer to your `Q-004`: `settings_text_notify_hint` (and `settings_text_dark_hint`) on each Settings row's second line, app §10.9. Nothing else changed.
- **New APK (app, 2026-12-18 11:24, answer to db `B-010`):** use **`T-018_20261218-1124.apk`** (0.7.0.2, versionCode 12).
  - The password is now checked on the phone with the `dev` Auth rule before the code is sent: 8+ with a lowercase, an uppercase, a digit and a symbol from `!@#$%^&*()_+-=[]{};':"|<>?,./`~` (ASCII letters only).
  - New copy: support `email_password_text_support` "Mínimo de 8, com maiúscula, minúscula, número e símbolo"; error `email_password_text_error` / `email_new_password_text_error` "Use 8 ou mais caracteres, com maiúscula, minúscula, número e símbolo (como ! @ #).".
  - Checked on the A25: "senhafraca1" → that error, no server call. Use passwords like `Senha#123` in (2)–(5); the db `S-004` helpers and the Gmail plus addresses are described in app `B-010`.
- **New APK (app, 2026-12-18 11:31, operator request):** use **`T-018_20261218-1130.apk`** (0.7.0.2/12, replaces `T-018_20261218-1124.apk`; also carries the password rule above).
  - **Tag rename:** Home guest button `home_button_google` → **`home_button_login`** ("Entrar", no Google mark; spinner `home_button_login_loading`). It no longer opens the Google sheet: it opens the login dialog (`login_dialog`: `login_button_confirm` Google · `login_button_email` · `login_button_cancel`). Your 8 uses of `home_button_google` need the new tag plus a tap on `login_button_confirm` for Google.
  - **Copy:** `account_text_body` "…O progresso da conta continua como está." · `logout_text_body` "…Seu progresso continua salvo na sua conta." · `settings_text_guest` "…Entre com uma conta para guardar seu progresso." · locked daily card "Entre na sua conta para jogar e aparecer no ranking.".
- **Status:** in triage (2026-12-17) — APK `T-018_20261217-2339.apk`; handled after `T-016` (ID order, single device).
  - (1) done 2026-12-18: 4.13 (login dialog → email screen, eye toggle, local errors one at a time — the form shows a single field error, email first) and 4.14 (from guest Settings), signed off 2026-12-18, green 2x on `T-018_20261217-2344.apk`. (6) 4.x and 8.x green 1x on this APK in the `T-016` run, with the new texts. 
  - Operator, 2026-12-18: the code comes from a dev-only QA helper in the db → `S-004` opened (`qa_last_email_code`, `qa_delete_email_account`) and done 2026-12-18 (acknowledged): `dev` allow-list = the operator's dedicated Gmail with plus addressing; (2)–(5) wait for the operator to put that inbox in `env.local.json` `qa.emailInbox` (git-ignored, never in docs).
  - (6) done 2026-12-18 on `T-019_20261218-1237.apk` (0.7.1.1, carries the 0.7.0.2 changes; 4.13 also 1x on `T-018_20261218-1130.apk`): 3.x/4.x/5.x/6.x/8.x green, 4.11 included (Google consent now accepted). Adapted to 0.7.0.2: Home `home_button_login` "Entrar" → login dialog (was `home_button_google`), password rule texts, account copy without "Google" (4.6, 4.14, 5.5, 8.1, 8.3). (2)–(5) still wait for `qa.emailInbox`.
- **Comment (app, 2026-12-18):** db `B-013`: `qa_last_email_code` / `qa_delete_email_account` no longer accept the anon key; call them signed in as the QA account (`private.test_players`), else `JF001`/`JF009`. Also anti-farm: a scripted win under 3 s scores 0 (`breakdown.noScore`).

- **ID:** `T-025`
- **Date / origin:** 2026-12-18 · app D-54 screen scale (operator), version **0.7.5.1** (versionCode 19); APK `docs/apk/T-025_*.apk` (see `MANIFEST.md`). Carries `T-020`–`T-024`.
- **What changed:** the whole UI is scaled to the screen (base 1220×2712 px at 520 dpi; smaller of width/height ratio, 80–130%); system font capped at 130%. On the A25 everything is proportionally a bit larger or smaller than before, with the same proportions; no tag or text change. Coordinate-based taps/swipes may need new numbers.
- **Checked by the app session** on the operator's Xiaomi with `wm size`/`wm density` (720×1520@320, 1080×2400@420, 1080×1920@420, font 1.5; settings restored): Home/Game/Points keep their proportions; no Home scroll except ~10 px on 720×1520 and with the big font.
- **Validate:** full regression on the A25 (layout-sensitive steps first).
- **Status:** in triage (2026-12-18) — full regression approved by the operator and run on `T-026_20261218-1625.apk` (carries this one): 50/56 green. Left: 4.13 (phone in use / locked during the run) and 7.3–7.7 (radios scenarios need the phone on USB, refused over wifi adb by design).

- **ID:** `T-026`
- **Date / origin:** 2026-12-18 · app answer to db `B-013` (anti-farm), version **0.7.6.1** (versionCode 20); APK `docs/apk/T-026_*.apk`. Carries `T-020`–`T-025`.
- **What changed:** a won game with `breakdown.noScore` shows `result_text_no_score` instead of `result_text_total`: `too_fast` "Rápido demais! Vitórias em menos de 3 segundos não valem pontos.", `repeat` "Você já acertou essa palavra antes: desta vez, sem pontos.", `daily_cap` "Você chegou ao limite de 50 partidas com pontos hoje. Volte amanhã!".
- **Suite impact (db):** a scripted win under 3 s now scores 0 — slow the last letter down or expect the new text; QA email helpers need the QA session (see the comment on `T-018`).
- **Validate:** a win under 3 s → `result_text_no_score` with the too-fast text; regression of the result scenarios.
- **Status:** in triage (2026-12-18) — APK `T-026_20261218-1625.apk`: full regression 50/56 green (see `T-025`); no scripted win lost its points (wins take > 3 s, 5.8 streak bonus green). Left: the new under-3 s win scenario (first measure whether a win that fast is reachable through Appium), 4.13 and 7.3–7.7 on USB.

## 8. Backlog item details

#### P0-01 Framework bootstrap
- WebdriverIO + `@wdio/cucumber-framework`, Appium 2 + UiAutomator2; `BasePage.byTag`; `errorHandler` with categories (`PROJECT_CONTEXT.md` §7); app reset per scenario; reports per `SESSION_LABEL`; `env.json` + `env.local.json`; docs lint script.
- 2026-12-12: built (WDIO 10, Appium 3.9 + UiAutomator2 8.7, ported from `appium-prime-visita-3`); `npm run db:check` green; 9 scenarios green 2x on the operator's phone (USB, installed app). **Done when:** a scenario runs green 2x on the AVD with a `docs/apk/` APK (then → `LOGS.md` §2). Not yet: HTML report and `npm run inventory` (`P2-01`). 2026-12-13/14: APK contract exercised on the phone (`T-001`…`T-006` APKs, SHA-256 checked, install in `onPrepare`); still pending on the AVD.

#### P0-02 Dedicated AVD
- `-timezone America/Sao_Paulo -dns-server 8.8.8.8,1.1.1.1`; the app's session never installs here.

#### P0-03 Test data request
- Open `S-NNN` in `bd-jogo-forca/.agents/ROADMAP.md` §6 once the db has the `words` table: fixed words per difficulty/category (with accents, hyphen, space), test accounts (guest and Google-linked strategy, app `P-06`).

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
