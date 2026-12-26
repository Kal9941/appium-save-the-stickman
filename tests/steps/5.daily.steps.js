import { Given, When, Then } from '@wdio/cucumber-framework'
import { expect, driver } from '@wdio/globals'
import path from 'node:path'
import { BasePage } from '../pages/BasePage.js'
import { shell, notificationPermissionGranted } from '../support/device.js'
import { launchWithExtras } from '../support/appLifecycle.js'
import { loadEnv } from '../support/loadEnv.js'
import { HomePage } from '../pages/HomePage.js'
import { GamePage, GAME } from '../pages/GamePage.js'
import { ResultPage, RESULT } from '../pages/ResultPage.js'
import { RankingPage, RANKING, LOGIN_DIALOG } from '../pages/RankingPage.js'
import { DailyCard, DAILY } from '../pages/DailyCard.js'
import { NicknameDialog, NICKNAME } from '../pages/NicknameDialog.js'
import { QaAccountService } from '../services/QaAccountService.js'
import { freeNickname } from './4.account.steps.js'
import { expectGameOpenedIn, expectSameGameFrom } from './2.game.steps.js'

const env = loadEnv()
const home = () => new HomePage(driver)
const card = () => new DailyCard(driver)
const game = () => new GamePage(driver)
const result = () => new ResultPage(driver)
const ranking = () => new RankingPage(driver)

// Least frequent letters in Portuguese first (same order as 2.3): a miss comes fast, a win practically never.
const RARE_FIRST = 'kwyxqjzhfgvbpdlctmnusrioea'.split('')
const BADGE = 'Palavra do dia · ×2'

async function playUntilOver(world) {
  for (const letter of RARE_FIRST) {
    const outcome = await game().guess(letter)
    world.guesses.push(outcome)
    if (outcome.ended) break
  }
  await result().waitUntilLoaded()
}

async function expectLostDailyResult() {
  expect(await result().textOf(RESULT.dailyBadge)).toBe(BADGE)
  expect(await result().textOf(RESULT.title)).toBe('Não foi dessa vez')
  expect(await result().textOf(RESULT.total)).toBe('0')
  expect(await result().count(RESULT.dailyMultiplier)).toBe(0) // ×2 row only on a win
  expect(await result().count(RESULT.dailyRank)).toBe(0) // no position when lost
  await result().scrollUntilVisible(RESULT.dailyPosition)
  expect(await result().textOf(RESULT.dailyPosition)).toMatch(/^Você não pontuou hoje/)
  await result().scrollUntilVisible(RESULT.ranking)
  expect(await result().labelOf(RESULT.ranking)).toBe('Ver ranking')
  expect(await result().count(RESULT.next)).toBe(0) // "Ver ranking" replaces "Próxima palavra"
  const server = await QaAccountService.dailyStatus()
  expect({ state: server.state, won: server.won }).toEqual({ state: 'done', won: false })
}

// ---- shared

When('the player opens the word of the day', async function () {
  this.guesses = []
  await home().waitUntilLoaded()
  await card().open()
})

// ---- 5.1 A signed-in account sees the word of the day available on the home screen

Then('the word of the day card is available', async () => {
  await card().waitUntilShown()
  expect(await card().textOf(DAILY.title)).toBe(BADGE)
  expect(await card().textOf(DAILY.state)).toBe('Uma tentativa. Troca à meia-noite.')
  expect(await card().labelOf(DAILY.button)).toBe('Jogar agora')
  expect(await card().count(DAILY.position)).toBe(0)
  expect(await card().count(DAILY.retry)).toBe(0)
  expect((await QaAccountService.dailyStatus()).state).toBe('available')
})

// ---- 5.2 Leaving the word of the day after a miss shows it in progress on the home screen

Then('the game shows the word of the day badge', async () => {
  await game().waitUntilLoaded()
  expect(await game().textOf(DAILY.gameBadge)).toBe(BADGE)
  expect(await game().textOf(GAME.title)).toBe('Partida')
})

When('the player guesses letters until one misses', async function () {
  for (const letter of RARE_FIRST) {
    const outcome = await game().guess(letter)
    this.guesses.push(outcome)
    if (outcome.ended) throw new Error(`the word of the day ended on "${letter}" before a single miss`)
    if (outcome.errorsAfter < outcome.errorsBefore) {
      this.errorsLeft = outcome.errorsAfter
      return
    }
  }
  throw new Error('no letter missed the word of the day')
})

