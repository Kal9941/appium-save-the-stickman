import { Given, When, Then } from '@wdio/cucumber-framework'
import { expect, driver } from '@wdio/globals'
import { GamePage, GAME, HINT_DIALOG } from '../pages/GamePage.js'
import { HomePage, HOME } from '../pages/HomePage.js'
import { ResultPage, RESULT } from '../pages/ResultPage.js'
import { LevelUpPage, LEVEL_UP } from '../pages/LevelUpPage.js'
import { SupabaseService } from '../services/SupabaseService.js'
import { QaAccountService } from '../services/QaAccountService.js'
import { launchApp, waitForStartScreen, killApp } from '../support/appLifecycle.js'
import { disableNetwork, shell, switchRadiosOn } from '../support/device.js'
import { GuidePage, GUIDE } from '../pages/GuidePage.js'
import { SettingsPage, SETTINGS } from '../pages/SettingsPage.js'
import { TEXTS } from './8.settings.steps.js'
import { freeNickname, noticeText } from './4.account.steps.js'
import { expectOwnRowRanked } from './6.ranking.steps.js'
import { loadEnv } from '../support/loadEnv.js'

const env = loadEnv()
const game = () => new GamePage(driver)
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'.split('')
// Least frequent letters in Portuguese first, so 2.3 reaches the loss quickly and practically never wins.
const RARE_FIRST = 'kwyxqjzhfgvbpdlctmnusrioea'.split('')

// "Ação-Já" → "ACAO-JA": the keyboard matches letters without accents (db §6 D-13).
const normalize = (text) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase()

// Snapshot of what identifies the game on screen.
async function snapshot() {
  return {
    category: await game().textOf(GAME.category),
    word: await game().wordDescription(),
    errorsLeft: await game().errorsLeft(),
  }
}

// ---- shared

When('the player starts a game', async function () {
  await new HomePage(driver).tapPlay()
  await game().waitUntilLoaded()
  this.game = await snapshot()
  this.guesses = []
})

When('the player guesses the letters {string}', async function (letters) {
  for (const letter of letters.split(',').map((l) => l.trim())) {
    this.guesses.push(await game().guess(letter))
  }
})

Then('every guessed key is disabled', async function () {
  expect(this.guesses.length).toBeGreaterThan(0)
  for (const { letter } of this.guesses) expect(await game().keyEnabled(letter)).toBe(false)
})

Then('no hint has been shown yet', async () => {
  expect(await game().textOf(GAME.hintLabel)).toBe('Dicas')
  expect(await game().textOf(GAME.hintEmpty)).toBe('Peça uma dica se travar.')
  expect(await game().count(GAME.hint(0))).toBe(0)
})

Then('the game (still )shows every error left', async () => {
  const { max_errors: max } = await SupabaseService.gameRules()
  expect(await game().textOf(GAME.errorsLeft)).toBe(`${max} erros restantes`)
  expect(await game().attribute(GAME.hangman, 'content-desc')).toBe(`Boneco com ${max} partes restantes`)
})

// ---- 2.1 A new game shows the category, every error left, the hidden word and no hints

Then('the game screen shows the title and the player\'s level', async () => {
  const [first] = await SupabaseService.levelConfig()
  expect(await game().textOf(GAME.title)).toBe('Partida')
  expect(await game().textOf(GAME.level)).toBe(`Nível ${first.level} · 0 pts`)
})

Then('the game shows one of the categories of the word pool', async function () {
  const names = await SupabaseService.categoryNames()
  const category = this.game.category.replace(/^Categoria: /, '')
  expect(this.game.category).toMatch(/^Categoria: /)
  expect(names).toContain(category)
})

Then('the word is fully hidden', async function () {
  // Nothing revealed yet: every group of the description is a hidden run (a hyphen or space may separate
  // runs), never a revealed letter.
  expect(this.game.word).toMatch(/^Palavra: /)
  const revealed = this.game.word.replace(/^Palavra: /, '').split(', ').filter((part) => /^\p{L}$/u.test(part))
  expect(revealed).toEqual([])
  expect(GamePage.hiddenCount(this.game.word)).toBeGreaterThan(0)
})

Then('every key of the keyboard is enabled', async () => {
  for (const letter of ALPHABET) expect(await game().keyEnabled(letter)).toBe(true)
})

// ---- 2.2 Each guessed letter disables its key and either reveals letters or costs one error

