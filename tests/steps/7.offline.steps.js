import { When, Then } from '@wdio/cucumber-framework'
import { expect, driver } from '@wdio/globals'
import { OfflinePage, OFFLINE } from '../pages/OfflinePage.js'
import { HomePage, HOME } from '../pages/HomePage.js'
import { GamePage, GAME, HINT_DIALOG } from '../pages/GamePage.js'
import { ResultPage, RESULT } from '../pages/ResultPage.js'
import { practiceCandidates, practiceWords } from '../support/practicePack.js'
import { disableNetwork, restoreNetwork, hasValidatedNetwork } from '../support/device.js'
import { launchApp, killApp } from '../support/appLifecycle.js'
import { loadEnv } from '../support/loadEnv.js'
import { TEXTS } from './8.settings.steps.js'
import { loggedGameLanguages } from './2.game.steps.js'

const env = loadEnv()
const offline = () => new OfflinePage(driver)
const game = () => new GamePage(driver)
const result = () => new ResultPage(driver)

// ---- 7.1 Opening the app without a connection shows the offline screen and retry recovers it

When('the device loses its connection and the app is reopened', async () => {
  await disableNetwork(driver)
  await killApp(driver)
  await launchApp(driver)
})

Then('the offline screen is shown with its title, retry button and footer', async () => {
  await offline().waitUntilLoaded()
  expect(await offline().textOf(OFFLINE.title)).toBe('Sem conexão')
  expect(await offline().labelOf(OFFLINE.retry)).toBe('Tentar de novo')
  expect(await offline().labelOf(OFFLINE.practice)).toBe('Treinar sem internet') // R3-01, `T-011`
  expect(await offline().textOf(OFFLINE.footer)).toBe('No treino as palavras não valem pontos nem entram no ranking.')
  expect(await offline().count(HOME.progressCard)).toBe(0)
})

// The network may take a while to be usable again (AGENTS.md §10): retry is tapped again while the offline
// screen comes back, with an explicit exit condition (`R-WAIT`).
When('the connection returns and the player taps retry', async function () {
  await restoreNetwork(driver)
  // Retry reopens the screen that failed (app §10.3): Home in 7.1, Game in 7.2.
  const target = this.offlineFrom === 'game' ? GAME.word : HOME.progressCard
  await driver.waitUntil(async () => {
    if ((await offline().count(target)) > 0) return true
    if ((await offline().count(OFFLINE.retry)) > 0) await offline().tap(OFFLINE.retry)
    return false
  }, { timeout: 60000, interval: 4000, timeoutMsg: 'screen that failed not back 60000ms after the connection returned' })
})

// ---- 7.2 Starting a game without a connection shows the offline screen and retry opens the game

When('the device loses its connection and the player starts a game', async function () {
  await disableNetwork(driver)
  await new HomePage(driver).tapPlay()
  this.offlineFrom = 'game'
})

Then('the game screen is shown', async () => {
  const game = new GamePage(driver)
  await game.waitUntilLoaded()
  expect(await game.textOf(GAME.title)).toBe('Partida')
  expect(await game.count(OFFLINE.title)).toBe(0)
})

// ---- 7.3–7.6 Offline practice (app R3-01 + pack B-007, `T-011`/`T-012`)
// The practice Result reads the system's VALIDATED flag, which the per-package firewall leaves on: these
// scenarios turn the phone's radios off (`disableNetwork({ radios: true })`, USB phone or AVD only).
// The word is identified by its free first hint in the pack read from the APK under test (practicePack.js).

const PRACTICE_BADGE = 'Treino · sem pontos'
const RARE_FIRST = 'kwyxqjzhfgvbpdlctmnusrioea'.split('')
// Keyboard letters of a word: accents and cedilla fold to the base key (Ç → C, Ã → A).
const baseLetters = (word) => [...new Set(word.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z]/g, ''))]

When('the device loses its whole network and the app is reopened', async () => {
  await disableNetwork(driver, { radios: true })
  await killApp(driver)
  await launchApp(driver)
  await offline().waitUntilLoaded()
})

When('the player starts practicing', async function () {
  await offline().tap(OFFLINE.practice)
  await game().waitUntilLoaded()
  this.practiceHints = 0
})

