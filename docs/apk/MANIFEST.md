# Test APK manifest

> Written by app-jogo-forca scripts/publish-apk.sh; one block per APK, newest last.

## T-001_20261213-1922.apk
- Commit: cfe7925 · Built: 2026-12-13 19:22 · Flavor: devDebug · versionName 0.1.0
- Requests: T-001
- Changes since previous APK:
  - first APK
- SHA-256: 29c422067de761d65e17e0ba10092c8ef53e6cfe9a4edfdf1e57fa7e82b475a4

## T-003_20261213-2048.apk
- Commit: cea9eea · Built: 2026-12-13 20:48 · Flavor: devDebug · versionName 0.1.0
- Requests: T-003
- Changes since previous APK:
  - cea9eea feat(auth): add dev QA login and Google account session rules
  - 6c94945 docs(spec): approve R2 accounts and rankings design
  - 5c7ad67 docs(roadmap): move Play publication to R5, the last release
  - c869030 docs(agents): close R1 with T-001 passed and add the APK-per-update rule
- SHA-256: aba016f119323693023e074813483206bbedc776a6bd5d916a9258d054ae2031

## T-004_20261213-2108.apk
- Commit: 24fa810 · Built: 2026-12-13 21:08 · Flavor: devDebug · versionName 0.1.0
- Requests: T-004
- Changes since previous APK:
  - 24fa810 feat(auth): add Google sign-in, account switch and sign-out UI
  - f1371d8 docs(roadmap): record T-003 QA login request and its APK
- SHA-256: 9ca35c200bfb3ca0bbac649371afd5a9c5c1cb1d69b7db942a8815af9496e3ce

## T-005_20261214-0020.apk
- Commit: 1b48c60 · Built: 2026-12-14 00:20 · Flavor: devDebug · versionName 0.1.0
- Requests: T-005
- Changes since previous APK:
  - 1b48c60 feat(settings): add settings screen with dark mode, Google account and sign-out
  - 001d73e docs(roadmap): record T-004 Google UI request and its APK
- SHA-256: b562d4f5f734ed6e2c37861410ba1817d3cd1d4c2a3a54b3a36feb390bb7856a

## T-006_20261214-0023.apk
- Commit: 89a636a · Built: 2026-12-14 00:23 · Flavor: devDebug · versionName 0.1.0
- Requests: T-006
- Changes since previous APK:
  - 89a636a feat(auth): log why the Google sheet closed without a credential
  - c03d3e1 docs(roadmap): record T-005 settings request and its APK
- SHA-256: 3b79894abb94f987ab28ac5f567c8e6c762194d1c0d23ca792e48b64149d61c9

## T-007_20261214-0143.apk
- Commit: 7944ded · Built: 2026-12-14 01:43 · Flavor: devDebug · versionName 0.1.0
- Requests: T-007
- Changes since previous APK:
  - 7944ded fix(ranking): drop stale tab loads and keep Home on quiet refresh; close R2 nickname and rankings
  - 2b69ac3 feat(ranking): add ranking screen with daily and overall tabs and login dialog
  - 91d46d5 feat(nickname): add nickname dialog in Settings and Home footer
  - e3cec5d feat(ranking): add get_ranking repository, display mapping and loader
  - a65f8d0 feat(nickname): add nickname rules, editor and set_nickname call
  - 55f6e68 docs(plan): add R2 plan 2 nickname and rankings; close R2-01
  - 4eccf8a feat(ui): show notices at the top of the screen
  - 94ca67b fix(auth): pick the Google account once when it already has a user
  - 5de678f feat(diagnostics): add Firebase Crashlytics
  - 0793c29 feat(diagnostics): log app events, keep a dev history file and record crashes
  - 4c1ebde docs(roadmap): record T-006 credential log request and its APK
- SHA-256: 94f9e9d69461a8351ce78a8cda16086db0cb2f72516e29b6ba8b2044af0c4cd9