When('the player leaves the word of the day', async () => {
  await game().tapBack()
  await home().waitUntilLoaded()
})

Then('the word of the day card shows it in progress with the errors left', async function () {
  await card().waitUntilShown()
  const state = (n) => `${n} ${n === 1 ? 'erro restante' : 'erros restantes'}. Vale até a meia-noite.`
  // Home refreshes quietly when shown again: wait for the card to leave "available" (`R-WAIT`).
  await driver.waitUntil(async () => (await card().labelOf(DAILY.button).catch(() => '')) === 'Continuar', {
    timeout: 15000, interval: 500, timeoutMsg: 'the word of the day card did not switch to "Continuar" in 15000ms',
  })
  expect(await card().textOf(DAILY.state)).toBe(state(this.errorsLeft))
  const server = await QaAccountService.dailyStatus()
  expect({ state: server.state, errorsLeft: server.errorsLeft }).toEqual({ state: 'in_progress', errorsLeft: this.errorsLeft })
})

// ---- 5.3 Losing the word of the day shows its result, the daily ranking and the card done

// "the player keeps guessing letters until the game is over" is the shared 2.3 step (2.game.steps.js).

Then('the daily result says the word of the day was lost with 0 points', async function () {
  await expectLostDailyResult()
  this.word = await result().textOf(RESULT.word)
})

When('the player opens the ranking from the daily result', async () => {
  await QaAccountService.markTurnsSeen() // or the turn cards of closed periods cover the ranking (R5-06)
  await result().scrollUntilVisible(RESULT.ranking)
  await result().tap(RESULT.ranking)
  await ranking().waitUntilLoaded()
})

Then('the ranking opens on the daily tab', async () => {
  expect(await ranking().textOf(RANKING.title)).toBe('Ranking')
  expect(await ranking().selected(RANKING.tabDaily)).toBe(true)
  expect(await ranking().selected(RANKING.tabMonthly)).toBe(false)
})

When('the player goes back from the ranking', async () => {
  await ranking().tap(RANKING.back)
  await home().waitUntilLoaded()
})

Then('the word of the day card says it is done without points', async function () {
  await card().waitUntilShown()
  await driver.waitUntil(async () => (await card().textOf(DAILY.title).catch(() => '')) === 'Palavra do dia feita', {
    timeout: 15000, interval: 500, timeoutMsg: 'the word of the day card did not switch to "Palavra do dia feita" in 15000ms',
  })
  expect(await card().textOf(DAILY.state)).toMatch(new RegExp(`^${this.word} · não pontuou\\.`))
  expect(await card().count(DAILY.button)).toBe(0)
  expect(await card().count(DAILY.position)).toBe(0)
})

// ---- 5.4 Tapping the finished word of the day opens its result directly

Given('the player has lost the word of the day and gone back home', async function () {
  this.guesses = []
  await home().waitUntilLoaded()
  await card().open()
  await game().waitUntilLoaded()
  await playUntilOver(this)
  this.word = await result().textOf(RESULT.word)
  await result().tapHome()
  await home().waitUntilLoaded()
})

// `T-010` (a): the done card shows only `game_loading` until the Result, never the board. Every poll until the
// daily badge must find neither the word nor a key; at least one poll must have run (`[R-AFP]`).
When('the player opens the finished word of the day watching every frame', async function () {
  await home().waitUntilLoaded()
  await card().open()
  const board = 'android=new UiSelector().resourceIdMatches("^game_(text_word|key_[a-z])$")'
  this.frames = { polls: 0, boardSeen: [] }
  await driver.waitUntil(async () => {
    this.frames.polls++
    const seen = await driver.$$(board)
    for (const el of seen) this.frames.boardSeen.push(await el.getAttribute('resource-id').catch(() => '?'))
    return (await result().count(RESULT.dailyBadge)) > 0
  }, { timeout: 20000, interval: 50, timeoutMsg: 'the daily result badge did not appear in 20000ms after tapping the done card' })
})

Then('no frame showed the word or a key before the daily result', async function () {
  expect(this.frames.polls).toBeGreaterThan(0)
  expect(this.frames.boardSeen).toEqual([])
})

Then('the daily result of the lost word of the day is shown with no keyboard', async function () {
  await result().waitUntilLoaded()
  expect(await result().count(GAME.key('a'))).toBe(0)
  expect(await result().textOf(RESULT.word)).toBe(this.word)
  await expectLostDailyResult()
})