Then('the practice game shows its badge and title without a level', async () => {
  expect(await game().textOf(GAME.practiceBadge)).toBe(PRACTICE_BADGE)
  expect(await game().textOf(GAME.title)).toBe('Treino')
  expect(await game().count(GAME.level)).toBe(0)
  expect(await game().labelOf(GAME.hintButton)).toBe('Dica grátis')
  expect(await game().errorsLeft()).toBe(5)
})

// Free hint: shown at once, never through `hint_dialog`. A tap within 1 s of the last free hint is ignored as an
// accidental double tap (`T-014`): wait until 1.1 s have passed since the last one (condition, `R-WAIT`).
const FREE_HINT_GUARD_MS = 1000
async function waitFreeHintGuard(world) {
  const since = world.lastFreeHintAt ?? 0
  await driver.waitUntil(async () => Date.now() - since >= FREE_HINT_GUARD_MS + 100, {
    timeout: 5000, interval: 100, timeoutMsg: 'free hint guard did not elapse',
  })
}

async function takeFreeHint(world) {
  const index = world.practiceHints
  await waitFreeHintGuard(world)
  await game().tap(GAME.hintButton)
  await game().waitForVisible(GAME.hint(index))
  expect(await game().count(HINT_DIALOG.dialog)).toBe(0)
  world.lastFreeHintAt = Date.now()
  world.practiceHints++
  return game().textOf(GAME.hint(index))
}

When('the player uses every free hint', async function () {
  // Read before any hint: an open hint scrolls the content to the hint card (app T-017).
  this.category = (await game().textOf(GAME.category)).replace(/^Categoria: /, '')
  this.wordLength = GamePage.hiddenCount(await game().wordDescription())
  this.hintTexts = []
  // Stop on the label "Dica N de N", always on screen. "Sem mais dicas" sits below the hint card and, on a
  // short screen (Samsung A25, regression 2026-12-17), is outside the tree until scrolled: never the gate.
  const hintLabel = async () => /Dica (\d+) de (\d+)/.exec(await game().textOf(GAME.hintLabel).catch(() => '')) ?? null
  for (;;) {
    const label = await hintLabel()
    if (label && label[1] === label[2]) break
    if (this.hintTexts.length >= 3) throw new Error('a 4th free hint was offered (the practice allows up to 3)')
    this.hintTexts.push(await takeFreeHint(this))
    // The label settles on the hint just taken before it is read as the stop condition (`R-WAIT`).
    await driver.waitUntil(async () => Number((await hintLabel())?.[1]) === this.hintTexts.length, {
      timeout: 5000, interval: 250, timeoutMsg: `hint label did not reach "Dica ${this.hintTexts.length} de …"`,
    })
  }
})

Then('the free hints showed the pack word\'s hints in order and none is left', async function () {
  const words = practiceCandidates(this.category, this.wordLength, this.hintTexts)
  expect(words.length).toBeGreaterThan(0) // the hints shown are a pack word's hints, in order
  expect(this.hintTexts.length).toBe(words[0].hints.length)
  await game().scrollGameContentUntilVisible(GAME.hintNone)
  expect(await game().textOf(GAME.hintNone)).toBe('Sem mais dicas')
  expect(await game().count(HINT_DIALOG.dialog)).toBe(0)
  await game().scrollGameContentUntilVisible(GAME.errorsLeft, 'up')
  expect(await game().textOf(GAME.errorsLeft)).toBe('5 erros restantes') // a free hint costs no error
})

// Category + word length + free hints until a single pack word is left (first hints repeat in a category).
When('the player identifies the practice word by its free hints', async function () {
  const category = (await game().textOf(GAME.category)).replace(/^[^:]+: /, '')
  const length = GamePage.hiddenCount(await game().wordDescription())
  const hints = []
  let words = []
  do {
    hints.push(await takeFreeHint(this))
    words = practiceCandidates(category, length, hints, this.practiceLanguage)
  } while (words.length > 1 && hints.length < 3)
  if (words.length !== 1) throw new Error(`practice pack: ${words.length} words in "${category}" (${length} letters) with hints ${JSON.stringify(hints)}`)
  this.practiceWord = words[0]
})

When('the player wins the practice word', async function () {
  for (const letter of baseLetters(this.practiceWord.word)) {
    if (!(await game().keyEnabled(letter))) continue
    if ((await game().guess(letter)).ended) break
  }
  await result().waitUntilLoaded()
})