Then('each guess either revealed letters or cost exactly one error', async function () {
  for (const g of this.guesses) {
    expect(g.ended).toBe(false)
    const hit = g.errorsAfter === g.errorsBefore && g.hiddenAfter < g.hiddenBefore
    const miss = g.errorsAfter === g.errorsBefore - 1 && g.hiddenAfter === g.hiddenBefore
    expect({ letter: g.letter, hitXorMiss: hit !== miss }).toEqual({ letter: g.letter, hitXorMiss: true })
  }
})

// ---- 2.3 Running out of errors loses the game and reveals the word with no points

When('the player keeps guessing letters until the game is over', async function () {
  for (const letter of RARE_FIRST) {
    const outcome = await game().guess(letter)
    this.guesses.push(outcome)
    if (outcome.ended) break
  }
  await new ResultPage(driver).waitUntilLoaded()
})

Then('the result screen says the game was lost with 0 points', async function () {
  const result = new ResultPage(driver)
  expect(await result.textOf(RESULT.title)).toBe('Não foi dessa vez')
  expect(await result.textOf(RESULT.wordLabel)).toBe('O boneco sumiu. A palavra era')
  expect(await result.textOf(RESULT.total)).toBe('0')
  expect(await result.textOf(RESULT.totalLabel)).toBe('Pontos desta palavra')
  // Win-only rows are absent on a loss.
  expect(await result.count(RESULT.base)).toBe(0)
  expect(await result.count(RESULT.bonus)).toBe(0)
})

Then('the revealed word contains every letter that hit and none that missed', async function () {
  const { max_errors: max } = await SupabaseService.gameRules()
  const word = normalize(await new ResultPage(driver).textOf(RESULT.word))
  expect(word.length).toBeGreaterThan(0)
  // The guess that ended a lost game is the last miss.
  const misses = this.guesses.filter((g) => g.ended || g.errorsAfter < g.errorsBefore).map((g) => g.letter.toUpperCase())
  const hits = this.guesses.filter((g) => !g.ended && g.errorsAfter === g.errorsBefore).map((g) => g.letter.toUpperCase())
  expect(misses.length).toBe(max)
  for (const letter of misses) expect({ letter, inWord: word.includes(letter) }).toEqual({ letter, inWord: false })
  for (const letter of hits) expect({ letter, inWord: word.includes(letter) }).toEqual({ letter, inWord: true })
})

Then('the result screen shows the category of the game', async function () {
  expect(await new ResultPage(driver).textOf(RESULT.category)).toBe(this.game.category)
})

When('the player goes back home from the result screen', async () => {
  await new ResultPage(driver).tapHome()
})

Then('the home screen still shows 0 points', async () => {
  const home = new HomePage(driver)
  await home.waitUntilLoaded()
  expect(await home.textOf(HOME.points)).toBe('0 pts')
})

// ---- 2.4 Confirming a hint shows the first hint without spending an error

When('the player opens the hint dialog', async () => {
  await game().openHintDialog()
})

Then('the hint dialog asks to spend the hint cost', async () => {
  const { hint_cost: cost } = await SupabaseService.gameRules()
  expect(await game().textOf(HINT_DIALOG.title)).toBe(`Usar uma dica por ${cost} pontos?`)
  expect(await game().labelOf(HINT_DIALOG.confirm)).toBe('Usar dica')
  expect(await game().labelOf(HINT_DIALOG.cancel)).toBe('Agora não')
})

When('the player confirms the hint', async () => {
  await game().tap(HINT_DIALOG.confirm)
  await game().waitForGone(HINT_DIALOG.title)
})

Then('the first hint is shown as hint 1 of the level\'s maximum', async () => {
  const [first] = await SupabaseService.levelConfig()
  expect((await game().textOf(GAME.hint(0))).length).toBeGreaterThan(0)
  expect(await game().textOf(GAME.hintLabel)).toBe(`Dica 1 de ${first.max_hints}`)
  expect(await game().count(GAME.hintEmpty)).toBe(0)
})

// ---- 2.5 Cancelling the hint dialog shows no hint

When('the player cancels the hint', async () => {
  await game().tap(HINT_DIALOG.cancel)
})

Then('the hint dialog is closed', async () => {
  await game().waitForGone(HINT_DIALOG.title)
  expect(await game().count(HINT_DIALOG.title)).toBe(0)
})

// ---- 2.6 Leaving a game and playing again resumes the same game