// ---- 5.5 A guest tapping the word of the day gets the login dialog and can dismiss it

Then('the word of the day card is locked for the guest', async () => {
  await card().waitUntilShown()
  expect(await card().textOf(DAILY.title)).toBe('Palavra do dia · pontos em dobro')
  expect(await card().textOf(DAILY.state)).toBe('Entre na sua conta para jogar e aparecer no ranking.')
  expect(await card().count(DAILY.button)).toBe(0)
})

// `T-010` (e): the locked card's dashed border is a visual check — the card's screenshot is attached to the
// report and saved under the session's report folder for a person to look at.
Then('the locked card screenshot is attached for a visual check', async function () {
  const el = await card().waitForVisible(DAILY.card)
  const file = path.join('tests', 'reports', process.env.SESSION_LABEL, 'daily-card-locked.png')
  await el.saveScreenshot(file)
  this.attach(await el.takeElementScreenshot(el.elementId), 'base64:image/png')
})

When('the guest taps the word of the day card', async () => {
  await card().open()
  await home().waitForVisible(LOGIN_DIALOG.title)
})

// ---- 5.6 Coming back to the home screen reads the word of the day once

// `T-010` (b): one `daily_status` per Home return. The app's debug log (`files/forca.log`, dev flavor) has one
// line per call; count the `rpc daily_status` lines after the LAST `event screen Home`, once the call landed
// and the card settled (exactly 1, never 0: `[R-AFP]`).
const readAppLog = async () => String(await shell(driver, 'run-as', [env.app.appPackage, 'cat', 'files/forca.log']))
const dailyReadsSinceHome = (log) => {
  const lines = log.split(/\r?\n/)
  const last = lines.map((l, i) => (/ event screen Home$/.test(l) ? i : -1)).filter((i) => i >= 0).pop()
  if (last === undefined) return null
  return lines.slice(last + 1).filter((l) => / rpc daily_status /.test(l)).length
}

Then('the app log shows a single word of the day read after the home screen came back', async () => {
  await home().waitUntilLoaded()
  await card().waitUntilShown()
  await driver.waitUntil(async () => (dailyReadsSinceHome(await readAppLog()) ?? 0) >= 1, {
    timeout: 15000, interval: 500, timeoutMsg: 'no "rpc daily_status" in the app log 15000ms after Home came back',
  })
  // A second call, if any, lands within the same refresh: keep reading for 3 s, leave early on a second one.
  let reads = 1
  for (let i = 0; i < 6 && reads === 1; i++) {
    await driver.pause(500) // polling interval inside a loop with an explicit exit condition (`R-WAIT`)
    reads = dailyReadsSinceHome(await readAppLog())
  }
  expect(reads).toBe(1)
})

// ---- Streak absence (R4-01, `T-013`): `qa_reset_player` deleted the QA games, so the streak is 0 — the card
// and the daily Result show no streak line. The card title / Result badge are the sentinels (`[R-AFP]`).

Then('the word of the day card shows no streak for an account without one', async () => {
  await card().waitUntilShown()
  expect((await QaAccountService.dailyStatus()).streak).toBe(0)
  expect(await card().count(DAILY.title)).toBe(1)
  expect(await card().count(DAILY.streak)).toBe(0)
  expect(await card().count(DAILY.streakNext)).toBe(0)
})

Then('the daily result shows no streak', async () => {
  expect(await result().count(RESULT.dailyBadge)).toBe(1)
  await result().scrollUntilVisible(RESULT.ranking)
  expect(await result().count(RESULT.streak)).toBe(0)
  expect(await result().count(RESULT.streakNext)).toBe(0)
  expect((await QaAccountService.dailyStatus()).streak).toBe(0)
})

Then('the locked card shows no streak', async () => {
  expect(await card().count(DAILY.title)).toBe(1)
  expect(await card().count(DAILY.streak)).toBe(0)
  expect(await card().count(DAILY.streakNext)).toBe(0)
})

// ---- 5.7 / 5.8 Streak with a seeded history (`T-013` items 1 and 2, db `S-003`)
// `qa_seed_streak(N)`: N won dailies ending yesterday; the QA daily word is always PORTA-RETRATO, so the suite
// wins it on purpose. 0 points keeps the win below level 2 (no Level up screen in between).