## T-008_20261214-0210.apk
- Commit: 7f0d9a4 · Built: 2026-12-14 02:11 · Flavor: devDebug · versionName 0.2.0.1 · versionCode 2
- Requests: T-008
- Changes since previous APK:
  - 7f0d9a4 feat(version): add 4-part version numbering and fix plan 2 review minors
  - 6653e38 docs(agents): require commit approval and suite check before changes
- SHA-256: 3a563fd47a9b16190a195ea384adc39144c283c246997ed5a1093222d399fbc0

## T-009_20261214-1436.apk
- Commit: 4cb99bc · Built: 2026-12-14 14:36 · Flavor: devDebug · versionName 0.3.0.1 · versionCode 3
- Requests: T-009
- Changes since previous APK:
  - 4cb99bc docs(roadmap): point R2 plan 3 records at 509a5fd and add word-of-the-day polish backlog
  - 509a5fd feat(daily): add word of the day card, daily game and daily result
- SHA-256: 9c61296198b5fb00605c0ab23e0c3d3e7c96834116f634d1589d5c9cf5094767

## T-010_20261214-1917.apk
- Commit: 0fc89c6+dirty · Built: 2026-12-14 19:17 · Flavor: devDebug · versionName 0.3.1.1 · versionCode 4
- Requests: T-010
- Changes since previous APK:
  - 0fc89c6 chore(skills): request-monitor reads pt-BR queues (ACF 2.3.1)
  - 8daf2f7 docs(agents): adopt ACF 2.3.0 rules and the request-monitor skill
  - 1ea2ce8 docs(agents): add Git Bash adb path and single-pop navigation lessons
  - 50e8169 docs(agents): adopt ACF 2.2.0 (profile rules, request queue archive, LOGS lint)
- SHA-256: 4451a739ce734861090a966d4f19a35daaa3a40846ac15a0a1d6125f99ce4dad

## T-011_20261214-2030.apk
- Commit: 2bc30fe+dirty · Built: 2026-12-14 20:30 · Flavor: devDebug · versionName 0.4.0.1 · versionCode 5
- Requests: T-011
- Changes since previous APK:
  - 2bc30fe docs(roadmap): point R2-05 records at 92151d8
  - 92151d8 fix(daily): polish the word of the day (R2-05)
- SHA-256: ed158cfb6e701b049fd0c2266d81c88e8ecf15e59d7bcbf932074a18a85a0299

## T-012_20261214-2133.apk
- Commit: 944b6fd+dirty · Built: 2026-12-14 21:33 · Flavor: devDebug · versionName 0.4.0.2 · versionCode 6
- Requests: T-012
- Changes since previous APK:
  - 944b6fd feat(practice): offline practice from the no-connection screen (R3-01)
- SHA-256: 777142617bbf08816b7017ad1a5c5b01d7cd4da4f5317f31c7b83a35f350cdaa

## T-013_20261214-2309.apk
- Commit: 5c27609+dirty · Built: 2026-12-14 23:09 · Flavor: devDebug · versionName 0.5.0.1 · versionCode 7
- Requests: T-013
- Changes since previous APK:
  - 5c27609 feat(engagement): streak and weekly ranking, app side (R4-01)
  - af82a9f feat(practice): adopt the db's 150-word practice pack (B-007)
- SHA-256: d4f323bc95a3e07061eaae6319359ede78770f43cf3e479877ff0b9edb951d52

## T-014_20261215-0130.apk
- Commit: 2a0d131+dirty · Built: 2026-12-15 01:30 · Flavor: devDebug · versionName 0.5.1.1 · versionCode 8
- Requests: T-014
- Changes since previous APK:
  - 2a0d131 docs(roadmap): R4-01 committed 5c27609, B-008 done, T-013 open
- SHA-256: eebc00868ae227de02d63c42d7643a24a0884888deb67c8a465b352c7da98a66

## T-016_20261217-2017.apk
- Commit: a0cc129+dirty · Built: 2026-12-17 20:17 · Flavor: devDebug · versionName 0.6.0.1 · versionCode 9
- Requests: T-016
- Changes since previous APK:
  - a0cc129 docs(roadmap): F-010 adopted, T-015 opened, R5-02 mockups approved
  - 7d5905e docs(roadmap): open R5 improvements, move the Play launch to R6
  - 8f621a6 docs(spec): R5 improvements design (nickname filter, daily reminder, email login)
  - 0b42081 docs(roadmap): record D-37 minimum app version and D-38 backward-compatible prod contract
  - d86553d docs: record T-013 and T-014 suite passes; refresh status counts
  - 9c2d6e7 fix(practice,ranking): deferred review minors; close R3 and R4