When('the player leaves the game and plays again', async () => {
  await game().tapBack()
  const home = new HomePage(driver)
  await home.waitUntilLoaded()
  await home.tapPlay()
  await game().waitUntilLoaded()
})

Then('the same game is resumed with its category, word and errors left', async function () {
  const last = this.guesses[this.guesses.length - 1]
  const resumed = await snapshot()
  expect(resumed.category).toBe(this.game.category)
  expect(resumed.errorsLeft).toBe(last.errorsAfter)
  expect(GamePage.hiddenCount(resumed.word)).toBe(last.hiddenAfter)
})

// ---- 2.7 Killing the app mid-game and playing again resumes the same game

When('the app is killed and reopened and the player plays again', async () => {
  // killApp (am force-stop) kills the process without clearing storage: the guest session survives, the game lives
  // on the server (D-18).
  await killApp(driver)
  await launchApp(driver)
  expect(await waitForStartScreen(driver)).toBe('home_text_title')
  const home = new HomePage(driver)
  await home.waitUntilLoaded()
  await home.tapPlay()
  await game().waitUntilLoaded()
})

// ---- 2.8 A win in under three seconds gives no points (T-026)

// Fixed first word of the QA account (db §9, S-001): BALÃO.
const QA_FIRST_WORD_KEYS = ['b', 'a', 'l', 'o']
// Above the db's `min_action_interval_ms` (250) plus the round trip, so no key is tapped while the previous
// guess is still in flight.
const FAST_TAP_INTERVAL_MS = 450
const MAX_FAST_GAMES = 3

// The clock runs on the server from the start of the game: the keys are located in a first game, the account
// is reset (new game, same first word) and the keys are then tapped by coordinates in one W3C action.
When('the player wins the first QA word as fast as the keyboard allows', async function () {
  const home = new HomePage(driver)
  await home.tapPlay()
  await game().waitUntilLoaded()
  expect(await game().textOf(GAME.category)).toBe('Categoria: Teste QA')
  const centers = []
  for (const key of QA_FIRST_WORD_KEYS) {
    const { l, t, r, b } = GamePage.bounds(await game().attribute(GAME.key(key), 'bounds'))
    centers.push({ x: Math.round((l + r) / 2), y: Math.round((t + b) / 2) })
  }

  // One guess slower than the interval (network spike, 2.2 s on 2026-12-21) makes the app ignore the next taps,
  // and that game can no longer end in time: it is abandoned and a new one is played. Only an UNFINISHED game is
  // replayed; a finished one goes to the assertions whatever its result.
  await driver.updateSettings({ waitForIdleTimeout: 0 })
  try {
    for (let attempt = 1; attempt <= MAX_FAST_GAMES; attempt++) {
      await game().tapBack()
      await home.waitUntilLoaded()
      expect((await QaAccountService.resetPlayer(this.qaPoints)).totalPoints).toBe(this.qaPoints)
      await home.tapPlay()
      await driver.waitUntil(async () => (await game().count(GAME.word)) > 0, { timeout: 15000, interval: 50 })
      await driver.performActions([{
        type: 'pointer',
        id: 'finger',
        parameters: { pointerType: 'touch' },
        actions: centers.flatMap(({ x, y }) => [
          { type: 'pointerMove', duration: 0, x, y },
          { type: 'pointerDown', button: 0 },
          { type: 'pause', duration: 40 },
          { type: 'pointerUp', button: 0 },
          { type: 'pause', duration: FAST_TAP_INTERVAL_MS },
        ]),
      }])
      const finished = await new ResultPage(driver).waitForVisible(RESULT.title, 5000).then(() => true, () => false)
      if (finished) return
      console.log(`2.8 game ${attempt} did not finish in time (slow guess), playing a new one`)
    }
    throw new Error(`no game finished in ${MAX_FAST_GAMES} tries: guesses slower than ${FAST_TAP_INTERVAL_MS}ms`)
  } finally {
    await driver.updateSettings({ waitForIdleTimeout: 10000 })
  }
})

Then('the result screen says the win was too fast to score', async () => {
  const result = new ResultPage(driver)
  expect(await result.textOf(RESULT.title)).toBe('Acertou!')
  expect(await result.textOf(RESULT.noScore)).toBe('Rápido demais! Vitórias em menos de 3 segundos não valem pontos.')
  expect(await result.count(RESULT.total)).toBe(0)
})