const QA_DAILY_WORD = 'PORTA-RETRATO'
const streakText = (n) => `Sequência de ${n} ${n === 1 ? 'dia' : 'dias'}`
const signedInt = (text) => Number(text.replace(/[^\d−-]/g, '').replace('−', '-'))

Given('the QA account has {int} points, a nickname and a {int}-day streak', async function (points, days) {
  expect((await QaAccountService.resetPlayer(points)).totalPoints).toBe(points)
  this.nickname = freeNickname()
  expect((await QaAccountService.setNickname(this.nickname)).nickname).toBe(this.nickname)
  const seeded = await QaAccountService.seedStreak(days)
  expect(seeded.streak).toBe(days)
  this.seeded = seeded
})

Then('the word of the day card shows a 2-day streak and the bonus of the third day', async function () {
  await card().waitUntilShown()
  const server = await QaAccountService.dailyStatus()
  expect({ state: server.state, streak: server.streak, nextMilestone: server.nextMilestone }).toEqual({ state: 'available', streak: 2, nextMilestone: 3 })
  expect(await card().textOf(DAILY.streak)).toBe(streakText(2))
  expect(await card().textOf(DAILY.streakNext)).toBe(`Acerte hoje e ganhe +${server.nextBonus} no 3º dia.`)
  expect(await card().labelOf(DAILY.button)).toBe('Jogar agora')
})

async function guessQaDailyWord() {
  await game().waitUntilLoaded()
  expect(await game().textOf(DAILY.gameBadge)).toBe(BADGE)
  const letters = [...new Set(QA_DAILY_WORD.toLowerCase().replace(/[^a-z]/g, ''))]
  for (const letter of letters) {
    const outcome = await game().guess(letter)
    if (outcome.ended) break
    expect(outcome.errorsAfter).toBe(outcome.errorsBefore) // every letter is in the word
  }
}

When('the player wins the QA word of the day', async function () {
  await guessQaDailyWord()
  await result().waitUntilLoaded()
})

Then('the daily result shows the doubled points, the 3-day streak bonus inside the total and the next bonus', async function () {
  expect(await result().textOf(RESULT.dailyBadge)).toBe(BADGE)
  expect(await result().textOf(RESULT.title)).toBe('Acertou!')
  expect(await result().textOf(RESULT.word)).toBe(QA_DAILY_WORD)
  expect(await result().textOf(RESULT.dailyMultiplier)).toBe('×2')
  const base = signedInt(await result().textOf(RESULT.base))
  const bonus = signedInt(await result().textOf(RESULT.bonus))
  expect(await result().count(RESULT.hints)).toBe(0)
  await result().scrollUntilVisible(RESULT.streak)
  expect(await result().textOf(`${RESULT.streak}_label`)).toBe(streakText(3))
  expect(await result().textOf(RESULT.streak)).toBe('+10')
  const server = await QaAccountService.dailyStatus()
  expect({ state: server.state, won: server.won, streak: server.streak, nextMilestone: server.nextMilestone }).toEqual({ state: 'done', won: true, streak: 3, nextMilestone: 7 })
  expect(server.points).toBe((base + bonus) * 2 + 10) // ×2 first, the streak bonus outside it
  expect(signedInt(await result().textOf(RESULT.total))).toBe(server.points)
  await result().scrollUntilVisible(RESULT.streakNext)
  expect(await result().textOf(RESULT.streakNext)).toBe(`Próximo bônus aos 7 dias: +${server.nextBonus}. Errar ou pular um dia zera a sequência.`)
  this.dailyPoints = server.points
  this.dailyPosition = server.position
})

When('the player goes home from the daily result', async () => {
  await result().scrollUntilVisible(RESULT.home)
  await result().tapHome()
  await home().waitUntilLoaded()
})

Then('the word of the day card shows it won with a 3-day streak and no next bonus', async function () {
  await card().waitUntilShown()
  await driver.waitUntil(async () => (await card().textOf(DAILY.title).catch(() => '')) === 'Palavra do dia feita', {
    timeout: 15000, interval: 500, timeoutMsg: 'the word of the day card did not switch to "Palavra do dia feita" in 15000ms',
  })
  expect(await card().textOf(DAILY.state)).toBe(`${QA_DAILY_WORD} · +${this.dailyPoints} pts. Volta à meia-noite.`)
  expect(await card().textOf(DAILY.streak)).toBe(streakText(3))
  expect(await card().count(DAILY.streakNext)).toBe(0)
  expect(typeof this.dailyPosition).toBe('number') // the account has a nickname
  expect(await card().textOf(DAILY.position)).toBe(`${this.dailyPosition}º`)
})