- SHA-256: 0b3e2ce08b5af702c62157329a80b3cb91d9d19e60941dbe74d513b50bc10ccc

## T-016_20261217-2036.apk
- Commit: a0cc129+dirty · Built: 2026-12-17 20:36 · Flavor: devDebug · versionName 0.6.0.1 · versionCode 9
- Requests: T-016
- Changes since previous APK:
  - (no new commits)
- SHA-256: 94da288a70837175c3b2f25e8025be9ceed99ff1397e80c04707c209870d8366

## T-017_20261217-2047.apk
- Commit: fe2baa0+dirty · Built: 2026-12-17 20:47 · Flavor: devDebug · versionName 0.6.1.1 · versionCode 10
- Requests: T-017
- Changes since previous APK:
  - fe2baa0 feat(reminder): daily-word reminder at 9:00 with a Settings toggle (R5-02)
- SHA-256: a56e84923d1c1cf0226310fc80899ce57510be354aafdd7118dabce20fb27860

## T-018_20261217-2344.apk
- Commit: 4df7022+dirty · Built: 2026-12-17 23:44 · Flavor: devDebug · versionName 0.7.0.1 · versionCode 11
- Requests: T-018
- Changes since previous APK:
  - 4df7022 fix(game): scroll to the hint card's end when a hint opens (Q-003)
- SHA-256: 4f1f990e64ab5b859630f298083503e6005ea5c9bc69162a6fafc257cd2e273b

## T-018_20261218-1124.apk
- Commit: 40a7899+dirty · Built: 2026-12-18 11:24 · Flavor: devDebug · versionName 0.7.0.2 · versionCode 12
- Requests: T-018
- Changes since previous APK:
  - 40a7899 feat(auth): email + password accounts with a 6-digit code (R5-03)
- SHA-256: 523f17cd4c19919caeb6e498f0f6914683832fd5d48c1ee72e68ad9e76b85f23

## T-018_20261218-1130.apk
- Commit: 40a7899+dirty · Built: 2026-12-18 11:30 · Flavor: devDebug · versionName 0.7.0.2 · versionCode 12
- Requests: T-018
- Changes since previous APK:
  - (no new commits)
- SHA-256: 1657190d12bb7928dfa85a1c086f748ef947b0b543b1cb9d7083d316dd4acede

## T-019_20261218-1237.apk
- Commit: 1948340+dirty · Built: 2026-12-18 12:37 · Flavor: devDebug · versionName 0.7.1.1 · versionCode 13
- Requests: T-019
- Changes since previous APK:
  - 1948340 fix(auth): strong password before the email code (B-010) and a neutral "Entrar" on Home
- SHA-256: 48fb803ab7dedb21a51d5c76901159a6450962db6b5f39035a88dc993dd5ad3d

## T-020_20261218-1345.apk
- Commit: 8cd9453+dirty · Built: 2026-12-18 13:45 · Flavor: devDebug · versionName 0.7.2.1 · versionCode 14
- Requests: T-020
- Changes since previous APK:
  - 8cd9453 feat(points): scoring help screen behind a "?" on Points (R5-04)
- SHA-256: 6fb9f372ad9fdaa8d7aa5e1b6785802dc09312f8a09b6fd374a8192d47808e38

## T-021_20261218-1355.apk
- Commit: 8cd9453+dirty · Built: 2026-12-18 13:55 · Flavor: devDebug · versionName 0.7.3.1 · versionCode 15
- Requests: T-021
- Changes since previous APK:
  - (no new commits)
- SHA-256: bdc310c7e0e4b0fd596be9393b481baa8e22d6685f18a39a3f45daa953f58c6a