// ---- 2.9 / 2.10 / 2.11 QA word list (db §9, S-001): level up, accented letters, hint limit

const QA_FIRST_WORD = 'BALÃO' // easy
const signedInt = (text) => Number(text.replace(/[^\d−-]/g, '').replace('−', '-'))

When(/^the player uses (\d+) hints?$/, async function (count) {
  this.hints = Number(count)
  for (let i = 0; i < this.hints; i++) {
    await game().scrollGameContentUntilVisible(GAME.hintButton)
    await game().openHintDialog()
    await game().tap(HINT_DIALOG.confirm)
    await game().waitForGone(HINT_DIALOG.title)
    await game().waitForVisible(GAME.hint(i))
  }
  // An open hint scrolls the content to its end: the errors left go back into view before any guess.
  await game().scrollGameContentUntilVisible(GAME.errorsLeft, 'up')
})

When('the player wins the first QA word after missing the letter {string}', async function (miss) {
  const loadedAt = Date.now()
  const { min_scored_game_ms: minMs } = await SupabaseService.gameRules()
  expect(await game().textOf(GAME.category)).toBe('Categoria: Teste QA')
  const missed = await game().guess(miss)
  expect(missed.errorsAfter).toBe(missed.errorsBefore - 1)
  const last = QA_FIRST_WORD_KEYS[QA_FIRST_WORD_KEYS.length - 1]
  for (const key of QA_FIRST_WORD_KEYS.slice(0, -1)) {
    const hit = await game().guess(key)
    expect({ key, ended: hit.ended, errors: hit.errorsAfter }).toEqual({ key, ended: false, errors: hit.errorsBefore })
  }
  // A win under `min_scored_game_ms` is worth nothing (2.8): never finish before it.
  await driver.waitUntil(async () => Date.now() - loadedAt > minMs, { timeout: minMs + 5000, interval: 250 })
  expect((await game().guess(last)).ended).toBe(true)
})

Then('the level up screen shows the new level and its word mix', async function () {
  const levels = await SupabaseService.levelConfig()
  const before = levels.filter((l) => l.min_points <= this.qaPoints).pop()
  const next = levels.find((l) => l.level === before.level + 1)
  this.newLevel = next
  const page = new LevelUpPage(driver)
  await page.waitUntilLoaded()
  expect(await page.textOf(LEVEL_UP.you)).toBe('Você subiu para o')
  expect(await page.textOf(LEVEL_UP.level)).toBe(`Nível ${next.level}`)
  await page.scrollUntilVisible(LEVEL_UP.mix('hard'))
  expect(await page.textOf(LEVEL_UP.mix('easy'))).toBe(`Fáceis ${next.easy_pct}%`)
  expect(await page.textOf(LEVEL_UP.mix('medium'))).toBe(`Médias ${next.medium_pct}%`)
  expect(await page.textOf(LEVEL_UP.mix('hard'))).toBe(`Difíceis ${next.hard_pct}%`)
})

When('the player continues from the level up screen', async () => {
  await new LevelUpPage(driver).tapContinue()
  await new ResultPage(driver).waitUntilLoaded()
})

Then('the result screen shows the score breakdown of an easy word with 1 miss and 1 hint', async function () {
  const rules = await SupabaseService.gameRules()
  const { easy } = await SupabaseService.difficultyPoints()
  const errorsLeft = rules.max_errors - 1
  const bonus = Math.min(errorsLeft * rules.error_bonus, rules.max_error_bonus)
  const total = easy + bonus - rules.hint_cost
  const result = new ResultPage(driver)
  expect(await result.textOf(RESULT.title)).toBe('Acertou!')
  expect(await result.textOf(RESULT.word)).toBe(QA_FIRST_WORD)
  expect(await result.textOf(`${RESULT.base}_label`)).toBe('Palavra fácil')
  expect(signedInt(await result.textOf(RESULT.base))).toBe(easy)
  expect(await result.textOf(`${RESULT.bonus}_label`)).toBe(`${errorsLeft} erros sobrando`)
  expect(signedInt(await result.textOf(RESULT.bonus))).toBe(bonus)
  expect(await result.textOf(`${RESULT.hints}_label`)).toBe('1 dica usada')
  expect(signedInt(await result.textOf(RESULT.hints))).toBe(-rules.hint_cost)
  expect(await result.textOf(RESULT.total)).toBe(`+${total} pts`)
  this.newTotal = this.qaPoints + total
  await result.scrollUntilVisible(RESULT.level)
  expect(await result.textOf(RESULT.level)).toBe(`Nível ${this.newLevel.level} · ${this.newTotal} pts`)
  await result.scrollUntilVisible(RESULT.home)
})

