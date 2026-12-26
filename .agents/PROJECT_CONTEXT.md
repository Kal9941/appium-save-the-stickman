# PROJECT_CONTEXT.md — Master Architecture and Domain Context · appium-save-the-stickman

> **Updated:** 2026-12-25 · Working rules: `AGENTS.md` · Status, backlog, findings and the `T-NNN` queue: `ROADMAP.md` · History: `LOGS.md`.
> **How to read:** hot up to `<!-- end-hot -->` (§1–§5) plus §6.0 `[HOT]`; the rest is cold, opened on demand through the **Map** below. Numbering preserved.

## Reading map (on demand)
> **Hot** = §1–§5 + §6.0 (inventory index, `[HOT]`). **Cold** = §6.1+, §7, §8; open with `Grep` (scenario number, screen, tag).

| Section (cold) | What it answers | Read when |
|---|---|---|
| §6.1+ Scenario inventory | each scenario `<group>.<index>`, its tags, screens and app tags it touches | duplicates before creating; routing a `T-NNN`; impact of an app change |
| §7 Error categories | `errorHandler` categories and their first step | reading a failure log; adding a category |
| §8 Coverage matrix | app feature → scenario (`covered`/`pending`/`blocked`) | planning coverage (`[R-COVERAGE]`); a new app feature |

---

## 1. Overview and Canonical Count
End-to-end Appium suite of the Android hangman game `app-save-the-stickman`, against the real Supabase `dev` database `db-save-the-stickman`. This suite is who tests the app (app `[R-APPIUMREQ]`): the app requests validations with `T-NNN`; the suite reports findings (`A-NNN`) and requests fixes from the app (`Q-NNN`) and test data from the db (`S-NNN`).

| Feature | Scenarios | Scope | Notes |
|---|---|---|---|
| `1.home.feature` | 3 | Home (guest), forced update screen (1.2, 1.3) | `T-030`; dev extra `qa_min_version` |
| `2.game.feature` | 20 | Game, hints, loss, resume (back, app kill), win under 3 s without points (2.8), win with breakdown + level up (2.9), accented reveal (2.10), hint limit L4/L5 (2.11, 2 examples), words in the app's language (2.12 with 2 examples, 2.13; `@language`), guided first game and welcome bonus (2.14–2.18; `@guide`) | `T-026`, `T-041`, `T-042`; QA words `S-001` |
| `3.levels.feature` | 2 | Points and levels, scoring help (example and sections from the config) | `T-019` |
| `4.account.feature` | 18 | dev QA login / QA guest (D-36), account UI and sign-out (T-004), nickname, nickname filter, Google sign-in, no email entry point (D-56; 4.13/4.14), one free nickname change then paid, first nickname choice | `T-003`…`T-008`, `T-015`, `T-018`, `T-020`, `T-029`; needs `qa.*` in `env.local.json`; 4.8 `@offline` |
| `5.daily.feature` | 13 | Word of the day: card available / in progress / done, daily game badge, lost and won daily Result, guest lock, streak (0, seeded 2 → day-3 bonus), one `daily_status` per Home return, daily reminder (`qa_notify` shown / skipped, notification opens Home), notification permission asked once, nickname prompt after a win (5.12), one attempt whatever the language (5.13 `@language`) | `T-009`, `T-010`, `T-013`, `T-016`; QA word PORTA-RETRATO + `qa_seed_streak` (db `S-003`) |
| `6.ranking.feature` | 17 | Ranking: daily/weekly/monthly points with own row, quick tab switching, portrait when turned, guest login dialog, own history sheet, turn card of a closed day/week (6.6–6.9), report and hide nicknames (6.10–6.17; 6.13 `@offline`) | `T-007`, `T-008`, `T-013`, `T-021`, `T-024`, `T-034`; db `qa_seed_turns` (S-008) |
| `8.settings.feature` | 18 | Settings: dark mode, guest account section, Google sheet cancel, app version, daily reminder on/off (signed in) and no reminder for guests (T-005, T-006, T-008, T-016), data/account deletion (T-031; 8.7–8.10; 8.8 `@offline`; 8.10 uses the db `S-007` account), privacy policy link (T-037; 8.11–8.13; no browser 8.15 `@no_browser`), status bar icons (T-038; 8.14 `@night_mode`), app languages (T-040; 8.16 with 2 examples, 8.17; `@language`) | |
| `7.offline.feature` | 9 | Offline screen (R1): launch, start a game; offline practice (R3-01): free hints, double-tap guard, win, loss, connection back; practice in English and Spanish (7.8, 2 examples) | `@offline`; 7.3–7.6 turn the phone radios off (USB) |
| **Total** | **100** | all signed off by the operator (9 on 2026-12-12; 2.7, 7.2 on 2026-12-13; 4.1–4.11, 5.1–5.5, 6.1–6.3, 8.1–8.4 on 2026-12-14; 5.6–5.8, 6.4, 7.3–7.6 and the `T-010`/`T-013` changes to 5.1, 5.3–5.5 on 2026-12-15; 7.7 on 2026-12-15; 4.12 on 2026-12-17; 5.9–5.11, 8.5, 8.6, 4.13, 4.14, 3.2, 4.15–4.17, 6.5 on 2026-12-18; 4.13, 4.14 rewritten for `T-029` on 2026-12-20; 1.2, 1.3, 2.8, 4.13, 4.14, 6.6–6.9, 8.7–8.10 on 2026-12-21; 8.11–8.14 on 2026-12-22; 2.9–2.11, 4.18, 5.12, 6.10–6.15, 8.15 on 2026-12-23; 6.16, 6.17, 8.16, 8.17 on 2026-12-24; 2.12–2.18, 5.13, 7.8 on 2026-12-25) | run on the operator's phone (USB) <!-- R-COUNT --> |