## T-022_20261218-1441.apk
- Commit: 5e557b9+dirty · Built: 2026-12-18 14:41 · Flavor: devDebug · versionName 0.7.3.2 · versionCode 16
- Requests: T-022
- Changes since previous APK:
  - 5e557b9 feat(ranking,nickname): monthly ranking with turns and history; nickname change limit (R5-05, R5-06)
- SHA-256: 045fa39ee32e7246958106ed8d40d4151ea39c5d066e80b6031836664b23caa3

## T-023_20261218-1512.apk
- Commit: ec92f7a+dirty · Built: 2026-12-18 15:12 · Flavor: devDebug · versionName 0.7.4.1 · versionCode 17
- Requests: T-023
- Changes since previous APK:
  - ec92f7a fix(home): same gap above "Jogar" as between the cards; R6 operator setup and decisions D-47..D-52
- SHA-256: 49743eb3d6892fcc339b1c59395c5a9a7ae6906dfee236d8105fdbc9b9880eca

## T-024_20261218-1553.apk
- Commit: ec92f7a+dirty · Built: 2026-12-18 15:54 · Flavor: devDebug · versionName 0.7.4.2 · versionCode 18
- Requests: T-024
- Changes since previous APK:
  - (no new commits)
- SHA-256: 712479af29963e5aac4a403cf18eb08988ea81a50bafa47994ba58f25117ef52

## T-025_20261218-1615.apk
- Commit: ec92f7a+dirty · Built: 2026-12-18 16:15 · Flavor: devDebug · versionName 0.7.5.1 · versionCode 19
- Requests: T-025
- Changes since previous APK:
  - (no new commits)
- SHA-256: 9d713ddbfe06db151a181e34220b908fcede4f30c20caad41de083c5a8904c29

## T-026_20261218-1625.apk
- Commit: 80fb499+dirty · Built: 2026-12-18 16:25 · Flavor: devDebug · versionName 0.7.6.1 · versionCode 20
- Requests: T-026
- Changes since previous APK:
  - 80fb499 feat(level,layout): monthly level (R5-07), screen-fitted UI scale, portrait only, centred keyboard row
- SHA-256: da52cba5e4793ae6dbf2ddea07050e1ee6230a043d9eb82f17c68b7418117bb5

## T-027_20261220-2258.apk
- Commit: 3b60c05 · Built: 2026-12-20 22:58 · Flavor: devDebug · versionName 0.7.7.1 · versionCode 21
- Requests: T-027
- Changes since previous APK:
  - 3b60c05 fix(email): clear notice when Auth cannot send the code (Q-006)
  - e826565 docs(readme): use the renamed db and suite repositories
  - b67ab1c docs(agents): archive acknowledged requests, acknowledge suite results, ACF 2.4.0
  - 62d40e5 docs(agents): session log, UI screen-size standard (D-53, D-54), T-024 acked
  - 6a01983 feat(result): anti-farm reason instead of "+0" (db B-013)
- SHA-256: 17511bebcd873a0f72cea2dcdc62ce6b3f1a90812888754d611aaa3040bdea8a

## T-028_20261220-2312.apk
- Commit: 8f19056 · Built: 2026-12-20 23:13 · Flavor: devDebug · versionName 0.7.7.2 · versionCode 22
- Requests: T-028
- Changes since previous APK:
  - 8f19056 feat(diagnostics): send log breadcrumbs and failed calls to Crashlytics
- SHA-256: b403193cb12efed4b056ca746305640f908f8e472dbd41246461667b236c0812

## T-029_20261220-2319.apk
- Commit: f232493 · Built: 2026-12-20 23:20 · Flavor: devDebug · versionName 0.7.7.3 · versionCode 23
- Requests: T-029
- Changes since previous APK:
  - f232493 feat(auth): hide email login while there is no Auth SMTP (D-56, db B-014)
- SHA-256: c6ba2c801bc700ce3faefedc4ae79d699373486856ffaeb17183171f747ab94c