// ---- 5.9–5.11 Daily-word reminder (T-016 items 3–5)

// Dev launch extra `qa_notify=true` runs the 9:00 check at once, without restarting the task (app T-016);
// its outcome is one `Forca` log line: `reminder shown daily` | `reminder skipped <reason>`.
const REMINDER_TITLE = 'Palavra do dia'
const REMINDER_TEXT = 'A palavra do dia já está esperando por você.'
// The Android 13+ permission prompt is system UI (`com.android.permissioncontroller`): its own ids.
const PERMISSION_ALLOW = 'id=com.android.permissioncontroller:id/permission_allow_button'
const PERMISSION_MESSAGE = 'id=com.android.permissioncontroller:id/permission_message'

When('the daily reminder check runs now', async function () {
  await driver.getLogs('logcat') // clears: the next read returns only lines after the check
  await launchWithExtras(driver, { qa_notify: 'true' })
  let line = ''
  await driver.waitUntil(async () => {
    // `reminder run_now qa_notify` comes first; the outcome line is `reminder shown …` / `reminder skipped …`.
    const lines = (await driver.getLogs('logcat')).map((e) => e.message).filter((m) => /reminder (shown|skipped)/.test(m))
    if (lines.length) line = lines[lines.length - 1]
    return line !== ''
  }, { timeout: 20000, interval: 1000, timeoutMsg: 'no "reminder shown|skipped" line in the app log 20000ms after qa_notify' })
  this.reminderLog = line
})

Then('the app logged the reminder as shown', function () {
  expect(this.reminderLog).toContain('reminder shown daily')
})

Then('the app logged the reminder as skipped because the word was played', function () {
  expect(this.reminderLog).toContain('reminder skipped played')
})

// The shade is system UI: the notification is found by its own text, which is what is under test.
const shadeText = (text) => `android=new UiSelector().text("${text}")`

Then('the word of the day notification is in the shade', async () => {
  await driver.openNotifications()
  const title = await driver.$(shadeText(REMINDER_TITLE))
  await title.waitForDisplayed({ timeout: 10000, timeoutMsg: `no "${REMINDER_TITLE}" notification in the shade` })
  expect((await driver.$$(shadeText(REMINDER_TEXT))).length).toBeGreaterThan(0)
})

When('the player taps the word of the day notification', async () => {
  await (await driver.$(shadeText(REMINDER_TITLE))).click()
})

const appNotificationPosted = async () => new RegExp(`NotificationRecord\\(.*pkg=${env.app.appPackage.replace(/\./g, '\\.')}`)
  .test(String(await shell(driver, 'dumpsys', ['notification'])))

Then('there is no word of the day notification', async () => {
  // The skip log line already arrived (sentinel); a short window proves nothing is posted after it (`[R-AFP]`).
  const end = Date.now() + 3000
  while (Date.now() < end) {
    expect(await appNotificationPosted()).toBe(false)
    await driver.pause(500) // polling interval inside an observation window with an explicit end (`R-WAIT`)
  }
})

When('the player loses the word of the day and goes back home', async function () {
  this.guesses = []
  await home().waitUntilLoaded()
  await card().open()
  await game().waitUntilLoaded()
  await playUntilOver(this)
  await result().scrollUntilVisible(RESULT.home)
  await result().tapHome()
})

Then('the system asks for the notification permission', async () => {
  const allow = await driver.$(PERMISSION_ALLOW)
  await allow.waitForDisplayed({ timeout: 15000, timeoutMsg: 'no notification permission prompt back on Home' })
  expect(await (await driver.$(PERMISSION_MESSAGE)).isDisplayed()).toBe(true)
})

When('the player allows notifications', async () => {
  await (await driver.$(PERMISSION_ALLOW)).click()
})

Then('the home screen is shown with notifications allowed', async () => {
  await home().waitUntilLoaded()
  expect(await notificationPermissionGranted(driver)).toBe(true)
})

When('the player opens the finished word of the day and goes back home', async () => {
  await card().waitUntilShown()
  await card().open()
  await result().waitUntilLoaded()
  await result().scrollUntilVisible(RESULT.home)
  await result().tapHome()
  await home().waitUntilLoaded()
})