When('the player loses the practice word', async function () {
  const inWord = new Set(baseLetters(this.practiceWord.word))
  for (const letter of RARE_FIRST.filter((l) => !inWord.has(l))) {
    if ((await game().guess(letter)).ended) break
  }
  await result().waitUntilLoaded()
})

async function expectPracticeResult(world, { won, errors }) {
  expect(await result().textOf(RESULT.practiceBadge)).toBe(PRACTICE_BADGE)
  expect(await result().textOf(RESULT.title)).toBe(won ? 'Acertou!' : 'Não foi dessa vez')
  expect(await result().textOf(RESULT.word)).toBe(world.practiceWord.word)
  expect(await result().textOf(RESULT.practiceErrors)).toBe(`${errors} de 5`)
  expect(await result().textOf(RESULT.practiceHints)).toBe(String(world.practiceHints))
  expect(await result().count(RESULT.pointsCard)).toBe(0)
  expect(await result().count(RESULT.level)).toBe(0)
  await result().scrollUntilVisible(RESULT.practiceNote)
  expect(await result().textOf(RESULT.practiceNote)).toBe('Treino não vale pontos. Com internet, a próxima vale.')
}

Then('the practice result shows a win with no errors and the hints used, without points', async function () {
  await expectPracticeResult(this, { won: true, errors: 0 })
})

Then('the practice result shows a loss with every error and the hints used, without points', async function () {
  await expectPracticeResult(this, { won: false, errors: 5 })
})

Then('the practice result offers the next word and leaving the practice', async () => {
  await result().scrollUntilVisible(RESULT.practiceExit)
  expect(await result().labelOf(RESULT.practiceNext)).toBe('Próxima palavra')
  expect(await result().labelOf(RESULT.practiceExit)).toBe('Sair do treino')
  expect(await result().count(RESULT.onlineCard)).toBe(0)
  expect(await result().count(RESULT.playOnline)).toBe(0)
})

// Two taps in a row on the same spot: the second must not hit the Offline screen's button underneath.
When('the player double taps leaving the practice', async () => {
  const el = await result().scrollUntilVisible(RESULT.practiceExit)
  const { x, y } = await el.getLocation()
  const { width, height } = await el.getSize()
  const point = { x: Math.round(x + width / 2), y: Math.round(y + height / 2) }
  await driver.execute('mobile: clickGesture', point)
  await driver.execute('mobile: clickGesture', point).catch(() => {})
})

When('the player goes back with the system button', async () => {
  await driver.back()
})

Then('the offline screen is shown and the practice is gone', async () => {
  await offline().waitUntilLoaded()
  expect(await offline().count(GAME.practiceBadge)).toBe(0)
  expect(await offline().count(RESULT.practiceBadge)).toBe(0)
  expect(await offline().labelOf(OFFLINE.practice)).toBe('Treinar sem internet')
})

When('the player misses one letter of the practice word', async function () {
  const inWord = new Set(baseLetters(this.practiceWord.word))
  const letter = RARE_FIRST.find((l) => !inWord.has(l))
  const outcome = await game().guess(letter)
  expect(outcome.errorsAfter).toBe(4)
  this.practiceErrors = 1
})

// restoreNetwork waits for a validated network (device.js, the way the app reads it); asserted here too.
When('the device gets its network back', async () => {
  await restoreNetwork(driver)
  expect(await hasValidatedNetwork(driver)).toBe(true)
})

Then('the practice game is unchanged', async () => {
  expect(await game().textOf(GAME.practiceBadge)).toBe(PRACTICE_BADGE)
  expect(await game().textOf(GAME.title)).toBe('Treino')
  expect(await game().count(GAME.level)).toBe(0)
  expect(await game().textOf(GAME.errorsLeft)).toBe('4 erros restantes')
})

Then('the practice result shows a win with one error, the hints used and that the internet is back', async function () {
  await expectPracticeResult(this, { won: true, errors: 1 })
  await result().scrollUntilVisible(RESULT.playOnline)
  expect(await result().textOf(RESULT.onlineTitle)).toBe('Conexão disponível') // `T-014` (was "A internet voltou")
  expect(await result().labelOf(RESULT.playOnline)).toBe('Jogar valendo pontos')
  expect(await result().labelOf(RESULT.practiceNext)).toBe('Continuar treinando')
  expect(await result().count(RESULT.practiceExit)).toBe(0)
})