Then('the home screen shows the new total and the new level', async function () {
  const home = new HomePage(driver)
  await home.waitUntilLoaded()
  // Home shows the previous profile until its reload answers.
  await driver.waitUntil(async () => (await home.textOf(HOME.points).catch(() => '')) === `${this.newTotal} pts`, {
    timeout: 15000, interval: 500, timeoutMsg: `home did not show ${this.newTotal} pts within 15000ms`,
  })
  expect(await home.textOf(HOME.level)).toBe(`Nível ${this.newLevel.level}`)
})

Then('the word shows the letters A and Ã and still hides the other three', async function () {
  expect(this.game.category).toBe('Categoria: Teste QA')
  expect(await game().wordDescription()).toBe('Palavra: 1 letra oculta, A, 1 letra oculta, Ã, 1 letra oculta')
})

Then('the game shows {int} hints as the maximum of level {int} and offers no other hint', async function (count, level) {
  const config = (await SupabaseService.levelConfig()).find((l) => l.level === level)
  expect(config.max_hints).toBe(count)
  await game().scrollGameContentUntilVisible(GAME.hintNone)
  expect(await game().textOf(GAME.hintNone)).toBe('Sem mais dicas')
  expect(await game().textOf(GAME.hintLabel)).toBe(`Dica ${count} de ${count}`)
  expect(await game().count(GAME.hintButton)).toBe(0)
  expect(await game().count(GAME.hint(count))).toBe(0)
})

// ---- 2.12 / 2.13 Words in the app's language (T-041, R6-09)

const categoryName = (text) => text.replace(/^[^:]+: /, '')

// One `event game language <code>` per game started or resumed, in order (the log starts empty in every scenario).
export async function loggedGameLanguages() {
  const log = String(await shell(driver, 'run-as', [env.app.appPackage, 'cat', 'files/forca.log']))
  return [...log.matchAll(/ event game language (\S+)/g)].map((m) => m[1])
}

// `world.gameLanguages` = what the log must show so far.
export async function expectGameOpenedIn(world, language) {
  const { code, category } = TEXTS[language]
  world.gameLanguages = [...(world.gameLanguages ?? []), code]
  expect(await loggedGameLanguages()).toEqual(world.gameLanguages)
  expect(world.game.category.startsWith(category)).toBe(true)
  expect(await SupabaseService.categoryNamesIn(code)).toContain(categoryName(world.game.category))
}

// The texts are in the new language, the game (category, letters, errors, logged language) is still the old one.
export async function expectSameGameFrom(world, wordLanguage, textLanguage) {
  await game().waitUntilLoaded()
  const { code } = TEXTS[wordLanguage]
  world.gameLanguages = [...world.gameLanguages, code]
  const last = world.guesses.at(-1)
  const now = await snapshot()
  expect(await game().textOf(GAME.title)).toBe(TEXTS[textLanguage].game)
  expect(now.category).toBe(`${TEXTS[textLanguage].category}${categoryName(world.game.category)}`)
  expect(now.errorsLeft).toBe(last.errorsAfter)
  expect(GamePage.hiddenCount(now.word)).toBe(last.hiddenAfter)
  for (const { letter } of world.guesses) expect(await game().keyEnabled(letter)).toBe(false)
  expect(await loggedGameLanguages()).toEqual(world.gameLanguages)
}

Then('the new game has a word in {string}', async function (language) {
  await expectGameOpenedIn(this, language)
})

Then('the same game with the {string} word comes back with its texts in {string}', async function (wordLanguage, textLanguage) {
  await expectSameGameFrom(this, wordLanguage, textLanguage)
})

// Idle wait off from the tap on: the notice lasts ~3.5 s (`noticeText` turns it back on).
When('the player taps play with no word in the language', async () => {
  const home = new HomePage(driver)
  await home.waitUntilLoaded()
  await driver.updateSettings({ waitForIdleTimeout: 0 })
  await home.tapPlay()
})

Then('the no words notice is shown in {string}', async (language) => {
  expect(await noticeText('notice_error')).toBe(TEXTS[language].noWord)
})