## T-030_20261221-1749.apk
- Commit: e4a67d0 · Built: 2026-12-21 17:50 · Flavor: devDebug · versionName 0.8.0.1 · versionCode 24
- Requests: T-030
- Changes since previous APK:
  - e4a67d0 feat(update): block versions below the server minimum (R6-06)
  - b1616b7 ci: install only platform-tools and android-37.1
  - bf0db14 ci: run unit tests and lint on GitHub Actions, add MIT license
  - da5b42f docs(readme): match the test distribution table to the 398 tests
  - faef507 chore: keep device serials and LAN IPs out of the public repo
  - 93f1dd9 docs(agents): POCO wifi adb address, acknowledge T-018, track T-029
- SHA-256: f5de08561fd6a5d71b9a3e764ebe0d21435cb9b549c2d909f28d08e0acb3b7c5

## T-031_20261221-1808.apk
- Commit: 48602b6 · Built: 2026-12-21 18:08 · Flavor: devDebug · versionName 0.9.0.1 · versionCode 25
- Requests: T-031
- Changes since previous APK:
  - 48602b6 feat(settings): delete the account and its data from the app (R6-03)
- SHA-256: 881ac50999e82b2b73540eecf28cdc2dca667d1175b760a6fcfdd304c7a7efed

## T-032_20261221-1912.apk
- Commit: 1fdd017 · Built: 2026-12-21 19:13 · Flavor: devDebug · versionName 0.9.1.1 · versionCode 26
- Requests: T-032
- Changes since previous APK:
  - 1fdd017 fix(auth): ignore a late 401 of a replaced session (Q-007)
  - 3cc812d docs(roadmap): record the prod smoke and archive B-009
- SHA-256: ddaae33562f8381ae89224b8e11d500e565524e2616711f33150a87eb612f5b6

## T-033_20261221-2003.apk
- Commit: c591075 · Built: 2026-12-21 20:03 · Flavor: devDebug · versionName 0.9.1.2 · versionCode 27
- Requests: T-033
- Changes since previous APK:
  - c591075 build(release): shrink with R8 and sign with the upload key (R6-02)
- SHA-256: e0726dd06fb76ba7aef98275de705652a8b505907f6563333a061fb576c742b1

## T-035_20261221-2216.apk
- Commit: 86a52aa+dirty · Built: 2026-12-21 22:18 · Flavor: devRelease · versionName 0.9.1.2 · versionCode 27
- Requests: T-035
- Changes since previous APK:
  - 86a52aa docs(agents): record T-025 and T-033, request T-034 and close P0-03
  - f810f96 chore(agents): ask before destructive commands (ACF hook)
  - 1f007ef docs(agents): adopt ACF v2.6.0 with guard rules
  - e8f129f docs(agents): adopt ACF v2.5.0 with drift checks
- SHA-256: 0fc07e7c24a2f7256710df4bca5d6255c36eecec804cca9332edc107bb7765de

## T-034_20261221-2219.apk
- Commit: 86a52aa+dirty · Built: 2026-12-21 22:19 · Flavor: devDebug · versionName 0.9.1.2 · versionCode 27
- Requests: T-034
- Changes since previous APK:
  - (no new commits)
- SHA-256: e0726dd06fb76ba7aef98275de705652a8b505907f6563333a061fb576c742b1