---

## 2. Technology Stack
- WebdriverIO + Cucumber (JavaScript, Node ≥ 18), Appium 2 + UiAutomator2, Android emulator (dedicated AVD). Same framework family as `appium-prime-visita-3` and `mobile-appium-cucumber-suite`.

---

## 3. Directory Structure
```text
appium-save-the-stickman/
├── .agents/          ACF memory + generic skills + lint
├── .agents/skills/request-monitor/  ACF queue watch (§6.4 of AGENTS.md)
├── docs/apk/         APKs deposited by the app's session (+ MANIFEST.md, one block per APK with its SHA-256, written by the app's publish-apk.sh); .apk not in git
├── tests/services/QaAccountService.js   QA sign-in + `qa_reset_player` (the only HTTP write)
├── scripts/check-db.mjs   `npm run db:check`: dev database reachable + anonymous sign-ins on
├── scripts/publish-report.mjs   `npm run report:publish`: one run's Allure report → `gh-pages` (text only, privacy gate)
├── wdio.shared.conf.js    hooks: onPrepare (db check → APK select/verify/install/clear) · beforeScenario (evidence start → clearApp → launch with `qa_guide` off, or on with `@guide` → start screen) · afterScenario (evidence stop: video + logcat kept on failure → failure artifacts, @offline/@clock/@night_mode/@no_browser restore) · onComplete (stops `io.appium.settings`)
├── wdio.android.conf.js   UiAutomator2 capabilities (appPackage com.kal9941.forca.dev, noReset — the framework resets)
├── env.json / env.local.json
└── tests/
    ├── features/     <n>.<area>.feature
    ├── steps/        <n>.<area>.steps.js
    ├── pages/        BasePage.js (byTag, waitForVisible/Gone, tap, type, attribute, labelOf, swipe)
    ├── services/     SupabaseService.js (ensureReachable, select on anon-readable config tables)
    ├── support/      loadEnv, sessionLabel, errorHandler, failureArtifacts, evidence (screen recording + `logcat -s Forca`, Allure attachments), appLifecycle, apk, device
    └── reports/      <SESSION_LABEL>/ + allure-results/ + error-categories.json (git-ignored)
```

---