Then('the player is back on the home screen and no game was started', async () => {
  await new HomePage(driver).waitUntilLoaded()
  expect(await game().count(GAME.word)).toBe(0)
  expect(await loggedGameLanguages()).toEqual([])
})

// ---- 2.14–2.18 Guided first game and welcome bonus (T-042, R6-10)
// The guide's word is fixed in the app (MAÇÃ in Portuguese), played on the device; only the bonus reaches the server.

const guide = () => new GuidePage(driver)
const GUIDE_WORD = 'MAÇÃ'
const GUIDE_STEPS = 7
// Letters not in MAÇÃ, besides the E of step 4.
const GUIDE_MISSES = ['K', 'W', 'Y', 'X', 'Z', 'J', 'H']
const ALL_STEPS = Array.from({ length: GUIDE_STEPS }, (_, i) => `step ${i + 1}`)

// `event guide <...>` lines of the app log, in order ("step 1", "finished", "bonus granted"…).
async function loggedGuide() {
  const log = String(await shell(driver, 'run-as', [env.app.appPackage, 'cat', 'files/forca.log']))
  return [...log.matchAll(/ event guide ([^\r\n]+)/g)].map((m) => m[1].trim())
}

async function expectGuideStep(n, balloon) {
  expect(await guide().balloonWhen(balloon)).toBe(balloon)
  expect(await guide().textOf(GUIDE.step)).toBe(`Passo ${n} de ${GUIDE_STEPS}`)
}

async function expectGuideIntro() {
  expect(await guide().textOf(GUIDE.title)).toBe('Oi! Eu sou o Boneco.')
  expect(await guide().textOf(GUIDE.body)).toBe('Descubra a palavra antes que eu suma.')
  expect(await guide().labelOf(GUIDE.skip)).toBe('Pular')
}

const FREE_BALLOON = 'Agora é com você. Me salve!'

// Step 7 has only the short balloon beside the figure, with no "Passo 7 de 7" (app design), until the first key.
async function expectFreeStep() {
  expect(await guide().balloonWhen(FREE_BALLOON)).toBe(FREE_BALLOON)
  expect(await guide().labelOf(GUIDE.skip)).toBe('Pular')
  expect((await loggedGuide()).at(-1)).toBe(`step ${GUIDE_STEPS}`)
}

// Steps 1 to 6, each with its text and its effect on the board; ends on the free step 7.
async function playGuidedSteps() {
  const { max_errors: max, hint_cost: cost } = await SupabaseService.gameRules()
  await expectGuideIntro()
  await guide().tapNew(GUIDE.start)
  await expectGuideStep(2, `São ${GUIDE_WORD.length} letras, e a categoria já ajuda. Toque no A.`)
  expect(await game().textOf(GAME.title)).toBe('Partida')
  expect(await game().textOf(GAME.category)).toBe('Categoria: Frutas')
  expect(GamePage.hiddenCount(await game().wordDescription())).toBe(GUIDE_WORD.length)
  await guide().tapNew(GAME.key('A'))
  await expectGuideStep(3, 'Boa! Uma letra abre todas as iguais, até com acento.')
  expect(await game().wordDescription()).toBe('Palavra: 1 letra oculta, A, 1 letra oculta, Ã')
  await guide().tapNew(GUIDE.next)
  await expectGuideStep(4, 'Agora vamos errar de propósito. Toque no E.')
  await guide().tapNew(GAME.key('E'))
  await expectGuideStep(5, `Ai! Cada erro leva um pedaço de mim. No ${max}º, eu sumo.`)
  expect(await game().errorsLeft()).toBe(max - 1)
  await guide().tapNew(GUIDE.next)
  await expectGuideStep(6, `Travou? Use uma dica. Ela custa ${cost} pontos, mas esta é por minha conta.`)
  await guide().tapNew(GAME.hintButton)
  await expectFreeStep()
  expect(await game().count(HINT_DIALOG.dialog)).toBe(0)
  expect((await game().textOf(GAME.hint(0))).length).toBeGreaterThan(0)
}

async function expectGuideWon() {
  await guide().waitForVisible(GUIDE.word)
  expect(await guide().textOf(GUIDE.title)).toBe('Você me salvou!')
  expect(await guide().textOf(GUIDE.word)).toBe(GUIDE_WORD)
  await guide().waitForGone(GUIDE.loadingBonus)
}

When('the new player taps play', async () => {
  const home = new HomePage(driver)
  await home.waitUntilLoaded()
  await home.tapPlay()
  await guide().waitForVisible(GUIDE.start, 20000)
})