Then('the system does not ask for the notification permission again', async () => {
  // Home is back (sentinel); the prompt never appears during the window (`[R-AFP]`).
  const end = Date.now() + 5000
  while (Date.now() < end) {
    expect((await driver.$$(PERMISSION_ALLOW)).length).toBe(0)
    await driver.pause(500) // polling interval inside an observation window with an explicit end (`R-WAIT`)
  }
  expect(await home().count('home_text_title')).toBe(1)
})

// ---- 5.12 The word of the day won without a nickname (db S-006 `qa_clear_nickname`)

const RESULT_NICKNAME = 'result_button_nickname'
const nicknameDialog = () => new NicknameDialog(driver)

// No wait for the Result: the dialog that opens on arrival hides it from the dump.
When('the player without a nickname wins the QA word of the day', async () => {
  await guessQaDailyWord()
})

Then('the nickname dialog opens by itself over the daily result', async () => {
  await nicknameDialog().waitUntilOpen()
  expect(await nicknameDialog().textOf(NICKNAME.title)).toBe('Escolha seu apelido')
})

When('the player chooses not now in the nickname dialog', async () => {
  await nicknameDialog().tap(NICKNAME.cancel)
  await nicknameDialog().waitForGone(NICKNAME.field)
})

Then('the daily result invites the player to choose a nickname to enter the ranking', async () => {
  await result().waitUntilLoaded()
  expect(await result().textOf(RESULT.title)).toBe('Acertou!')
  await result().scrollUntilVisible(RESULT_NICKNAME)
  expect(await result().labelOf(RESULT_NICKNAME)).toBe('Escolher apelido')
  expect(await result().textOf(RESULT.dailyPosition)).toMatch(/^Escolha um apelido para entrar no ranking de hoje/)
  expect(await result().count(RESULT.dailyRank)).toBe(0)
  expect((await QaAccountService.dailyStatus()).position ?? null).toBe(null)
})

When('the player opens the nickname dialog from the daily result', async () => {
  await result().tap(RESULT_NICKNAME)
  await nicknameDialog().waitUntilOpen()
})

Then('the daily result shows the player\'s position instead of the invitation', async () => {
  await nicknameDialog().waitForGone(NICKNAME.field)
  await result().scrollUntilVisible(RESULT.dailyRank)
  const { position } = await QaAccountService.dailyStatus()
  expect(typeof position).toBe('number')
  expect(await result().textOf(RESULT.dailyRank)).toBe(`${position}º`)
  expect(await result().textOf(RESULT.dailyPosition)).toMatch(/^no ranking de hoje/)
  expect(await result().count(RESULT_NICKNAME)).toBe(0)
})

// ---- 5.13 One attempt a day, whatever the language (T-041, R6-09)

Then('the word of the day is a word in {string}', async function (language) {
  await game().waitUntilLoaded()
  expect(await game().count(DAILY.gameBadge)).toBe(1)
  this.game = { category: await game().textOf(GAME.category) }
  await expectGameOpenedIn(this, language)
  const server = await QaAccountService.dailyStatus()
  expect(server.state).toBe('in_progress')
  this.dailyGameId = server.gameId
})

Then('the same word of the day in {string} comes back with its texts in {string}', async function (wordLanguage, textLanguage) {
  await expectSameGameFrom(this, wordLanguage, textLanguage)
  expect(await game().count(DAILY.gameBadge)).toBe(1)
})

Then('the word of the day is over in every language with that single attempt', async function () {
  expect(await result().count(RESULT.dailyBadge)).toBe(1)
  expect(Number.isInteger(this.dailyGameId)).toBe(true)
  for (const language of ['pt', 'en', 'es']) {
    const { state, gameId } = await QaAccountService.dailyStatus(language)
    expect({ language, state, gameId }).toEqual({ language, state: 'done', gameId: this.dailyGameId })
  }
})

// Unlike "opens the word of the day", keeps the letters already guessed.
When('the player continues the word of the day', async () => {
  await home().waitUntilLoaded()
  await card().open()
})

When('the player finishes losing the word of the day', async function () {
  const tried = this.guesses.map((g) => g.letter)
  for (const letter of RARE_FIRST.filter((l) => !tried.includes(l))) {
    const outcome = await game().guess(letter)
    this.guesses.push(outcome)
    if (outcome.ended) break
  }
  await result().waitUntilLoaded()
})