## T-037_20261222-1617.apk
- Commit: d2aaf56+dirty · Built: 2026-12-22 16:17 · Flavor: devDebug · versionName 0.9.1.4 · versionCode 29
- Requests: T-037
- Changes since previous APK:
  - d2aaf56 docs(agents): adopt ACF v2.8.0 (#1)
  - b723aa4 docs(agents): adopt ACF v2.7.0
  - f458e65 docs(agents): record the first signed bundle and the store images
  - d833f08 docs: record the first signed bundle for internal testing
  - 32438c3 docs(store): add the Play Store listing images
  - 9fca0f9 docs: close T-004 and record the Play Console app
  - e977275 docs(agents): record T-036 passed on the reduced build
  - be352a6 docs(agents): record T-034 and Q-008, T-036 blocked on a Google account
  - 0831eda docs(agents): record T-035 passed and request T-036
  - f5535dc chore(scripts): publish the reduced release build for the suite (T-035)
- SHA-256: dfca4918f4f5025222f04bfd531ede0c8634d3098a785144fcea8aaae600faae

## T-038_20261222-1705.apk
- Commit: 8bfa7b7 · Built: 2026-12-22 17:06 · Flavor: devDebug · versionName 0.9.2.1 · versionCode 30
- Requests: T-038
- Changes since previous APK:
  - 8bfa7b7 fix(theme): make the status bar icons follow the app theme
  - 6a66ba9 docs(release): record the production Google sign-in check (#4)
  - 44a36df feat(settings): add the privacy policy link (#3)
  - 2055c2f docs(agents): adopt ACF v2.9.0 (#2)
- SHA-256: 3f24b5a419a5892ec358fc9280cd9b5800e93b3b1ecfaa4bec557425c86685f3

## T-039_20261223-1904.apk
- Commit: 0c9eb61 · Built: 2026-12-23 19:04 · Flavor: devDebug · versionName 0.10.0.1 · versionCode 31
- Requests: T-039
- Changes since previous APK:
  - 0c9eb61 feat(ranking): report and hide nicknames, terms of use (#12)
  - a83427b docs(ranking): add the nickname report plan (#11)
  - 659a498 docs(ranking): add the nickname report design (#10)
  - 051f458 docs(release): close the Play policy compliance item (#9)
  - 912f41a chore(agents): adopt ACF v2.11.0 (#8)
  - f5aa071 docs(agents): anchor the test counts and adopt ACF v2.10.0 (#7)
  - b211e2e docs(release): record the closed test prerequisites (#6)
  - 1900633 fix(theme): make the status bar icons follow the app theme (#5)
- SHA-256: 124bdec3e7516b078aff485b1f296f474d4348e4f29b4b1ff84ec1f0a5fbd902

## T-040_20261224-1620.apk
- Commit: 73cbcdd+dirty · Built: 2026-12-24 16:21 · Flavor: devDebug · versionName 0.11.0.1 · versionCode 32
- Requests: T-040
- Changes since previous APK:
  - 73cbcdd feat(i18n): portuguese, english and spanish texts with a language option (#16)
  - 5998443 docs(i18n): add the languages plan, part 1 (#15)
  - ad8f359 docs(i18n): add the three languages design (#14)
  - fed831a docs(ranking): close the nickname reports item (#13)
- SHA-256: 80df7c5127a2dd4cb198776d01a2c4b2e9851f5f8af4772234f7edf53b3f4af8

## T-041_20261225-1744.apk
- Commit: 0eb4585 · Built: 2026-12-25 17:45 · Flavor: devDebug · versionName 0.12.0.1 · versionCode 33
- Requests: T-041
- Changes since previous APK:
  - 0eb4585 feat(i18n): words by language in games, word of the day and practice (#21)
  - 3149815 docs: archive Q-009 and record the result of T-040 (#20)
  - 639d58a ci: publish the test results as an allure report (#19)
  - 0a093fc ci: keep the junit results of every run for 90 days (#18)
  - 5843ef9 docs(agents): record languages part 1 and the 0.11.0.1 upload (#17)
- SHA-256: 48a70aaf803bc577f9b6806f1815d268e9d0d0cc6b3fb7daa37390dc018a2e21

## T-042_20261225-1941.apk
- Commit: 0a6b6be · Built: 2026-12-25 19:42 · Flavor: devDebug · versionName 0.13.0.1 · versionCode 34
- Requests: T-042
- Changes since previous APK:
  - 0a6b6be feat(guide): guided first game with a welcome bonus (#22)
- SHA-256: 77a807d8ce4fd99f6dc022af309b0e5561d52eea04821806e43652966ef40051

## T-043_20261225-2057.apk
- Commit: 9c9f19c · Built: 2026-12-25 20:57 · Flavor: devDebug · versionName 0.13.1.1 · versionCode 35
- Requests: T-043
- Changes since previous APK:
  - 9c9f19c fix(guide): close the minor findings and add practice in English and Spanish (#23)
- SHA-256: e05468e0d2a20d7fa8653b1ad92780163df0e7a4bc679eb4f0d0e548bb2c43c3
