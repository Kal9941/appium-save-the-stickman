# AGENTS.md — Agent Operating Rules · appium-save-the-stickman

> **Updated:** 2026-12-23 · **ACF template:** v2.11.0, QA profile, with the operating rules of `appium-prime-visita-3` adapted (operator's decision, 2026-12-11) · **Stable anchors:** `[R-*]` = rule, `[F-*]` = flow — cite the anchor, never "item N". · **Always-check list:** §0 `[R-CHECK]`.
> **One home per fact:** test-writing and discipline rules → this file · architecture, layers, scenario inventory and coverage matrix → `PROJECT_CONTEXT.md` · status, backlog, findings `A-NNN`, decisions and the `T-NNN` queue → `ROADMAP.md` · what already happened → `LOGS.md`.
> **How to read:** hot up to `<!-- end-hot -->` (the `init-project-context` skill reads only that); the rest is cold, opened on demand through the **Map** below. Section numbering is preserved on both sides.
> **Purpose:** end-to-end Appium suite of the Android hangman game (`app-save-the-stickman`) against the real Supabase `dev` database (`db-save-the-stickman`). **This suite is who tests the app** (app `[R-APPIUMREQ]`). **Selector inventory:** `app-save-the-stickman/.agents/PROJECT_CONTEXT.md` §10 (single source — never copy the table here). **Fixed test data:** `db-save-the-stickman/.agents/PROJECT_CONTEXT.md` §9.

## Reading map (on demand)
> **Hot** = everything above `<!-- end-hot -->`. **Cold** = sections below the marker, original numbering; open with `Grep '^#+ <no.>'` → `Read` from that line to the next heading. The "Read when" column is the trigger: no trigger, no read.

| Section (cold) | What it answers | Read when |
|---|---|---|
| §1.2.1 Diagnostic techniques | measure network, accumulated state and emulator load before blaming selector or app | opening any timeout/ANR/flaky investigation; before the 2nd fix attempt |
| §1.7 `[R-TOOLS]` | inspection tools and project scripts | before choosing a command/tool in a new area |
| §2.3 Failure signatures | what each recurring message means | `[F-FAIL]`, with the failure log at hand |
| §3.3 `[R-MOCK]` | no-mock policy and the only allowed exceptions | before thinking about any mock or stub |
| §3.4 `[R-DATA]` | test data: fixed words and accounts from the db, how to request more (`S-NNN`) | scenario that depends on a specific word, level or account |
| §3.5 `[R-SEL]`/`[R-ID]` | selector hierarchy, assertion by id, keyboard, lists, state buttons | before choosing a selector or writing an assertion; `NoSuchElement`, "not visible" |
| §3.6 `[R-AFP]` | assertions that pass without proving anything | writing or reviewing an assertion |
| §4.x `[R-UI]` | how the game screen and the QA login really behave (what the dump shows, waits after a QA launch) | before a scenario or selector of the game screen; any scenario that logs in or uses `qa_*` |
| §5 `[R-ERR]` | per-session reports, `errorHandler` categories, evidence files | reading a failure; adding an error category; changing a reporter |
| §7 `[R-README]` | public README standard | before editing `README.md`; a test count, tool version or CI change |
| §7.1 `[R-CHECKLIST]` | fixed status board format | "checklist", "status", "what is left" |
| §7.2 `[R-TOUCHED]` | turn footer format | closing a turn that touched tests |
| §9 Integration with the app and the db `[R-REALAPI]`/`[R-APK]` | real `dev` database, immutable APK, dedicated emulator, clock | before a scenario that writes; installing an APK; recording a `T-NNN` result; changing emulator clock/network |
| §10 Pitfalls already paid | emulator/AVD, `adb`, Compose, Gboard lessons (inherited) | environment/emulator/`adb` failure; before touching app lifecycle helpers |
| §12 Editing docs by tool `[R-EDIT]` | UTF-8/LF, mojibake, PowerShell pitfalls | editing `.agents/*.md`, `README.md` or `docs/*.md` by script |
| §14 Scenario routing `[R-ROUTE]` | owning feature of each screen, request → `@wip` scenario | receiving a `T-NNN`; before creating or locating a scenario |
| `PROJECT_CONTEXT.md` §6–§8 | scenario inventory, error categories, coverage matrix | see that file's Map |
| `ROADMAP.md` §3 / §4 | operator decisions; findings `A-NNN` and their status | a scenario that writes; a red-on-purpose scenario; registering a new finding |
| `ROADMAP.md` §6 `T-NNN` queue | test requests from the app, format and status | session start and monitor warnings (only `open`/`in triage`/`running` blocks) |
| `ROADMAP.md` §8 | body of each item in table §2 | picking an item (`Grep "#### <ID> "`) |
| §6.2–§6.4 `[R-SKILL]` | project specifics of `update-context`, `pre-commit` and `request-monitor` | when that skill runs (it opens its own subsection with `Grep '^### 6.2'`, `'^### 6.3'`, `'^### 6.4'`) |
| `LOGS.md` (Grep by `T`/`A`/`Q`/`S`-NNN, `N.M`, date) | what was delivered, validated, signed off, and how | operator cites something done; a "validated" scenario breaks; `update-context` before writing |

---

## 0. Core Guidelines — always check `[R-CHECK]`
Operational discipline checklist, valid for **every** turn, even when the request does not mention the rule.

| When | Check |
|---|---|
| Session start | read only the hot part and the `[HOT]` sections (`[R-SKILL]` §6.1); the cold part enters through the Map, never all at once. |
| Any doubt, choice or confirmation that depends on the operator | `[R-ASK]`: always through the question tool (`AskUserQuestion`), objective options, the recommended one first with "(Recomendada)", last option free text; up to 4 per call; never ask what code, docs or disk answer. |
| Reading or updating a request queue (here or in a sibling repository) | `[R-QUEUE]`: `Grep` the open statuses only (`Status:\*\* (open\|in triage\|in progress\|blocked)`), never read a whole queue; when you handle the closing result of a request **you** opened, add `- **Ack:** YYYY-MM-DD` to its block (never on `blocked`, which is still pending); a closed **and** acknowledged request in **this** repository's queue leaves `ROADMAP.md` and becomes 1 line in `LOGS.md` §1 |
| Session start **and** whenever `request-monitor` warns about a `T-NNN` | `[R-APPREQ]` (§9), `[R-QUEUE]`: `Grep` the open items of `ROADMAP.md` §6 (`T-NNN` from the app). **Every `T-NNN` is handled on the spot**, without waiting for the operator: triage → route to the owning feature (`[R-ROUTE]`) → write/run the scenario → record the result in the block. |
| Session start | `[R-REQSENT]`: re-read on disk (`Grep` by ID) the status of what **I** asked — `Q-NNN` in `app-save-the-stickman/.agents/ROADMAP.md` §7 and `S-NNN` in `db-save-the-stickman/.agents/ROADMAP.md` §6; a `done` item means a scenario to re-run. Never from session memory. |
| Reporting a test or gate run | `[R-RESULT]`: command + passed / failed / skipped / flaky / not run. Zero tests executed, or fewer than expected, is not a pass |
| Changing, skipping or deleting an existing test | `[R-TESTGUARD]`: only when the requirement changed or the test itself is proven wrong (`[R-CAUSE]`); name the test and the reason in the summary. Never delete, loosen, skip or special-case one to go green; if test and spec conflict, stop and ask |
| Before a destructive or irreversible operation (drop, `reset --hard`, force-push, bulk delete, resource destroy) | `[R-DESTRUCT]`: the operator's OK for that exact target, in **any** environment; look at what will be lost first. An OK for one target does not cover the next. No need to ask when nothing is lost: temporary folders, build output, throwaways this session created, a local database rebuilt from migrations and seed |
| Before writing a function, component, page object, step or helper | `[R-REUSE]`: search for an existing one and extend it; a replacement removes what it replaces in the same change |
| Adding a dependency | `[R-DEPS]`: only if the current stack cannot do it; confirm the exact name in the official registry, pin it, commit the lockfile, name it in the summary |
| Fixing a failure | `[R-DIAG]`: same presumed cause 2x or 3 attempts on the same scenario → stop and ask; `[R-CAUSE]`: separate app/db bug from test bug **before** "fixing"; `[R-DELTA]`: smallest delta. |
| Operator asks for a **checklist**/status | `[R-CHECKLIST]` (§7.1): fixed format, re-reading the queues on disk first. |
| Operator asks to **commit** (never commit otherwise, `[R-COMMITOK]`) | `[R-PUSH]`: commit on a branch, push, open the PR and merge by the policy of §6.3 in the same turn; never a commit straight on `main`. Only exception (operator, 2026-12-17): `gh-pages` carries the generated Allure report alone, pushed only by `npm run report:publish`, never code. |
| Before **every** `git commit` | `[R-README]`: re-read the README "Status" section against `ROADMAP.md` §1–§2. |
| Changed/created/renamed/removed a scenario, Page Object, step or support | `[R-SYNC]` in the **same turn**: `PROJECT_CONTEXT.md` (§6 inventory, counts) + `ROADMAP.md` (§1–§2) + `README.md`. |
| Writing or changing a test count anywhere | `[R-COUNT]` §1.8: the line ends with `<!-- R-COUNT -->`; after a change, `Grep 'R-COUNT'` and update every anchored line in the same turn |
| Writing a comment, doc or commit | `[R-COMMENT]`: English (Gherkin in English; app texts asserted in pt-BR as shown); `[R-COMMIT]`: Conventional Commits in English, **no AI attribution**. |
| Touching `env.json`/`env.local.json`, and before every commit | `[R-PRIVATE]`: `env.json` only placeholders and paths (versioned); **secrets only in `env.local.json`** (git-ignored) — never a password or key in `.agents/`, README, log or message. |
| First action of every session | `[R-START]`: run `init-project-context` before reading an issue, investigating or editing, even when the operator opens with a direct request |
| Any mention of `update-context` or `pre-commit` | `[R-SKILL-MANUAL]`: they run only when the operator asks; never invoke or offer them on your own (`request-monitor` is armed at session start, §6.4) |
| Reading an issue or PR | `[R-READ]`: the body **and every comment**, plus linked PRs; decisions often live in the comments |
| The suite needs anything from the app or the database (fix, `testTag`, data) | `[R-REQOUT]`: open the `Q-NNN` (app, its §7) or `S-NNN` (db, its §6) at once (`[R-QUEUE]`); never work around it in the suite |
| Any turn that touches a `ROADMAP.md` item | `[R-BACKLOG]`: keep it true in the same turn: a delivered item leaves the table for `LOGS.md` §2, an obsolete one is removed with the reason |
| Closing a turn that changed a status, a request or a file copied from ACF | `[R-FRESH]`: no fact outlives its source. (1) `ROADMAP.md` §1 and the backlog text match what `LOGS.md` just received, then the `Updated` date changes; (2) §1 queue lines keep only what is open or unacknowledged; (3) linter, skills and the ACF version in this header change together. The docs lint blocks on each of them |

### 0.1 Maintaining this knowledge base `[R-DOC]`
- **Upgrading ACF:** read the framework's `CHANGELOG.md` above this file's version, copy `lint-agents.js`, `skills/` and `guards/`, then change the version in this header, all in the same commit.
- **Single source of truth = `.agents/`**; on conflict with `CLAUDE.md` or a harness reminder, `.agents/` wins.
- A new operational rule is born in §0 with a new stable `[R-XXX]` anchor; its detail lives only in the owning section.
- New lesson = 1 line (symptom → cause → rule), dated `YYYY-MM-DD`; history in ≤ 3 lines in `LOGS.md` §2. A superseded rule is rewritten in place.
- Volatile state (isolation, signed off, waiting) only in a tag/log, never in a feature description.
- **Hot × cold:** marker `<!-- end-hot -->`; a lesson goes to the cold section of its topic; backlog item = 1 row in `ROADMAP.md` §2 + body in §8; history in `LOGS.md`. Every numbered cold section has its row in the Map, with a "Read when": write or delete both together.
- `node .agents/lint-agents.js` (called by `pre-commit`) must be green.
- **Profiles (ACF 2.2.0):** §0 holds the rules of every turn; the `<!-- QA -->` blocks (§0.2, §3.3–§3.6) are for test suites, the `<!-- DEV -->` blocks (§0.3, §3.7) for code that ships. This project is QA.
- **`LOGS.md`:** §1 = one dated line per event (validation, sign-off, closed request, fix or rule change outside the backlog); §2 = only delivered backlog items, ≤ 3 lines each; §3 = undated or pre-ACF history. Newest first; the lint checks dates, order, size and that a delivered item left the backlog table.

<!-- QA -->
### 0.2 QA profile — always check `[R-CHECK-QA]`
| When | Check |
|---|---|
| Start of any turn that writes or runs tests | `[R-ONLY]` (§1.6): `grep -rn "@wip\|@skip" tests/features` — my own isolation already signed off → remove it **this turn**; someone else's → point it out, never remove. |
| Before installing/updating the app or recording a `T-NNN` result | `[R-APK]` (§9, `[R-ARTIFACT]`): test **only** the immutable APK in `docs/apk/` (`T-NNN_YYYYMMDD-HHmm.apk`, deposited by the app's session) — never Gradle's `build/outputs`; install **once** per run (`onPrepare`), never mid-scenario. The result cites the APK used. |
| Before running **any** test | `[R-SCOPE]` (§1.3): test **only** what was requested — a `T-NNN` from the app or an explicit request from the operator — and only the scenarios that request maps to. **Regression (the whole suite, or scenarios beyond the request) only with the operator's express approval**, asked through `[R-ASK]` before running; a `T-NNN` that touches many screens is not an approval. Dependents of a changed shared step, page or hook that were not run are listed as not run. |
| Before running anything on the device | `[R-RUN]` + `[R-MULTI]`: the emulator and Appium port 4723 are a single resource. Busy port or another session on the device → stop and warn, never kill someone else's process. Run **only** the scenario in play (`--spec <file>.feature:<line>`), never the whole suite without an explicit regression request. |
| Before writing or adjusting any scenario | `[R-REALAPI]`: validate against the **real `dev` database** and the real APK; this suite **has no mocks** (§3.3). Database unreachable → stop and warn (`db_unavailable`), never work around it. **Expected result** (`[R-REAL]`): from the app's requirement (`T-NNN`, plan, live config tables) or the operator, never only from what the screen showed. |
| Writing any assertion | `[R-ID]` (§3.5): **a component is tested by its id** (`testTag` → `resource-id`: existence, `text`, `enabled`/`checked`/`selected`, `bounds`), **never by screenshot**. Screenshot only when I cannot see what happened or must check something visual (color, contrast, overlap, the hangman drawing) — then it is evidence I read, never the assertion. `[R-AFP]`: assert the effect the user cares about, not only the message. Before sign-off, see the main assertion **fail** once, revert, quote the failure. An absence check first proves the right screen; no main assertion only inside an `if`. |
| A test fails and then passes with no change | `[R-FLAKY]`: it is flaky, not passed: report it and find the cause (often the product). Never add a retry, wait or timeout as the fix; repeat only to measure |
| Before coding or changing a selector | `[R-EVID]`: dump (`getPageSource()`)/real log first; `[R-SEL]`: confirm in the dump that the `resource-id` exists and is the one in the app's inventory §10. `[R-CRIT]`: assess the operator's suggestion before implementing. A locator changed after a failure points to the **same** element and purpose, confirmed on the real screen; self-healing tools obey `[R-TESTGUARD]`. |
| Writing fixed data (account, word, nickname) | `[R-POM]` (`[R-DATA]`): always from `env.json`/`env.local.json` via `loadEnv()` or from the db's §9 list, never a literal in a step/page. Exception: intentionally invalid input in a named constant with a comment. |
| **Any** app error (missing tag, crash, ANR, behavior different from the inventory) or db error (RPC error, wrong data) | `[R-FINDING]`: record it in `ROADMAP.md` §4 as `A-NNN` **at once**, with evidence (category, `page-source`, log line), and cite it in the turn summary. Then the request: app bug → `Q-NNN` in `app-save-the-stickman/.agents/ROADMAP.md` §7; missing/wrong test data → `S-NNN` in `db-save-the-stickman/.agents/ROADMAP.md` §6 — opened **without asking** (pre-authorized). Never a loose `TODO`, never a sleep or positional selector to hide it. |
| Writing scenarios / planning coverage | `[R-COVERAGE]`: **every app feature has a scenario** — screens, actions, error/empty/offline states, guest × logged-in, level rules, word of the day turn. The feature → scenario map lives in `PROJECT_CONTEXT.md` §8; a feature without a scenario shows as `pending` or `blocked`. |
| Creating/changing a scenario | `[R-NAME]` (`<group>.<index>` in the `.feature` and the same in the `.steps.js`), `[R-POM]`, `[R-AFP]`, `[R-ONLY]` and the **2x isolated run** (`[R-RUN]`) **before** running the file. |
| Closing a turn that touched tests | mandatory footer (§7.2): tree Feature → Scenario touched, active isolations, residual processes, commit-style summary (`[R-TOUCHED]`, `[R-WHO]`). |
| A throwaway diagnostic is needed | `[R-SCRATCH]`: a script in the session scratch folder, never in `tests/`; deleted before the turn ends |
| A scenario would depend on a specific record (word, ranking, account state) | `[R-TIMELESS]`: create the data in the scenario or discover it at run time (db §9 list); never a fixed record that may change. It passes alone and in any order and resets shared state (account, device, network) **before** it starts |
| Citing a scenario in a reply, report or doc | `[R-TEST-ID]`: `<file>.feature › <group>.<index> <title>` |
<!-- /QA -->

---

## 1. Agent governance

### 1.1 Mandatory test standards `[R-GOV]`
| Anchor | Rule |
|---|---|
| `R-AAA` | Arrange-Act-Assert: isolated state before interacting; never mix preparation and assertion in the same block. |
| `R-AFP` | The main assertion is never inside an `if` that may not run; empty data asserted explicitly; a transient notice (disappears in 3–5 s) is not the only gate when persistent state can be asserted; a "never" assertion needs a sentinel with an observation window (§3.6). |
| `R-ACCESS` | Access tests are bidirectional: prove the grant **and** the denial (guest can play but not see the ranking/daily word; logged-in can). A resource usable without permission → fail with `[SEVERE APP BUG - ACCESS LEAK - <resource>]`. |
| `R-ISOLATE` | Clean app per scenario (state reset + first-run dialogs); never reuse state between scenarios. A scenario needing data creates its own or uses the db's fixed data (§3.4). |
| `R-POM` | Page Objects hold only selector + action (`BasePage.byTag`, `tap`, `type`…); never HTTP, mocks or contract assertions. Direct db reads (to check server state) live in `tests/services/` only. Assertions live in the step. |
| `R-NAME` | Every scenario is `<group>.<index>` — group = file number (`1.game.feature` → `1.`), index sequential per file; the `.steps.js` carries the same number. New scenario = next free index **at the end** (never renumber). |
| `R-COUNT` | One per test case: each `Scenario` and each `Examples` row; never runs or devices. Every line that states the count carries its anchor (§1.8). |
| `R-WAIT` | No magic wait: `driver.pause(ms)` forbidden as synchronization (only inside a polling loop with an explicit exit condition); always wait for a condition (`waitForDisplayed`, `waitUntil`). |
| `R-EVID` | Failure diagnosis order: consolidated log → classified record (`errorHandler` category) → app log (`<scenario>.logcat.txt`) → UI dump (a dump under ~1.5 KB is suspicious: wrong/empty screen or crash) → screenshot → video (`<scenario>.mp4`). |
| `R-CRIT` / `R-PLAN` | Assess suggestions critically; architecture changes (layer, dependency, per-platform config) only with explicit approval. Pre-authorized: docs sync, removing my own signed-off isolation, opening `A`/`Q`/`S`. |
| `R-DELTA` | A fix touches only the affected block; refactoring is a separate proposal. Before editing shared steps/hooks, list every dependent scenario. |
| `R-CAUSE` | Separate app/db bug from test bug. A real bug stays red on purpose with its `A-NNN`; never force green. |
| `R-REPORT` | Failure report: (1) `errorHandler` category; (2) evidence; (3) 1–3 ranked hypotheses; (4) proposed action; (5) collateral impact. "It seems the selector is wrong" is forbidden. |
| `R-COMMIT` / `R-COMMENT` | Conventional Commits (`feat`/`fix`/`refactor`/`chore`/`test`/`docs`) in English, no AI attribution, single quotes inside; comments and docs in English. |

### 1.2 Diagnostic budget `[R-DIAG]`
| Trigger | Limit | Action when reached |
|---|---|---|
| Same presumed root cause | 2 attempts in a row | stop and escalate |
| New autonomous attempt | only with **new** evidence pointing to a **different** cause | report cause + fix each round |
| Fix attempts on the same scenario | 3, even with new evidence | **ask**: continue, rescope or declare unfeasible |
| Full runs against the real db per hypothesis | 3 | check-in with what was ruled out |
| Reading/searching without a hypothesis | 5 to 8 calls per turn | stop, report and align |
| Scenario unreachable through the UI, app or infra | — | question feasibility and suggest removal/redesign |

### 1.3 Execution `[R-RUN]` / `[R-SCOPE]`
- **Scope (operator, 2026-12-13):** only what the app (`T-NNN`) or the operator asked; each item runs only its mapped scenario(s), isolated (`--spec <file>.feature:<line>`). Re-running existing scenarios of a `T-NNN` on its APK = one isolated run per mapped scenario, never the whole suite. Whole suite / scenarios outside the request = regression → ask first (`[R-ASK]`), run only after an express "yes". Lesson 2026-12-13: `T-001` was validated with an unapproved full run — not again.
- **New scenario:** run only it **2x** (`npm run test:spec -- tests/features/<file>.feature:<line>`) before the file; the whole suite only on an explicit regression request.
- After the turn: no residual process (Appium on 4723, `node`, an emulator **I** started). Emulator always with timezone and DNS (§9).

### 1.4 Single resource `[R-MULTI]`
- The emulator, Appium port 4723 and `tests/reports/error-categories.json` are shared. Before running: `adb devices` and port 4723 free; another active session → stop and warn, never kill it. The app's session never installs on this emulator (app `[R-APK]`). Reports are namespaced by `SESSION_LABEL`; `allure-results` and `error-categories.json` are append-only.

### 1.5 Documentation sync `[R-SYNC]`
- Scenario/Page Object/step/support change → same turn: `PROJECT_CONTEXT.md` §6 (inventory, generated by `npm run inventory` once it exists) and §8 (coverage), `ROADMAP.md` §1–§2, README; for the count, every line `Grep 'R-COUNT'` finds (§1.8). Check the `<group>.<index>` sets 1:1 on the three sides by `grep`. The app's selector inventory is never copied here.
- Closed request (`[R-QUEUE]`) → stays in the queue until the requester adds `- **Ack:** YYYY-MM-DD` (its monitor must see the closing status); then it leaves `ROADMAP.md` as 1 line in `LOGS.md` §1 (`<ID> (<origin>) · <status>: <result>`). `ROADMAP.md` §1 lists only open or unacknowledged requests.

### 1.6 Isolation lifecycle `[R-ONLY]`
| Kind | Who sets it | When | Who removes it and when |
|---|---|---|---|
| Temporary diagnosis | agent | isolating a scenario being fixed | the agent, at the end of the **same turn** |
| New scenario to sign off | agent — **mandatory** | every new scenario is `@wip` until the operator's OK | the agent, in the same turn as the operator's short OK ("ok", "validado"), syncing docs |
| The operator's | operator | — | **never** without explicit authorization |
| Another session's | other session | — | **never**; point it out in the footer |
- Every tag declares in the same commit: who isolated it and why (comment above), removal condition and owner. `@skip` needs a reason and a re-enable condition (`[SKIP]` in `ROADMAP.md` §1).

### 1.8 Canonical count `[R-COUNT]`
- **Scope:** every automated test of the repository, one per test case (each `Scenario` and each `Examples` row). Today there is one type, E2E, so the table has one row per feature; a second type (e.g. unit tests of the scripts) enters the total, with a `Subtotal <type>` row for each type. What is not a test stays out of the table.
- **Source:** the Total row of `PROJECT_CONTEXT.md` §1; `ROADMAP.md` §1 and the README state the same number.
- **Anchors:** a line that states the total, in any `.md`, ends with `<!-- R-COUNT -->` (in a table, inside the last cell); one that states the count of a feature or type, when it must follow the source, with `<!-- R-COUNT: <row label> -->`. New mention = its anchor in the same edit; never in a code block or `package.json`. `LOGS.md` keeps the number of its day, with no anchor.
- After creating or removing a scenario: recount in the `.feature` files, then update every line `Grep 'R-COUNT'` finds. The docs lint compares the documents with each other, not with the code.

---

## 2. Canonical flows

### 2.1 Create or change a scenario `[F-CREATE]`
0. Check the Map; open §14 (routing) and §3.5 (selectors).
1. Already exists? Grep `PROJECT_CONTEXT.md` §6 and `LOGS.md`.
2. Tags from the app's inventory §10, confirmed in a dump; data from the db's §9 or `env`.
3. Write in the owning feature, next free index, `@wip` → run 2x isolated → docs `[R-SYNC]`.

### 2.2 Fix a failure `[F-FAIL]`
0. Evidence in `[R-EVID]` order; open the cold sections the Map links to the symptom.
1. Classify: environment/emulator · app bug (`A` → `Q`) · data (`A` → `S`) · test bug. 2. Minimal fix → validate only the target → `[R-REPORT]`.

---

## 3. Writing standards

### 3.1 Structure `[R-POM]`
- WebdriverIO + Cucumber (JavaScript), UiAutomator2 (operator's decision, 2026-12-11). `tests/features/<n>.<area>.feature` · `tests/steps/<n>.<area>.steps.js` · `tests/pages/` (Page Objects, `BasePage.byTag`) · `tests/services/` (direct db reads for server-state checks) · `tests/support/` (`errorHandler`, app lifecycle, `loadEnv`) · `wdio.android.conf.js`. Inherits the framework of `appium-prime-visita-3`/`mobile-appium-cucumber-suite`.

---

## 6. Project specifics for the skills `[R-SKILL]`
> Generic skills in `.agents/skills/`; `request-monitor` (watch of `T` received and `Q`/`S` answers, §6.4) follows §0. `[R-SYNC]` = §1.5 · `[R-DOC]` = §0.1 · `[R-MULTI]` = §1.4 (single resource, no tab labels).

**ROADMAP map:** backlog table §2 · item details §8 · session rows: none (single session; §4 = open findings) · queue §6 (`T`) · operator decisions §3.

### 6.1 `init-project-context`
1. Single session: no tab label, no locks; the single resource is the emulator/Appium (§1.4).
2. Besides the hot part, read `PROJECT_CONTEXT.md` §6.0 (inventory index, `[HOT]`).
3. **Queues, without reading §6 whole:** only the `T-NNN` blocks with status `open`/`in triage`/`running` in `ROADMAP.md` §6 (`Grep -n "^- \*\*Status:\*\* (open|in triage|running)"` and the `- **ID:**` above); the status of my `Q-NNN` (app §7) and `S-NNN` (db §6). Arm `request-monitor` if not armed.
4. **Measure:** `git status --short`; `grep -rn "@wip\|@skip" tests/features` (count per feature); `ls docs/apk` (newest APK); `adb devices` and port 4723.
5. **Report:** canonical count, §2 P0/P1 titles, open `T-NNN`, open `A-NNN`, pending `Q`/`S`. Close with *"Full context loaded and operating rules active. Ready for the next command."*
- §6.2–§6.4 live in the cold part: only their skill reads them.

---

<!-- end-hot -->

# On-demand sections (cold) — open through the Map; original numbering preserved

### 6.2 `update-context` (cold: read by the skill itself)
- Inventory and counts generated by `npm run inventory` (once it exists); never edit §6 by hand.
- Where things go: technical lesson → cold section of its topic (§1.2.1, §3.5, §9, §10, §12); finding → `ROADMAP.md` §4; request result → the `T-NNN` block itself; coverage → `PROJECT_CONTEXT.md` §8; operator decision on data/writes → `ROADMAP.md` §3.
- Sign-off (`@wip` removed), revalidation, `@skip` re-enabled → `LOGS.md` §1 (1 line). Delivered item → `LOGS.md` §2 (≤ 3 lines).
- Closing: footer (§7.2) + `node .agents/lint-agents.js` green + no residual process.

### 6.3 `pre-commit` (cold: read by the skill itself)
- Flags: none. `env.json` only placeholders/paths; no secret in `.agents/`, README or `docs/`; `*.apk`, `env.local.json`, `tests/reports/` git-ignored.
- **Branches:** the main branch is `main` and changes only through a pull request. A large feature (several items or sessions) gets one feature branch that collects the work; everything else is a short branch and its PR at once. Names: `<type>/<short-name>`.
- **Merge policy:** `auto-on-green` (operator, 2026-12-22): the agent merges when CI is green; a PR with no CI check waits for the operator.
- **Merge:** squash, with the PR title as the commit title, and the branch is deleted. Never merge a red PR, one in conflict or one with a pending review or question.
- `gh-pages` = generated Allure report only, written by `npm run report:publish` (text-only, privacy gate), never by hand.
- Message: `[R-COMMIT]`. The app's session writes `ROADMAP.md` §6 (`T-NNN` blocks) and `docs/apk/MANIFEST.md`: additive lines that go into the commit too.
- Blocking checks: docs lint green; `grep -rn "@wip\|@skip" tests/features` (own signed-off isolation removed, others untouched); `[R-README]` checked; `npm run inventory` run when a scenario changed.

### 1.2.1 Measurement and diagnostic techniques `[R-DIAG]` (cold)
- (no lessons recorded yet — 1 line per lesson: symptom → cause → rule, date, ID)

### 1.7 Inspection tools `[R-TOOLS]`
| Tool | Use |
|---|---|
| Appium Inspector · `getPageSource()` | confirm tags as `resource-id`, tree, bounds |
| `adb logcat -s Forca` | the app's log (one line per Supabase call) |
| Supabase dashboard (dev) | confirm server state behind a scenario |
| `npm run db:check` | dev database reachable + anonymous sign-ins on (same check as `onPrepare`) |
| `adb shell uiautomator dump` + `adb shell input tap` | quick dump/navigation without an Appium session (tags show as `resource-id`; state descriptions do not) |
| `driver.getLogs('logcat')` | the app's log inside a step; each call returns the lines since the last one (call once before the action to clear) — used for `T-006` (2026-12-14) |
| `driver.getCurrentPackage()` | system UI in front (Google sheet = `com.google.android.gms`); dismiss with `driver.back()` |
| `.agents/package.json` (`type: commonjs`) | keeps `lint-agents.js` CommonJS under the root `"type": "module"` (2026-12-12) |

### 2.3 Failure signatures
| Symptom | Probable cause |
|---|---|
| `INSTALL_FAILED_USER_RESTRICTED` while creating the session | HyperOS blocks `adb install` over wifi → USB (§10) |
| `wait_timeout` on a Home tag, dump only `com.android.systemui`/`com.miui.aod` | phone screen dozing/locked (§10) |
| app on the Offline screen right after launch; `logcat -s Forca`: `signInAnonymously -> offline (~100 ms)` | the device has no network (§10) |
| `home_card_progress` timeout, dump has `home_button_retry`; logcat `signInAnonymously -> contract over_request_rate_limit` | `dev` anonymous sign-in rate limit (each scenario = 1 new guest); now 300/hour (`S-002`, 2026-12-13) — wait, never work around |
| same Home timeout; logcat `select profiles -> offline (~17 s)` | phone network blip, not the app — one re-run (2026-12-13) |
| `restoreNetwork failed … sUidOwnerMap does not have entry` in `afterScenario` (phone) | harmless: the step already restored the app's network; the second restore finds no entry |
| a run of `T-NNN` reports a newer `APK under test` | `APK=T-NNN` picks the newest build covering ≥ NNN: an APK the app published mid-session is installed from the next run on — cite the APK actually installed (2026-12-14, `T-009` landed during `T-008`) |
| `apk_missing: … has no SHA-256 in MANIFEST.md` | `apk.js` reads both the one-line and the `publish-apk.sh` block format (2026-12-13); a real miss = no trail |
| `Step "…" is not defined` (only in the wdio JSON report; no failure artifacts) | Gherkin text differs from the step expression — undefined steps never reach `afterScenario.result.error` |

<!-- QA -->
### 3.3 No-mock policy `[R-MOCK]`
- This suite has **no mocks**: it drives the real APK against the real `dev` database (`[R-REALAPI]`). Network loss is simulated on the emulator (airplane mode / `svc wifi disable`), never by stubbing. A need that seems to require a mock becomes an `S-NNN` (data) or a `Q-NNN` (testability hook in the app).

### 3.4 Test data `[R-DATA]`
- Fixed words, categories and accounts live in the `dev` seed and are listed in `db-save-the-stickman/.agents/PROJECT_CONTEXT.md` §9 — read them there, never guess a word. Missing data → `S-NNN` (db §6). Credentials only in `env.local.json`.
- A scenario that writes (games, points) uses a dedicated test account and never depends on another scenario's writes; ranking assertions use relative positions of test accounts, never absolute ranks.

### 3.5 Selectors and synchronization `[R-SEL]` / `[R-ID]`
- Hierarchy: (1) `resource-id` from the app's `testTag` (inventory §10, convention `<screen>_<type>_<name>`); (2) accessibility id (`content-desc`); (3) scoped visible text only for app text that is itself under test. XPath by position is forbidden.
- Never assume an id is stable without seeing it in a real dump. Tag missing from the dump → `A-NNN` + `Q-NNN`, never a workaround.
- **Anti-guess:** after `NoSuchElement`, first confirm in the `page-source` that the right **screen** was open (dialog on top? app in background?), then check the tag in the inventory.
- Dialogs/sheets render in a separate window: their tags exist only if the app applied `testTagsAsResourceId` there (app §8).
- Rows below the fold exist only after scrolling (`LazyColumn`).
- 2026-12-13: notices (`notice_*`) carry the tag on a container and the text in a child `TextView` → read with `labelOf`, like buttons (`textOf` returns `""`).
- 2026-12-14: a toggle's `checked` may live on the row, not the switch (`settings_row_dark`, app §10.9, `Q-002`) — check `checkable="true"` on the node before reading `checked`, or the "off" assertion is vacuous.
- 2026-12-14: a button that leaves a loading state recomposes (stale element in `labelOf`) → poll its label until it settles (`waitUntil`), then assert.
- 2026-12-14 (`T-009`): Home scrolls (word-of-the-day card) → `home_text_guest`/`home_button_google` can be below the fold: `scrollUntilVisible` before reading; an absence assertion ("no Google button") only after scrolling to the end (`mobile: scrollGesture` returns `false`), or it is vacuous.
- 2026-12-18 (`T-018`, `T-019`): an icon button's `contentDescription` sits on the icon **inside** the tagged button (the button's own `content-desc` is empty) → `BasePage.descriptionOf(tag)` (own, else first described child via `UiSelector.childSelector`, no XPath). A password field's `password` attribute stays `"true"` shown or hidden: read the eye's description ("Mostrar senha"/"Ocultar senha").
- 2026-12-18: a tagged node that is itself a `TextView` (`home_text_nickname`, `settings_text_nickname`) → `textOf`; `labelOf` scans every `TextView` on screen and goes stale while the screen recomposes after a save.
- 2026-12-18 (A25): a 3.5 s notice right after a dialog + keyboard close can be missed: UiAutomator2 waits for idle (up to 10 s) before each lookup → `updateSettings({ waitForIdleTimeout: 0 })` from the tap that triggers it until the notice is read (`NicknameDialog.submit`, `noticeText`), then back to 10000.
- 2026-12-14: the Google Credential Manager sheet is system UI — pick the device's account by `id=com.google.android.gms:id/account_name` (first row), never an email in the suite.

### 3.6 Anti-false-positive `[R-AFP]`
- Game assertions check state by id: errors left, revealed letters, key enabled/disabled, score and level texts — and, when the round ends, the server state (game status) when a service read exists.
- "Never happens" assertions (word not revealed early, key not re-enabled) use a sentinel with an observation window.
<!-- /QA -->

## 4. System heuristics `[R-UI]`
### 4.1 Game screen
- 2026-12-12: a used key exposes only `enabled="false"` (its "certa"/"errada" state description is not in the dump) → read hit/miss from `game_text_errors_left` and the word's content-desc. The content-desc groups hidden runs (`Palavra: 1 letra oculta, A, 1 letra oculta, O`) → the hidden count is the **sum** of every group (`GamePage.hiddenCount`).
- 2026-12-25 (`T-042`): the first game of a clean install opens the guide → `beforeScenario` launches with `qa_guide=false`, or `true` with the `@guide` tag; the guide ignores taps for a moment after each balloon (`GuidePage.tapNew`).

### 4.2 Account / QA login
- 2026-12-13: a QA launch command (`qa_email`/`qa_password`/`qa_guest`, `launchWithExtras`) restarts the task (sign out → sign in): wait for the target Home state (e.g. `99 pts`) before any tap, or the game screen is recreated mid-action.
- `qa_reset_player` (`QaAccountService`) is the suite's only HTTP write, on the QA account only; credentials in `env.local.json` `qa.*`, test-only password (`adbd` logs the extras).

## 5. Reports and error strategy `[R-ERR]`
- Per-session reports in `tests/reports/<SESSION_LABEL>/` (`failures.jsonl`, `last-failure.log`, `*.page-source.xml`, screenshots); `errorHandler` categories in `tests/reports/error-categories.json` (append-only); a new category found is promoted after it repeats.

---

### 6.4 `request-monitor` (cold: read by the skill itself)
| Label | Direction | File (`ROADMAP.md` of…) | Prefixes | Statuses watched |
|---|---|---|---|---|
| incoming | app → here | `.agents/ROADMAP.md` §6 | `T` | `open,in-triage,acked` |
| results | here → app | `../app-save-the-stickman/.agents/ROADMAP.md` §7 | `Q` | `done,refused` |
| results | here → db | `../db-save-the-stickman/.agents/ROADMAP.md` §6 | `S` | `done,refused` |
- Specs: `"incoming|.agents/ROADMAP.md|T|open,in-triage,acked" "results|../app-save-the-stickman/.agents/ROADMAP.md|Q|done,refused" "results|../db-save-the-stickman/.agents/ROADMAP.md|S|done,refused"`.
- Handled on its own: **every `T-NNN`** (`[R-APPREQ]`): `in triage` → the APK exists in `docs/apk/` (else `blocked: no APK for T-NNN`) → route to the owning feature (`[R-ROUTE]`) → write/adjust the scenario `@wip` → run 2x isolated against the real app and db → `passed on … (scenario N.M, APK …)` or `failed: A-NNN` (finding in §4 + `Q-NNN` to the app, or `S-NNN` to the db for data). A `Q`/`S` answered `done` → re-run the scenario that motivated it and close the `A-NNN` when it passes.
- Always asks the operator: a product decision, the operator's sign-off, or a `refused` `Q`/`S` that changes coverage.
- The emulator and port 4723 are a single resource (`[R-MULTI]`); never remove someone else's isolation.

## 7. Public README standard `[R-README]`
- Same standard as the other repositories of Kal9941 (`playwright-e2e-suite/.agents/AGENTS.md` §7 is the reference): title, badges, summary line `> **<N> tests**`, fixed section order, author block, license line. The lines with the count carry the `[R-COUNT]` anchor (§1.8). Status section checked before every commit (§0).
- **Allure button** (operator, 2026-12-23): one clickable badge to the live report, the size of the others, left aligned and alone under the summary line, never in the top row; what is published (as-is, text only) is said in CI/CD.
- **Features in use** (operator, 2026-12-23, same as the Playwright, Cypress and Selenium suites): `### 🧰 Appium Features in Use` closes the Executive Summary: table `| Area | Appium features | What the tests prove | See it in |`, three real problems with their fix, one code excerpt copied from the repository. Only what a scenario really uses; a new capability gets its row in the same PR.

### 7.1 Status board `[R-CHECKLIST]`
One monospaced code block, read on the spot: `BACKLOG` (`ROADMAP.md` §2) · `REQUESTS FROM THE APP (T)` (§6) · `FINDINGS (A)` (§4) · `REQUESTS TO THE APP (Q)` (status from app §7) · `REQUESTS TO THE DB (S)` (status from db §6) · `REPOSITORY`. Two columns `✅ DONE` / `⏳ PENDING`; request blocks with one `✅` and one `⏳` line, items `ID name` separated by ` · `; title `CHECKLIST · YYYY-MM-DD`; fits one screen.

### 7.2 Turn footer `[R-TOUCHED]`
- Tree Feature → Scenario touched (`<group>.<index>` and result); active isolations (mine and others'); residual processes (none / which); commit-style summary.

## 9. Integration with the app and the db
- **`[R-REALAPI]`:** real APK + real `dev` database; check the database is reachable (REST endpoint) before a run, not memory.
- **`[R-APK]`:** only immutable APKs in `docs/apk/` (`T-NNN[+T-MMM|T-AAA..T-ZZZ]_YYYYMMDD-HHmm.apk`, never overwritten or deleted, `.apk` not in git), trail in `docs/apk/MANIFEST.md` (written by the app's session). Install once per run with `adb install -r -d`. No APK for a request → `blocked: no APK for T-NNN`. Counterpart on the app side (app `[R-APKUPDATE]`, `T-002`, 2026-12-13): every app update that adds a feature or permission requested by a `Q-NNN` or by the operator ships its own APK + `T-NNN`; the run picks it with `APK=T-NNN` (`tests/support/apk.js`, SHA-256 checked against the `MANIFEST.md` block) — never a Gradle build or an older APK. `APK=T-NNN` picks the newest build covering **≥** NNN (builds are cumulative: `T-006` contains `T-005`), so a newer APK wins; a request that names an older build is pinned with `APK=<exact file name>` (2026-12-17, `T-015` on `T-014_20261215-0130.apk`); cite the APK actually installed.
- **`[R-APPREQ]` — `T-NNN` queue (§6 of `ROADMAP.md`):** handled automatically on arrival: `in triage` → route (`[R-ROUTE]`) → scenario `@wip` → run 2x isolated → `passed on YYYY-MM-DD (scenario N.M, APK …)` | `failed: A-NNN` (finding in §4 + `Q-NNN` to the app) | `blocked: reason`. Never `passed` without the 2x isolated run against the real app and db. I never edit the app's or db's items, only my own `Q`/`S`, always additive.
- **Queue pairs (prefix = origin → receiver, queue in the receiver):** `T-NNN` app → suite (here, §6) · `Q-NNN` suite → app (app §7) · `S-NNN` suite → db (db §6) · `F-NNN`/`B-NNN` are between app and db. `A-NNN` is a finding, not a request.
- **Entry format (`Q`/`S` I open, `T` I receive):** `- **ID:**` · `- **Date / origin:**` (`A-NNN`, scenario) · `- **Request:**` / `- **What changed:**` · `- **Validate:**` (T) · `- **Status:**`. `T` statuses (mine): `open | in triage | running | passed on … | failed: A-NNN | blocked: reason`.
- **Emulator:** dedicated AVD, booted with `-timezone America/Sao_Paulo -dns-server 8.8.8.8,1.1.1.1` (word of the day turns at 00:00 BRT); clock changes only in scenarios tagged `@clock`, restored in `afterScenario`.

## 10. Pitfalls already paid (inherited from `appium-prime-visita-3`)
- Emulator under load lies (ANR with idle main thread): one dump per poll with long sleeps, never dumps in a loop; check `loadavg` before blaming the app; restart the emulator if it degrades.
- `adb shell input text` drops characters in Compose fields: check the field value in the dump.
- The open keyboard covers the bottom button and the tap falls on the Gboard: close it with BACK only if `dumpsys input_method` shows `mInputShown=true`.
- After airplane mode off, the emulator may take minutes to mark the network `VALIDATED`: prove reconnection by the app's behavior, not by the system flag.
- In Git Bash, `adb pull /sdcard/x` becomes a Windows path: export `MSYS_NO_PATHCONV=1` in helpers.
- 2026-12-15 (`T-011`): on the phone the per-package firewall (`cmd connectivity` chain3) cuts the app but the system still reports internet `VALIDATED`, so screens that read that flag (practice Result "A internet voltou") see online → `disableNetwork(driver, { radios: true })` turns wifi and data off over **USB** (never over adb wifi); `restoreNetwork` undoes only what this worker turned off. Prove the network is back with a validated network in `dumpsys connectivity` (what the app reads), never a ping: on 2026-12-15 the wifi did not rejoin and the carrier's LTE dropped ICMP.
- 2026-12-15 (`T-011`): words of the offline practice are read from the APK under test (`tests/support/practicePack.js`, `assets/practice/words.json`; `words-en.json` and `words-es.json` since `T-043`); first hints repeat inside a category → identify by category + letter count + more free hints.
- 2026-12-17 (operator's new phone, Samsung Galaxy A25, Android 16 / One UI 8): not seen at all by Windows with the first cable (charge-only) → a data cable; Samsung's **Auto Blocker** must be off for adb; unlike the POCO, `adb install` over **wifi** works (`tcpip 5555`), so non-`@offline` scenarios may run over wifi; the USB link dropped mid-install once — check `adb devices` before blaming the run.
- 2026-12-18 (Samsung A25): unplugged and idle overnight it falls into **Doze** and the lock screen (PIN): the app opens on "Sem conexão" with wifi fine → the operator unlocks it (keep it on the charger: "stay awake" works only while plugged). Leaving a filled email + password form opens **Samsung Pass** "Salvar…?" (system UI, `android:id/autofill_save_no`), which stays over the app into the next run → decline it in the step, never "Nunca usar".
- 2026-12-24 (A25): the app's session tests its own builds on this phone; a run of the suite installed an old APK over one and wiped its data. Before any run: `ListAgents` (App session busy?), `scrcpy.exe` already open, app locale or time zone changed → stop and ask (`[R-MULTI]`).
- 2026-12-23 (A25, `T-039`): the screen turns off after 30 s even mid-run → dump of `aodservice` only, "home_… not displayed" → keep `scrcpy --stay-awake` open for the whole run, or `svc power stayon usb` (2026-12-25), putting `settings global stay_on_while_plugged_in` back to `0` after it.
- 2026-12-22 (A25): after the repository folder is renamed, `Could not find a driver for automationName 'UiAutomator2'` → stale `installPath` in `node_modules/.cache/appium/extensions.yaml` → correct the path there.
- 2026-12-22 (A25): Samsung Internet hides the page content and the full address from UiAutomator2 → tap the address bar and read its text; `dumpsys window` prints a window's `apr=` as a number → read `mLastStatusBarAppearanceRegions`.
- 2026-12-18 (A25, app ≥ 0.7.4.2): `mobile: terminateApp` reports "still running" even with `timeout` → `killApp` (`am force-stop` + wait for empty `pidof`). Portrait-only app: `setOrientation` is refused ("locked programmatically") → turn the phone through `settings put system user_rotation 1` (auto-rotate off), restoring both settings in `finally`.
- 2026-12-18: `APK=T-NNN` takes the newest build covering ≥ NNN, so a build published mid-session changes the APK under test → pin `APK=<file>.apk` to close a specific request. A person using or locking the phone during a run shows up as another package / `NotificationShade` in the page-source: re-run, and delete a page-source/screenshot that captured someone else's app.
- 2026-12-12 (operator's POCO, HyperOS): over adb **wifi** every `adb install` fails `INSTALL_FAILED_USER_RESTRICTED` (Appium's `io.appium.settings`/UiAutomator2 server) → use **USB** (`<usb-serial>`). Screen dozing + secure lock puts the app under `com.miui.aod` (dump of systemui only) → `svc power stayon usb` and the operator unlocks once. `signInAnonymously -> offline (~100 ms)` in `logcat -s Forca` = the phone has no network (`dumpsys connectivity` → `Active default network: none`), not an app bug.
- 2026-12-21 (POCO X7 Pro): `adb install` over **wifi** worked (`-r -d`, app already installed), so non-radios scenarios may run over wifi there too; the Google scenarios (4.9, 4.11, 8.3) need a phone with a Google account: `dumpsys account` before the run (the A25 has none → "add an account" screen instead of the picker).
- 2026-12-21 (POCO): `Appium Settings app is not running after 5000ms` = `io.appium.settings` crashes without the location permission (`logcat -b crash`: FGS type location) → with the operator's OK, `pm grant io.appium.settings` `ACCESS_COARSE_LOCATION` + `ACCESS_FINE_LOCATION`. A heads-up notification of another app can swallow a tap on the top bar (gear): re-run and delete the capture.
- 2026-12-23 (POCO): location in use with no test running = `io.appium.settings` keeps its location foreground service (`dumpsys activity services io.appium.settings` → `types=0x00000008`) after the session → `onComplete` force-stops it (`stopAppiumSettings`); a run killed midway skips the hook: `adb shell am force-stop io.appium.settings`. Keep the location permission, the helper crashes without it.
- 2026-12-23 (A25): `guess "x" got no answer` / `element_not_interactable` with the app already on Level up or Result = the game ended between two reads of one poll, and wdio waited 10 s + 5 s for the gone element → inside a polling condition read ONE `getPageSource()` (`GamePage.nodeIn`), never one call per element. Same for a notice that expires: `waitForGone('notice_success')` hung 13 s on it (6.15, 2026-12-25) → poll the page source.
- 2026-12-23: a run went on after `adb install` failed in `onPrepare` (adb daemon down) = wdio only logs an ordinary hook error → `stopRunOnError` rethrows it as `SevereServiceError`, which stops the run. No `apk-used.json` in the run folder = no traceable APK, the result does not count.
- 2026-12-23 (A25): first Google sign-in of an account with the app shows a consent page (name, e-mail, photo) → 4.11 stops with `google_consent_needed`; with the account owner's OK, one run with `GOOGLE_CONSENT=1`. `@no_browser` turns the browsers off with `pm disable-user` and `afterScenario` restores them and the default one; a run killed midway: `adb shell pm enable <package>` (the log line `browsers turned off` lists them).

- 2026-12-25 (A25): a run right after another, or after one that was killed, finds port 4723 busy (`EADDRINUSE`) → wait for the port to be free, with a limit; an Appium left by your own killed run is stopped by its PID, never someone else's. No "Spec Files … passed" line = nothing ran.
- 2026-12-25 (A25): `app data not cleared after installing the APK` stopped a few runs before any test; green when repeated, cause not investigated.
- 2026-12-25 (A25): a Google sign-in prompt ("Você está tentando fazer login?") covered the app mid-run (page source of `com.google.android.gms`) → never answer it: it belongs to the account owner; tell the operator and stop using the phone until they settle it.

## 12. Editing `.agents/*.md`, `README.md` and `docs/*.md` by tool `[R-EDIT]`
- UTF-8 with LF; never `perl -0pi` with `:encoding` on an insertion block; PowerShell `WriteAllText` with `UTF8Encoding($false)`, backtick text only in single quotes; after any automated edit `grep -c 'Ã'` and a plausible `git diff --stat`; `rm` never with a raw `"$VAR"/...`.

## 14. Scenario routing `[R-ROUTE]`
| Screen / area (app) | Owning feature |
|---|---|
| Home (guest) | `1.home.feature` |
| Game (keyboard, hints, hangman, win/lose), guided first game | `2.game.feature` |
| Points and levels | `3.levels.feature` |
| Login (dev QA login, D-36), nickname (R2) | `4.account.feature` |
| Word of the day (R2) | `5.daily.feature` |
| Rankings (R2) | `6.ranking.feature` |
| Settings (dark mode, account section, R2) | `8.settings.feature` (account/sign-out flows stay in `4.account.feature`) |
| Offline (no connection, R3 practice) | `7.offline.feature` |
- A request (`T-NNN`, a bug the operator reports) is first located in `PROJECT_CONTEXT.md` §6 (grep by screen/tag); then written in the owning feature at the next free index as `@wip` — never a new feature for one request, never left only as a backlog item.