When('the player follows the guide up to the free step', async () => {
  await playGuidedSteps()
})

When('the player finds the last letters of the guide', async () => {
  await guide().playLetter('M')
  await guide().playLetter('C')
})

Then('the guide is won with the welcome bonus and the values of the next games', async () => {
  const rules = await SupabaseService.gameRules()
  const points = await SupabaseService.difficultyPoints()
  await expectGuideWon()
  expect(await guide().textOf(GUIDE.bonus)).toBe(`+${rules.welcome_bonus_points} pts`)
  expect(await guide().textOf(GUIDE.bonusLabel)).toBe('Bônus de boas-vindas')
  await guide().scrollUntilVisible(GUIDE.ruleHint)
  expect(await guide().textOf(GUIDE.ruleWord)).toBe(`+${points.easy}, +${points.medium} ou +${points.hard}`)
  expect(await guide().textOf(GUIDE.ruleErrors)).toBe(`+${rules.error_bonus}`)
  expect(await guide().textOf(GUIDE.ruleHint)).toBe(`−${rules.hint_cost}`)
  expect((await loggedGuide()).slice(-2)).toEqual(['finished', 'bonus granted'])
})

When('the guest goes through the sign-in, the example ranking and the example history', async () => {
  await guide().tapNew(GUIDE.continue)
  await guide().waitForVisible(GUIDE.later)
  expect(await guide().textOf(GUIDE.title)).toBe('Quer guardar seus pontos e entrar no ranking?')
  expect(await guide().labelOf(GUIDE.google)).toBe('Entrar com Google')
  await guide().tapNew(GUIDE.later)
  const ranking = 'É assim que funciona: tem ranking do dia, da semana e do mês. Para aparecer nele, entre com uma conta quando quiser.'
  expect(await guide().balloonWhen(ranking)).toBe(ranking)
  expect(await guide().textOf(GUIDE.example)).toBe('Exemplo')
  await guide().tapNew(GUIDE.next)
  await guide().waitForVisible(GUIDE.home)
  expect(await guide().textOf(GUIDE.title)).toBe('Meu histórico')
  expect(await guide().textOf(GUIDE.example)).toBe('Exemplo')
  expect(await guide().labelOf(GUIDE.play)).toBe('Jogar valendo pontos')
})

When('the player goes home from the guide', async () => {
  await guide().tapNew(GUIDE.home)
})

// Home reloads the profile after the guide: poll the points, assert the last read.
async function expectHomePoints(points) {
  const home = new HomePage(driver)
  await home.waitUntilLoaded()
  let shown = ''
  await driver.waitUntil(async () => {
    shown = await home.textOf(HOME.points).catch(() => shown)
    return shown === `${points} pts`
  }, { timeout: 15000, interval: 500 }).catch(() => {})
  expect(shown).toBe(`${points} pts`)
}

Then('the home screen shows the points of the welcome bonus', async () => {
  await expectHomePoints((await SupabaseService.gameRules()).welcome_bonus_points)
})

// A normal game logs its language, the guide never does; the guide log does not grow.
async function expectNormalGame(guideBefore) {
  await game().waitUntilLoaded()
  expect(await game().count(GUIDE.balloon)).toBe(0)
  expect(await game().count(GUIDE.step)).toBe(0)
  for (const letter of ['a', 'e']) expect(await game().keyEnabled(letter)).toBe(true)
  expect((await loggedGameLanguages()).length).toBeGreaterThan(0)
  expect(await loggedGuide()).toEqual(guideBefore)
}

Then('playing again opens a normal game instead of the guide', async () => {
  const before = await loggedGuide()
  await new HomePage(driver).tapPlay()
  await expectNormalGame(before)
})

// ---- 2.15

When('the player misses until the stickman is gone', async () => {
  const { max_errors: max } = await SupabaseService.gameRules()
  for (const letter of GUIDE_MISSES.slice(0, max - 1)) await guide().playLetter(letter)
})

Then('the guide offers to try again', async () => {
  const lost = 'Eu sumi! Sem problema: tente de novo.'
  expect(await guide().balloonWhen(lost)).toBe(lost)
  expect(await guide().labelOf(GUIDE.retry)).toBe('Tentar de novo')
  expect(await loggedGuide()).toEqual(ALL_STEPS)
})

When('the player tries the guide again', async () => {
  await guide().tapNew(GUIDE.retry)
})