When('the player plays online from the practice result', async () => {
  await result().tap(RESULT.playOnline)
  await game().waitUntilLoaded()
})

Then('a normal game with the level is shown', async () => {
  expect(await game().textOf(GAME.title)).toBe('Partida')
  expect(await game().textOf(GAME.level)).toMatch(/^Nível \d+ · \d+ pts$/)
  expect(await game().count(GAME.practiceBadge)).toBe(0)
})

When('the player goes back from the game', async () => {
  await game().tapBack()
})

Then('the home screen is shown with its progress', async () => {
  await new HomePage(driver).waitForVisible(HOME.progressCard, 20000)
  expect(await offline().count(OFFLINE.title)).toBe(0)
})

// ---- 7.7 A fast double tap on the free hint gives one hint; a tap after 1 s gives the next (`T-014`)

When('the player double taps the free hint fast', async function () {
  const el = await game().waitForVisible(GAME.hintButton)
  const { x, y } = await el.getLocation()
  const { width, height } = await el.getSize()
  const point = { x: Math.round(x + width / 2), y: Math.round(y + height / 2) }
  await driver.execute('mobile: clickGesture', point)
  await driver.execute('mobile: clickGesture', point)
  this.doubleTapAt = Date.now()
})

// The first hint must appear (sentinel); the second must stay absent through the whole guard window and a margin
// (every poll checked, `[R-AFP]`).
Then('only one free hint is shown', async function () {
  await game().waitForVisible(GAME.hint(0))
  let polls = 0
  await driver.waitUntil(async () => {
    polls++
    if ((await game().count(GAME.hint(1))) > 0) throw new Error('a second free hint appeared after a fast double tap')
    return Date.now() - this.doubleTapAt >= FREE_HINT_GUARD_MS + 1000
  }, { timeout: 10000, interval: 200 })
  expect(polls).toBeGreaterThan(1)
  expect(await game().count(HINT_DIALOG.dialog)).toBe(0)
  expect(await game().textOf(GAME.hintLabel)).toMatch(/^Dica 1 de \d+$/)
  this.practiceHints = 1
  this.lastFreeHintAt = this.doubleTapAt
})

When('the player taps the free hint again after a second', async function () {
  await takeFreeHint(this)
})

Then('the second free hint is shown', async () => {
  expect(await game().count(GAME.hint(1))).toBe(1)
  expect(await game().textOf(GAME.hintLabel)).toMatch(/^Dica 2 de \d+$/)
  expect(await game().count(HINT_DIALOG.dialog)).toBe(0)
})

// ---- 7.8 Practice in the app's language (T-043, R6-09): each language has its own pack in the APK

Then('the offline screen is in {string} and offers the practice', async (language) => {
  const text = TEXTS[language].offline
  expect(await offline().textOf(OFFLINE.title)).toBe(text.title)
  expect(await offline().labelOf(OFFLINE.retry)).toBe(text.retry)
  expect(await offline().labelOf(OFFLINE.practice)).toBe(text.practice)
  expect(await offline().textOf(OFFLINE.footer)).toBe(text.footer)
})

Then('the practice game is in {string}', async function (language) {
  const { code, category, practice } = TEXTS[language]
  this.practiceLanguage = code
  expect(await game().textOf(GAME.practiceBadge)).toBe(practice.badge)
  expect(await game().textOf(GAME.title)).toBe(practice.title)
  expect(await game().labelOf(GAME.hintButton)).toBe(practice.hint)
  const shown = await game().textOf(GAME.category)
  expect(shown.startsWith(category)).toBe(true)
  expect(practiceWords(code).map((w) => w.category)).toContain(shown.slice(category.length))
  expect(await loggedGameLanguages()).toEqual([code])
})

Then('the practice result in {string} shows the word won without points', async function (language) {
  const { practice } = TEXTS[language]
  expect(await result().textOf(RESULT.practiceBadge)).toBe(practice.badge)
  expect(await result().textOf(RESULT.title)).toBe(practice.won)
  expect(await result().textOf(RESULT.word)).toBe(this.practiceWord.word)
  expect(await result().count(RESULT.pointsCard)).toBe(0)
  await result().scrollUntilVisible(RESULT.practiceNote)
  expect(await result().textOf(RESULT.practiceNote)).toBe(practice.note)
})