## 4. Environment Variables and Configuration
- `env.json` (versioned, placeholders and paths: `app.appPackage = com.kal9941.forca.dev`, `app.apkDir = docs/apk`, `device.udid = emulator-5554` placeholder for the AVD of `P0-02`, `appium.port = 4723`) · `env.local.json` (git-ignored: `supabase.url`/`anonKey` of `dev`, test account credentials later). `SESSION_LABEL` namespaces reports. Run-time variables: `DEVICE_UDID`/`DEVICE_NAME` (another device without editing env), `APK=T-NNN` (newest APK covering that request) or `APK=<file name>` (one exact build), `ALLURE_RESULTS_DIR` (one run's own Allure results, for `npm run report:publish`), `REPORT_DEVICE` (device line of the published report), `APK_ALREADY_INSTALLED=1` (suite debugging only — result never recorded in a `T-NNN`).

---

## 5. Architecture
- Layers: feature (Gherkin, English) → steps (assertions) → Page Objects (selector + action by `resource-id`) → `services/` (read-only db checks) → support (`errorHandler`, app lifecycle reset, first-run dialogs, `loadEnv`). Selectors from the app's inventory (`app-save-the-stickman/.agents/PROJECT_CONTEXT.md` §10); fixed data from the db's §9.

---

<!-- end-hot -->

# On-demand sections (cold) — open through the Map; §6.0 is the only hot block below this point

## 6. Scenario inventory
### 6.0 Index `[HOT]`
| Feature file | Scenarios | Area | App screens · `T-NNN` |
|---|---|---|---|
| `1.home.feature` · 1.1–1.3 | 3 | Home | Home (§10.1), Update required (§10.15) · `HomePage.js`, `UpdatePage.js` · `T-030` |
| `2.game.feature` · 2.1–2.18 | 20 | Game | Game + hint dialog (§10.5), Result (§10.6), Level up (§10.7) · `GamePage.js`, `ResultPage.js`, `LevelUpPage.js`, `GuidePage.js` (guide, §10.16) · `T-026`, `T-041`, `T-042` |
| `3.levels.feature` · 3.1–3.2 | 2 | Points and levels | Points (§10.2), scoring help (§10.14) · `PointsPage.js`, `ScoringHelpPage.js` · `T-019` |
| `4.account.feature` · 4.1–4.18 | 18 | Account | Home (§10.1), Points (§10.2), Game (§10.5), notice (§10.4), logout dialog (§10.8), Settings (§10.9), nickname dialog (§10.10), Google sheet (system UI), email screen (§10.13) · `QaAccountService.js`, `NicknameDialog.js`, `EmailPage.js` · `T-003`, `T-004`, `T-007`, `T-008`, `T-018`, `T-020`; db `qa_set_nickname_changes` (S-005), `qa_clear_nickname` (S-006) |
| `5.daily.feature` · 5.1–5.13 | 13 | Word of the day | Home card (§10.1), Game badge (§10.5), daily Result (§10.6), Ranking (§10.11), login dialog (§10.12), Settings (§10.9) · `DailyCard.js`, `QaAccountService.dailyStatus`/`seedStreak`, app log `files/forca.log`, notification shade, permission prompt (system UI) · `T-009`, `T-010`, `T-013`, `T-016`, `T-041` |
| `6.ranking.feature` · 6.1–6.17 | 17 | Ranking | Home (§10.1), Ranking, turn card and history sheet (§10.11), login dialog (§10.12) · `RankingPage.js`, `QaAccountService.js` (`seedTurns`, `unseenTurns`, `seedReports`) · `T-007`, `T-008`, `T-013`, `T-021`, `T-034` |
| `8.settings.feature` · 8.1–8.17 | 18 | Settings | Settings (§10.9), delete dialog (§10.8) · `SettingsPage.js` · `T-005`, `T-006`, `T-008`, `T-016`, `T-031`, `T-037`, `T-038`, `T-040` |
| `7.offline.feature` · 7.1–7.8 | 9 | Offline | Offline (§10.3), Game (§10.5), practice Result (§10.6) · `OfflinePage.js`, `practicePack.js` (pack read from the APK) · `T-001`, `T-011`, `T-012`, `T-014`, `T-041`, `T-043` |

### 6.1 `1.home.feature` — Home
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 1.1 | 5 | A new guest sees the home screen at the first level with no points | — | title, subtitle, guest text, level/points/missing from `level_config`, no retry, play/points enabled |
| 1.2 | 13 | A version below the minimum is blocked by the update screen until a normal start | — | `qa_min_version=999` on a cold start → `update_*` texts and button, no `home_*` tag → Play Store in front → BACK → still blocked → kill + normal start → Home (`T-030`) |
| 1.3 | 22 | A running app is blocked one version below the minimum and allowed at exactly the minimum | — | running app: minimum = installed + 1 → blocked; minimum = installed → Home (`T-030` (3)) |

### 6.2 `2.game.feature` — Game
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 2.1 | 5 | A new game shows the category, every error left, the hidden word and no hints | — | title, level, category ∈ `categories`, `max_errors` left (text + hangman desc), no revealed letter, empty hints, 26 keys enabled |
| 2.2 | 15 | Each guessed letter disables its key and either reveals letters or costs one error | — | A, E, O: key disabled; hit XOR miss (errors −1 or hidden count down) |
| 2.3 | 22 | Running out of errors loses the game and reveals the word with no points | — | rare-first guesses to loss: "Não foi dessa vez", total 0, no win rows, misses = `max_errors`, word has every hit and no miss, category kept, Home still 0 pts |
| 2.4 | 32 | Confirming a hint shows the first hint without spending an error | — | dialog title with `hint_cost`, buttons; hint 0 shown, "Dica 1 de `max_hints`", errors untouched |
| 2.5 | 41 | Cancelling the hint dialog shows no hint | — | dialog closed, empty hints |
| 2.6 | 49 | Leaving a game and playing again resumes the same game | — | back → play: same category, errors and hidden count; guessed key still disabled (D-18) |
| 2.7 | 57 | Killing the app mid-game and playing again resumes the same game | — | `terminateApp` (storage kept) → relaunch → Home → play: same category, errors and hidden count; guessed key still disabled (D-18, `T-001` item 6) |
| 2.8 | 66 | A win in under three seconds shows the too fast text and gives no points | — | QA word BALÃO won in one W3C action by key coordinates → "Acertou!", `result_text_no_score` too-fast text, no `result_text_total`, Home still 99 pts (`T-026`); a slow guess (network) → a new game, up to 3 |
| 2.9 | 75 | A win that reaches the next level shows the level up screen and the score breakdown | — | QA 99 pts, BALÃO with 1 hint + 1 miss, never under 3 s → Level up (level, word mix from `level_config`) → Result rows and total computed from `game_rules`/`difficulty_points` → Home with the new total and level |
| 2.10 | 88 | A key without accent reveals the accented letters of the word | — | BALÃO + key A → content-desc shows `A` and `Ã`, no error spent. `Ç` has no fixed word (db `S-001`) |
| 2.11 | 97 | Level <level> allows only two hints per word (4 · 5) | — | QA 700 / 1500 pts, 2 hints → "Dica 2 de 2", "Sem mais dicas", no hint button |
| 2.12 | 112 | A game started in <first> keeps its word after switching to <second> and the next one is in <second> (English → Español, Español → English) | `@language` | guest → language sheet → Play: category from that language's db list, log `event game language` → key E → other language → same category, errors, hidden letters, key disabled, same logged language → lose → next game in the new language (`T-041` (1)) |
| 2.13 | 138 | Playing in a language without words for the account shows the notice and returns to the home screen | `@language` | QA login → English → Play → `notice_error` "Couldn’t start: there are no words available yet." → Home, no `event game language` in the log (`T-041` (3), `JF008`) |
| 2.14 | 151 | A new player follows the whole guide, gets the welcome bonus and then plays a normal game | `@guide` | clean start with `qa_guide=true` → Jogar → steps 1–7 with each balloon and its effect on the board (MAÇÃ) → `guide_text_bonus` and the values from the config → example ranking and history → Home 20 pts → Jogar: normal game (`T-042`) |
| 2.15 | 164 | Losing in the guide goes back to the free step and winning still gives the bonus | `@guide` | step 7 → misses until lost → `guide_button_retry` → 4 errors left, same word, keys back → win → bonus (`T-042`) |
| 2.16 | 177 | Skipping the guide opens a normal game with no bonus and the guide does not come back | `@guide` | `guide_button_skip` in step 1 → normal game, log `skipped` and no `bonus` → Home 0 pts → Jogar: no guide (`T-042`) |
| 2.17 | 188 | Winning the guide without a connection keeps the bonus until the connection is back | `@guide` `@offline` | radios off in step 7 → `guide_text_bonus_pending` → Home → radios on → `notice_success` and 20 pts (`T-042`) |
| 2.18 | 200 | A signed-in player replays the guide from the settings and gets the bonus only once | — | QA reset 0 pts → Settings "Como jogar" → bonus, own row in the daily ranking = db → replay: no bonus card, log `bonus already` (`T-042`) |

### 6.3 `3.levels.feature` — Points and levels
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 3.1 | 5 | A new guest sees every level with the first one current and how to earn points | — | card + "0 palavras acertadas"; per level badge, "Nível N · M pts", mix (+ "dicas mais vagas" when `max_hints` drops), Atual/Bloqueado; "Como ganhar pontos" from `game_rules`/`difficulty_points`; back → Home |
| 3.2 | 15 | The points screen opens the scoring help with a worked example from the game rules | — | `points_button_help` (icon description "Como funciona a pontuação") → help: title, back "Voltar para pontos"; example (medium, 2 errors, 1 hint) = base + min(left × error_bonus, max_error_bonus) − hint_cost, floored at min_solved_points, read from `content-desc`; 9 cards in order, titles + config-driven bodies (word, chances, daily ×multiplier, streak milestones, lost, practice); `help_button_back` and system back → Points (`T-019`) |

### 6.4 `7.offline.feature` — Offline
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 7.1 | 6 | Opening the app without a connection shows the offline screen and retry recovers it | `@offline` | network off + relaunch → "Sem conexão", retry label, "Treinar sem internet", footer "No treino as palavras não valem pontos…" (`T-011`); network back + retry → Home |
| 7.2 | 14 | Starting a game without a connection shows the offline screen and retry opens the game | `@offline` | Home → network off → play → "Sem conexão", retry label, footer; network back + retry → Game "Partida", no offline title (`T-001` item 8) |
| 7.3 | 22 | Practicing without a connection shows the practice game and free hints without the dialog | `@offline` | radios off + relaunch → Offline → practice → badge "Treino · sem pontos", "Treino", no level, "Dica grátis"; every free hint at once, no `hint_dialog`, = the pack word's hints, then "Sem mais dicas", 5 errors left (`T-011`) |
| 7.4 | 32 | Winning a practice word offline shows the practice result and leaving returns to the offline screen | `@offline` | word found by category + length + free hints in the APK's pack → win → practice Result "Acertou!", "0 de 5", hints, note, no points/level, "Próxima palavra" + "Sair do treino"; double tap exit → Offline (`T-011`) |
| 7.5 | 44 | Losing a practice word offline shows the practice result and the system back returns to the offline screen | `@offline` | letters absent from the word → loss → "5 de 5", offline buttons; system back → Offline (`T-011`/`T-012`) |
| 7.6 | 56 | The connection returning mid practice keeps the word and the result offers playing for points | `@offline` | 1 miss → radios back (validated network in `dumpsys connectivity`) → game unchanged → win → "Conexão disponível" (`T-014`), "Jogar valendo pontos", "Continuar treinando", no exit → normal "Partida" with level → back → Home (`T-011`) |
| 7.7 | 72 | A fast double tap on the free hint gives one hint and a tap a second later gives the next | `@offline` | radios off → practice → two taps on "Dica grátis" at once → hint 1 only, hint 2 absent at every poll for guard + 1 s, no dialog, "Dica 1 de N" → tap after 1.1 s → "Dica 2 de N" (`T-014`) |
| 7.8 | 83 | Practicing without a connection in <language> plays and wins a word of that language (English, Español) | `@offline` `@language` | rewritten for `T-043`: language sheet → radios off, app reopened → practice button and footer in the language → badge, title, category, log `event game language` → word found by its hints in that language's pack of the APK → win, practice Result in the language |

### 6.3a `4.account.feature` — Account
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 4.1 | 5 | Launching with the QA login shows the QA account's level and points | — | `qa_reset_player(99)` → extras `qa_email`/`qa_password` → Home 99 pts, level from `level_config` |
| 4.2 | 10 | The QA account's first game is the first fixed test word | — | after reset, QA Home 99 pts first (the QA command restarts the task): category "Teste QA", 5 hidden letters (`BALÃO`), B and L hit with no error |
| 4.3 | 19 | Relaunching with the QA guest extra starts a fresh guest | — | QA Home 99 pts → extra `qa_guest=true` → guest Home 0 pts, first level, guest text |
| 4.4 | 26 | A wrong QA password shows the error notice and continues as a guest | — | wrong password → `notice_error` "Não deu pra entrar na conta de teste: tente de novo." → guest Home 0 pts |
| 4.5 | 31 | A signed-in account sees its account only in the settings screen | — | QA Home: no guest footer, no `home_text_account`, no Google button; Points: no account card nor logout (scrolled to the end); Settings: `settings_button_account`, "Conta Google conectada", "Sair da conta" (`T-005`) |
| 4.6 | 42 | Staying in the sign-out dialog keeps the account | — | Settings → logout dialog title/body/buttons; "Ficar" → still on Settings, signed in |
| 4.7 | 52 | Signing out returns to a fresh guest | — | Settings → "Sair" → `notice_success` "Você saiu da conta.", guest Home 0 pts, "Entrar com Google" |
| 4.8 | 64 | Signing out without a connection keeps the account | `@offline` | Settings, network off → "Sair" → `notice_offline` "Sem conexão. Tente de novo.", still signed in |
| 4.9 | 75 | Dismissing the Google sheet from the home screen keeps the guest and logs the cancel | — | `home_button_google` → sheet in front (`com.google.android.gms`) → BACK → no notice (4 s window), guest Home 0 pts; logcat (`getLogs('logcat')`) `GetCredentialCancellationException … TYPE_USER_CANCELED`, ≤ 200 chars (`T-006`) |
| 4.10 | 81 | Choosing a nickname rejects an invalid and a taken name and saves a free one | — | QA login → Settings nickname → `ab` → format error; `kal_9` → taken error; `qa_teste_<6>` → "Apelido salvo.", Settings and Home footer show it (`T-007`, `T-008`) |
| 4.11 | 98 | A guest with no points signs in with the device's Google account | — | guest 0 pts → `home_button_google` → first account of the sheet (`com.google.android.gms:id/account_name`) → "Conta conectada."; Home scrolled to the end has no Google button nor guest footer; Settings shows the account (`T-008` item 4, no D-34) |
| 4.12 | 107 | The nickname filter refuses disguised blocked words and accepts an ordinary name with dots | — | QA login → Settings nickname → `p0rr4`, `porrrra`, `p.o.r.r.a` → "Esse apelido não é permitido. Escolha outro.", dialog open; `qa.ana.paula.<3>` → "Apelido salvo.", Settings shows it (`T-015`, db `F-010`) |
| 4.13 | 125 | A guest's login dialog offers only Google and not now, with no email sign-in | — | guest daily card → login dialog: body "Com uma conta…", "Entrar com Google" above "Agora não", `login_button_email` absent for a 2 s window → "Agora não" → dialog gone, guest Home (`T-029` (2), D-56; was the `T-018` email screen and local errors) |
| 4.14 | 132 | A guest's settings screen offers only the Google sign-in, with no email sign-in | — | guest Settings: guest text, "Entrar com Google", scrolled to the version line, `settings_button_email` absent for a 2 s window (`T-029` (1), D-56; was the `T-018` email screen from Settings) |
| 4.15 | 138 | The free nickname change is announced, spent on a new name and then the change is paid | — | QA reset (1 change) → Settings nickname: note "Esta é sua troca grátis. Depois dela, trocar de apelido é pago." → free name → "Apelido salvo." + row → again: `nickname_paid_*` "Trocar de apelido é pago", body, "Ver na loja", "Agora não", no field → "Ver na loja" → info "A troca paga chega com a versão da loja.", name kept (`T-020` item 1–2) |
| 4.16 | 154 | With no free change left the nickname change opens the paid dialog and not now keeps the name | — | `qa_set_nickname_changes(0)` → Settings nickname → paid dialog → "Agora não" → closed, no notice, same name (`T-020` item 2) |
| 4.17 | 165 | The first nickname choice from the home screen shows no free change note and saves the name | — | `qa_clear_nickname` → Home `home_button_nickname` "Escolha seu apelido" → dialog title "Escolha seu apelido", no note, no paid dialog → free name → "Apelido salvo." → Home "Jogando como <name>" (`T-020` item 3) |
| 4.18 | 176 | The nickname dialog links to the terms of use page | — | Settings → nickname dialog: `nickname_text_terms` text, `nickname_button_terms` label → browser in front, full address = the terms page (`T-039` item 5) |

### 6.3b `8.settings.feature` — Settings
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 8.1 | 5 | A guest sees the settings screen with dark mode off and the Google sign-in | — | gear → "Configurações", "APARÊNCIA", dark row checkable and unchecked, guest text, "Entrar com Google", no account/logout; back → Home |
| 8.2 | 12 | Turning dark mode on applies at once and survives an app restart | — | row toggles on → kill + relaunch → still on → off; state read on `settings_row_dark` (`A-002`); screenshots saved as evidence |
| 8.3 | 22 | Dismissing the Google sheet from the settings screen keeps the guest and logs the cancel | — | `settings_button_google` → sheet → BACK → no notice, guest section kept; same logcat line (`T-006`) |
| 8.4 | 29 | The settings screen shows the installed app version in four parts | — | `settings_text_version` = "Salve o Boneco · versão <installed versionName>", `versionName` MAJOR.MINOR.PATCH.BUILD (`T-008` item 2) |
| 8.5 | 35 | A signed-in player turns the word of the day reminder off and on and the choice survives a restart | — | QA login → Settings: "NOTIFICAÇÕES" between Aparência and Conta, `settings_row_notify` checkable + checked, "Avisar da palavra do dia", hint `settings_text_notify_hint` "Todo dia às 9h, se você ainda não jogou"; toggle → unchecked + "Desligado"; kill + relaunch → still off; toggle back on (`T-016` item 1) |
| 8.6 | 48 | A guest sees no reminder section on the settings screen | — | guest Settings scrolled to the version line: no `settings_*notify*` tag (`T-016` item 2) |
| 8.7 | 54 | A guest keeps the data on the first try and then deletes it for good | — | guest with an open game: "Manter" → same game; confirm → "Dados apagados.", 0 pts also after a restart, new untouched game (`T-031` (1)) |
| 8.8 | 81 | Confirming the deletion without a connection deletes nothing | `@offline` | app firewalled → confirm → "Sem conexão. Tente de novo.", stays on Settings; back online the same game is there (`T-031` (3)) |
| 8.9 | 98 | A signed-in player sees what deleting the account erases and keeps it | — | QA account: "Apagar sua conta?" dialog texts → "Manter" → still signed in with 99 pts; never confirms |
| 8.10 | 111 | A signed-in player deletes the account for good and starts over as a guest | — | `qa_recreate_account` → login with the disposable account → Settings shows its email → "Apagar conta" → "Conta apagada.", guest with 0 pts; `hadUser`/`hadProfile` false on the server (`T-031` (2)) |
| 8.11 | 124 | A guest opens the privacy policy in the browser and comes back to the settings screen | — | `settings_button_privacy` above the version with no scroll → browser with the full policy address, app log `event settings privacy opened` → Back → Settings (`T-037` (1)) |
| 8.12 | 134 | A signed-in player also sees the privacy policy link | — | QA login → Settings: same link and position (`T-037` (2)) |
| 8.13 | 142 | The privacy policy link stays visible in dark mode | — | dark mode on: same link and position; readability by eye on the screenshot (`T-037` (3)) |
| 8.14 | 151 | The status bar icons follow the app's dark mode on a phone in dark mode | `@night_mode` | phone dark: app light → `LIGHT_STATUS_BARS`, app dark → absent, light again → present (`T-038`) |
| 8.15 | 164 | The privacy policy link warns when the phone has no browser | `@no_browser` | every browser off (`pm disable-user`) → tap → `notice_error` "nenhum navegador encontrado", log `privacy no_browser`, still on Settings; browsers and the default one restored in `afterScenario` (`T-037`) |
| 8.16 | 173 | Choosing <language> changes the texts of every screen and survives a restart (English, Español) | `@language` | QA login → Settings "Idioma" → `language_sheet` → Settings, Home, Game (word of the day since `T-041`: the QA account has no other word in English and Spanish) and Ranking texts in the language, also after kill + relaunch → back to "Português" (`T-040`); `language_text_note` in the language on screen, current option by `checked` (`T-041`) |
| 8.17 | 197 | Changing the app language with a game open keeps the same game | `@language` | game with one guess → app language set to English from outside (`cmd locale set-app-locales`) → "Game", same category, letters and errors left, key still disabled (`T-040`) |

### 6.3d `5.daily.feature` — Word of the day
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 5.1 | 7 | A signed-in account sees the word of the day available on the home screen | — | QA 99 pts → card "Palavra do dia · ×2", "Uma tentativa. Troca à meia-noite.", "Jogar agora", no position/retry; `daily_status` available; streak 0 → no `home_text_daily_streak`/`_next` (`T-013`) |
| 5.2 | 14 | Leaving the word of the day after a miss shows it in progress on the home screen | — | card → Game badge "Palavra do dia · ×2"; rare letters until one miss → back → "Continuar", "N erros restantes. Vale até a meia-noite."; `daily_status` in_progress with the same N |
| 5.3 | 24 | Losing the word of the day shows its result, the daily ranking and the card done | — | play to the loss → daily Result: badge, "Não foi dessa vez", "0", no ×2 row nor rank nor streak rows, "Você não pontuou hoje…", "Ver ranking" (no "Próxima palavra"); `daily_status` done/lost, streak 0 → Ranking Diário → back → card "Palavra do dia feita", "<PALAVRA> · não pontuou.", no streak (`T-013`) |
| 5.4 | 38 | Tapping the finished word of the day opens its result directly | — | lost daily → Home → card, polled every 50 ms: no `game_text_word`/`game_key_*` before the daily badge (`T-010`) → daily Result with the same word, no keyboard |
| 5.5 | 47 | A guest tapping the word of the day gets the login dialog and can dismiss it | — | guest card "Palavra do dia · pontos em dobro", "Entre com Google…", no button, no streak lines; card screenshot attached (dashed border, `T-010`) → `login_dialog` → "Agora não" → Home |
| 5.6 | 57 | Coming back to the home screen reads the word of the day once | — | QA → Settings → back → `files/forca.log` has exactly 1 `rpc daily_status` after the last `event screen Home` (`T-010`) |
| 5.7 | 66 | An account with a 2-day streak sees it and the next bonus on the word of the day card | — | reset 0 pts + nickname + `qa_seed_streak(2)` → card "Sequência de 2 dias", "Acerte hoje e ganhe +B no 3º dia." (B from `daily_status`), "Jogar agora" (`T-013`) |
| 5.8 | 72 | Winning the word of the day on the third day adds the streak bonus to the total | — | same setup → win PORTA-RETRATO → daily Result "Acertou!", "×2", "Sequência de 3 dias" · "+10", total = `daily_status.points` = (base + bonus) × 2 + 10, "Próximo bônus aos 7 dias: +B…" → Home: done card "PORTA-RETRATO · +N pts…", streak 3, no next line, "Nº" (`T-013`) |
| 5.9 | 83 | The reminder check notifies a signed-in player who has not played the word of the day and the notification opens home | — | QA, daily available, permission granted → `qa_notify=true` → log `reminder shown daily`; shade has "Palavra do dia" + "A palavra do dia já está esperando por você."; tap → Home (`T-016` item 3) |
| 5.10 | 94 | The reminder check skips a player who already finished the word of the day | — | QA loses the daily → `qa_notify=true` → log `reminder skipped played`; no app `NotificationRecord` in `dumpsys notification` during a 3 s window (`T-016` item 4) |
| 5.11 | 105 | The notification permission is asked once, back home after the first finished word of the day | `@notify_prompt` | permission revoked + flags cleared → QA loses the daily → Home: system prompt (`permissioncontroller`) → allow → granted; reopen the done daily and back → no prompt in a 5 s window (`T-016` item 5) |
| 5.12 | 116 | Winning the word of the day without a nickname asks for one and then shows the position | — | `qa_clear_nickname` → win PORTA-RETRATO → `nickname_dialog` opens by itself (the dump has only the dialog) → "Agora não" → invitation + `result_button_nickname` → free nickname → `result_text_daily_rank` = `daily_status.position` |
| 5.13 | 132 | The word of the day started in English continues in Spanish as the same single attempt | `@language` | QA login → English → daily game with an English category → one miss → Español → same game → lose → `daily_status` in pt, en and es: `done`, same `gameId` (`T-041` (2)) |

### 6.3c `6.ranking.feature` — Ranking
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 6.1 | 6 | A signed-in account sees the daily and the monthly ranking with its own row | — | QA 99 pts + `qa_teste_<6>` + `qa_seed_streak(2)` → Ranking: title, Diário selected, caption (Brasília time), first row "N pts" from `get_ranking` or empty text, own row "Você ainda não pontuou hoje"; Mensal: caption with the month, own row position / "<nick> (você)" / "N pts" (pt-BR thousands) from the db (`T-021`) |
| 6.2 | 15 | Switching the ranking tabs quickly ends on the last tab tapped with its content | — | quick Mensal/Diário/Semanal taps ending on Mensal → own row loaded, no endless loading |
| 6.3 | 23 | A guest opening the ranking gets the login dialog and can dismiss it | — | guest → "Ver ranking" → `login_dialog`; cancel → closed, no Ranking, guest footer |
| 6.4 | 30 | The weekly ranking sits between the daily and the monthly tabs and stays put when the phone is turned | — | Diário < Semanal < Mensal, no `ranking_tab_overall`; Semanal: caption, own row ranked from the db; system rotation forced to landscape (`user_rotation`, restored) → app window stays portrait (D-53, `T-024`), Semanal still selected |
| 6.5 | 42 | The own history sheet of each tab matches the closed periods of the account | — | "Meu histórico" → sheet "Meu histórico · Diário" / "· Mensal": `ranking_history` empty → "Ainda não há histórico aqui…", no best card; else caption, best card, row 1 `content-desc` (on a child node) ", Nº, N pts" (`T-021` item 2) |
| 6.6 | 54 | The card of the closed day shows the final result once and opens the daily ranking | — | `qa_seed_turns` → Ranking → `ranking_turn_*`: "O dia DD/MM terminou", place, body, fresh and both buttons equal to the `ranking_unseen_turns` row; "Ver o ranking de hoje" → Diário selected; reopening: no card for 6 s and `ranking_unseen_turns` = `[]` (`T-034`) |
| 6.7 | 66 | The own history opened from the card of the closed day includes that day | — | "Meu histórico" on the card → "Meu histórico · Diário", row 1 = "DD/MM, Nº, N pts" of the card; reopening: no card |
| 6.8 | 79 | Dismissing the card of the closed day with the system back counts as seen | — | system back → card closed, Diário selected; reopening: no card |
| 6.9 | 91 | With a day and a week closed the cards come oldest first and the week's opens the weekly ranking | — | `qa_seed_turns(true)`: week first, except on Mondays (day first); "A semana de DD/MM a DD/MM terminou", "Ver o ranking desta semana" → Semanal selected; reopening: no card |
| 6.10 | 103 | Hiding a player masks the nickname only and showing the player brings it back | — | QA target (db `qa_seed_reports`, S-009): sheet title and "Nº no ranking de hoje" → hide → "Jogador ocultado.", row "Jogador oculto", same position and points → show → "O jogador voltou a aparecer.", nickname back; db `status` each time (`T-039` item 1) |
| 6.11 | 120 | Cancelling a report changes nothing and confirming it hides the player | — | report dialog texts; cancel → row unchanged; confirm → "Denúncia enviada. O jogador foi ocultado para você.", row "Jogador oculto" (`T-039` item 2) |
| 6.12 | 138 | The own row in the list has no options button | — | the target's row has "⋮" ("Opções de <nickname>"), the own row none (`T-039` item 3) |
| 6.13 | 148 | Reporting without a connection warns and leaves the row unchanged | `@offline` | network cut with the report dialog open → "Sem conexão. Tente de novo.", row and db `visible` (`T-039` item 4) |
| 6.14 | 162 | A nickname reported by three players reads as under review with no options button | — | target seeded `review` → "Apelido em análise", same position and points, no "⋮" (`T-039` item 6) |
| 6.15 | 172 | A refused nickname asks for a new one once per visit and saving it keeps the points | — | seeded `refused` → "Seu apelido foi removido" on arrival, not again in the visit, again on the next one → new nickname saved, own row with the same points, `nicknameRemoved` false (`T-039` item 7) |
| 6.16 | 188 | Reporting past the daily limit warns and hides nobody | — | seeded `limit` (db S-010) → report the target → "Você já fez muitas denúncias hoje. Tente amanhã.", row and db `visible`, same position and points (`JF024`) |
| 6.17 | 200 | Reporting past the weekly limit points to next week and hides nobody | — | seeded `week_limit` (db S-011) → report the target → "Você já fez muitas denúncias nesta semana. Tente na próxima.", row and db `visible`, same position and points (`JF027`, `T-040`) |

## 7. Error categories
| Category | Meaning | First step |
|---|---|---|
| `db_unavailable` | `dev` database unreachable, anon sign-ins off, or `env.local.json` without `supabase` | `npm run db:check`; stop and warn |
| `apk_missing` | no APK / no `MANIFEST.md` line / SHA-256 mismatch for the requested `T-NNN` | status `blocked: no APK for T-NNN` |
| `app_install_or_launch_failure` | session not created, install failed, activity not found | `adb devices`, the APK's `versionName`, Appium log |
| `app_not_responding` | ANR, crash, UiAutomator2 instrumentation died | `adb logcat -s Forca`; emulator load (`AGENTS.md` §10) |
| `element_not_interactable` | found but obscured/disabled/stale | dump: dialog or keyboard on top? |
| `selector_missing` | tag not in the dump | confirm screen, then inventory; `A-NNN` + `Q-NNN` |
| `wait_timeout` | element never displayed in time | dump size (< 1.5 KB = wrong screen), then network/db |
| `qa_credentials_missing` | `qa.email`/`qa.password` absent from `env.local.json` | operator fills them (test-only password: `adbd` logs the extras) |
| `rpc_error` | `JF0NN`/`PGRST` code from the db | db `PROJECT_CONTEXT.md` §8; data → `S-NNN`, app → `Q-NNN` |
| `discovered_*` | auto-registered in `tests/reports/error-categories.json` | promote to a rule in `errorHandler.js` once it repeats |

## 8. Coverage matrix
| App feature (app `ROADMAP.md`) | Scenario | Status |
|---|---|---|
| R1 home (guest progress card, entry points) | 1.1 | covered |
| R1 game screen (category, errors, masked word, keyboard, hit/miss) | 2.1, 2.2 | covered |
| R1 loss → Result (word revealed, 0 points) | 2.3 | covered |
| R1 hints (confirm / cancel) | 2.4, 2.5 | covered |
| R1 resume after leaving (D-18) | 2.6 | covered |
| R1 resume after app kill (D-18) | 2.7 | covered |
| R1 win → Result score breakdown, Level up screen | 2.9 | covered |
| R1 accented reveal, hint limit L4–L5 | 2.10, 2.11 | covered with Ã; C → Ç has no fixed word |
| R1 points and levels | 3.1 | covered |
| R5-04 scoring help: "?" on Points, worked example and 9 sections from the config, back and system back | 3.2 | covered |
| R1 guest session | 1.1 (fresh guest each scenario) | covered |
| R1 no-connection screen + retry (launch; starting a game) | 7.1, 7.2 | covered |
| dev QA login / QA guest / failed QA login (D-36) | 4.1–4.4 | covered |
| R2 account UI in Settings, sign-out (stay / sign out / offline) | 4.5–4.8 | covered |
| R2 Settings: dark mode, guest account section | 8.1, 8.2 | covered |
| R2 Google sheet cancel (silent, logged) | 4.9, 8.3 | covered |
| R2 Google link with guest points, D-34 discard dialog | — | manual (operator decision, `T-008` item 4): deterministic guest points not available |
| R2 nickname (rules, taken, saved, Home footer) | 4.10 | covered |
| R5 nickname filter (digit spellings, repeated letters, dotted; ordinary name saves) | 4.12 | covered |
| R5-03 email accounts: hidden by D-56 (0.7.7.3) — no "Entrar com email" in the login dialog nor in guest Settings; the email screen is unreachable | 4.13, 4.14 (`T-029`) | covered |
| R5-05 nickname limit: free change note, spent on a new name, paid dialog ("Ver na loja" notice / "Agora não"), first choice without the note | 4.15–4.17 | covered |
| R6-08 terms of use link in the nickname dialog | 4.18 | covered |
| R6-08 report, hide and show a player, review state, refused nickname | 6.10–6.17 | covered (6.16: daily report limit `JF024`; 6.17: weekly `JF027`) |
| R5-03 email accounts: create + code, sign in, forgot password, address taken | — | open: waits for db `S-004` (`T-018` (2)–(5)) |
| R2 Google sign-in of a guest with 0 pts | 4.11 | covered |
| R2 rankings (daily/overall, own row, tab switching, guest login dialog) | 6.1–6.3 | covered |
| R4 weekly ranking (tab order, caption, own row) | 6.4 | covered; `RankingRoute(tab="weekly")` entry: no screen passes it |
| R5-06 rankings Diário · Semanal · Mensal ("N pts", captions in Brasília time, own row ranked), "Meu histórico" sheet | 6.1, 6.2, 6.4, 6.5 | covered |
| R5-06 turn card of a closed day / week (D-46): texts, confirm, history, back, shown once, order | 6.6–6.9 | covered; monthly card pending: first one on 2027-01-01 (`T-023`) |
| R5 portrait only on phones (D-53) | 6.4 | covered |
| R5-07 monthly level ("N pts no mês", `points_text_total`, help copy, turn-card level line) | — | open: active only from `game_rules.monthly_level_from` (2027-01-01 on `dev`); before it, unchanged (1.x/3.x regression green, `T-023` (1)) |
| R2 app version in Settings | 8.4 | covered |
| R5 daily reminder: Settings row on/off kept across restarts (signed in), none for guests | 8.5, 8.6 | covered |
| R5 daily reminder: 9:00 check shown / skipped when played, notification opens Home; permission asked once after the first daily | 5.9–5.11 | covered |
| R2 word of the day: card states, daily game, lost Result, guest lock | 5.1–5.5 | covered |
| R2-05 daily polish: done card opens the Result without the board, one `daily_status` per Home return, locked card border | 5.4–5.6 | covered (border by eye on the attached screenshot) |
| R4 streak: absent at 0, seeded 2 → card next bonus, day-3 win +10 inside the total | 5.1, 5.3, 5.5, 5.7, 5.8 | covered via db `S-003`; milestones 7/15/30/60 by the db's pgTAP |
| R2 word of the day won (×2, position), nickname prompt, day turn 00:00 BRT | 5.8, 5.12 | won ×2 + position covered (QA daily word PORTA-RETRATO, `S-003`); nickname prompt covered (`qa_clear_nickname`, db `S-006`); day turn not automatable (`T-009` item 6) |
| R6-03 privacy policy link | 8.11–8.13, 8.15 | covered |
| Status bar icons follow the app theme | 8.14 | covered |
| R6-09 words by language: new game, open game kept, one daily attempt, account without words, offline practice | 2.12, 2.13, 5.13, 7.8 | covered (`T-041`, `T-043`) |
| R6-10 guided first game: whole guide, lose and retry, skip, bonus with and without connection, replay | 2.14–2.18 | covered in Portuguese (`T-042`); open: English and Spanish, Google sign-in inside the guide, app killed or Back on the win screen |
| R6-09 app languages (Portuguese, English, Spanish), choice kept, same game | 8.16, 8.17 | covered; open: phone in a language without texts → English, 9:00 reminder in the language, reset hour in another time zone |
| R6-03 account/data deletion | 8.7–8.10 | covered (signed-in deletion with the disposable account, `S-007`) |
| R6-06 forced update | 1.2, 1.3 | covered |
| Anti-farm: win under 3 s without points | 2.8 | covered |
| R3 offline practice: practice game, free hints + double-tap guard, win/loss Result, exit/back, connection back → play for points | 7.3–7.7 | covered; new deck cycle not automated (150 words) |