Then('the guide is back at the start of the free step', async () => {
  const { max_errors: max } = await SupabaseService.gameRules()
  await expectFreeStep()
  expect(await game().errorsLeft()).toBe(max - 1)
  expect(await game().wordDescription()).toBe('Palavra: 1 letra oculta, A, 1 letra oculta, Ã')
  expect(await game().keyEnabled(GUIDE_MISSES[0])).toBe(true)
  expect(await game().keyEnabled('E')).toBe(false)
})

// ---- 2.16

When('the player skips the guide', async () => {
  await expectGuideIntro()
  await guide().tapNew(GUIDE.skip)
})

Then('a normal game opens with no welcome bonus', async () => {
  await expectNormalGame(['step 1', 'skipped'])
})

Then('the home screen still shows no points', async () => {
  await expectHomePoints(0)
})

// ---- 2.17 The app reads the system's network state: radios off, not the per-package firewall

When('the device loses its whole network', async () => {
  await disableNetwork(driver, { radios: true })
})

Then('the guide is won with the bonus waiting for the connection', async () => {
  const { welcome_bonus_points: bonus } = await SupabaseService.gameRules()
  await expectGuideWon()
  expect(await guide().textOf(GUIDE.bonusPending)).toBe(`Seus ${bonus} pontos chegam quando a conexão voltar.`)
  expect(await guide().count(GUIDE.bonus)).toBe(0)
  expect((await loggedGuide()).slice(-2)).toEqual(['finished', 'bonus pending'])
})

When('the player continues from the guide without a connection', async () => {
  await guide().tapNew(GUIDE.continue)
  await new HomePage(driver).waitForVisible(HOME.title, 20000)
})

// The notice lasts ~3.5 s and comes as soon as the network does: idle wait off, and no wait for the network first.
When('the connection comes back and the bonus notice is shown', async () => {
  const { welcome_bonus_points: bonus } = await SupabaseService.gameRules()
  await driver.updateSettings({ waitForIdleTimeout: 0 })
  await switchRadiosOn(driver)
  await guide().waitForVisible('notice_success', 75000)
  expect(await noticeText('notice_success')).toBe(`Seus ${bonus} pontos de boas-vindas chegaram!`)
})

// ---- 2.18

Given('the QA account has a nickname, 0 points and no welcome bonus', async function () {
  expect((await QaAccountService.resetPlayer(0)).totalPoints).toBe(0)
  this.nickname = freeNickname()
  expect((await QaAccountService.setNickname(this.nickname)).nickname).toBe(this.nickname)
  await QaAccountService.markTurnsSeen() // or the turn cards of closed periods cover the ranking (R5-06)
})

When('the player replays the guide from the settings screen', async () => {
  const settings = new SettingsPage(driver)
  await settings.scrollUntilVisible(SETTINGS.howto)
  expect(await settings.labelOf(SETTINGS.howto)).toBe('Como jogar Refaça a partida guiada')
  await settings.tap(SETTINGS.howto)
  await guide().waitForVisible(GUIDE.start, 20000)
})

Then('the guide shows the real ranking with the account\'s row and the bonus', async function () {
  const { welcome_bonus_points: bonus } = await SupabaseService.gameRules()
  await guide().tapNew(GUIDE.continue)
  const mine = 'Este é você! Tem ranking do dia, da semana e do mês.'
  expect(await guide().balloonWhen(mine)).toBe(mine)
  expect(await guide().count(GUIDE.example)).toBe(0)
  expect((await QaAccountService.ranking('daily')).me.totalPoints).toBe(bonus)
  await expectOwnRowRanked('daily', this.nickname)
})

When('the player goes on to the example history', async () => {
  await guide().tapNew(GUIDE.next)
  await guide().waitForVisible(GUIDE.home)
  expect(await guide().textOf(GUIDE.example)).toBe('Exemplo')
})

Then('the guide is won with no bonus card', async () => {
  await expectGuideWon()
  await guide().scrollUntilVisible(GUIDE.ruleHint) // the whole screen seen before the absence (`[R-AFP]`)
  for (const tag of [GUIDE.bonusCard, GUIDE.bonus, GUIDE.bonusPending]) {
    expect({ tag, count: await guide().count(tag) }).toEqual({ tag, count: 0 })
  }
  expect((await loggedGuide()).slice(-2)).toEqual(['finished', 'bonus already'])
})
