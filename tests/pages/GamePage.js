// Game screen (route `GameRoute`) and its hint dialog. Tags: app-save-the-stickman/.agents/PROJECT_CONTEXT.md §10.5.
// A used key only exposes `enabled="false"` in the UI tree (its "certa"/"errada" state description is not
// in the dump), so hit/miss is read from the errors counter and the word's content description.
import { BasePage } from './BasePage.js'

export const GAME = {
  back: 'game_button_back',
  title: 'game_text_title',
  level: 'game_text_level',
  practiceBadge: 'game_text_practice_badge', // R3-01, `T-011`
  loading: 'game_loading',
  category: 'game_text_category',
  hangman: 'game_image_hangman',
  errorsLeft: 'game_text_errors_left',
  word: 'game_text_word',
  hintCard: 'game_card_hint',
  hintLabel: 'game_text_hint_label',
  hintEmpty: 'game_text_hint_empty',
  hint: (i) => `game_text_hint_${i}`,
  hintButton: 'game_button_hint',
  hintNone: 'game_text_hint_none',
  key: (letter) => `game_key_${letter.toLowerCase()}`,
}

export const HINT_DIALOG = {
  dialog: 'hint_dialog',
  title: 'hint_text_title',
  body: 'hint_text_body',
  confirm: 'hint_button_confirm',
  cancel: 'hint_button_cancel',
}

// First tag of the screen the game navigates to when it ends (Level up comes before Result). A daily win without a
// nickname opens the nickname dialog on arrival, and the dump then has only the dialog, not the Result (5.12).
const END_SCREENS = ['result_text_title', 'levelup_text_level', 'nickname_text_title']

export class GamePage extends BasePage {
  async waitUntilLoaded() {
    await this.waitForVisible(GAME.word, 20000)
    await this.waitForGone(GAME.loading)
  }

  // "5 erros restantes" / "1 mistake left" / "Quedan 5 errores" → 5 / 1 / 5.
  async errorsLeft() {
    return Number(/(\d+)/.exec(await this.textOf(GAME.errorsLeft))[1])
  }

  // Content description groups hidden runs between revealed letters:
  // "Palavra: 1 letra oculta, A, 1 letra oculta, O" → 2 hidden (no "oculta" part → 0).
  async wordDescription() {
    return this.attribute(GAME.word, 'content-desc')
  }

  static hiddenCount(description) {
    return [...description.matchAll(/(\d+) (?:letras? ocultas?|hidden letters?)/g)].reduce((sum, m) => sum + Number(m[1]), 0)
  }

  async keyEnabled(letter) {
    return this.isEnabled(GAME.key(letter))
  }

  // Attributes of the first node with the tag in a page source, or null.
  static nodeIn(source, tag) {
    const node = source.split('<').find((part) => part.includes(` resource-id="${tag}"`))
    if (!node) return null
    return Object.fromEntries([...node.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]))
  }

  // Taps a letter and waits for the server's answer: the key disabled and either one error spent or
  // letters revealed — or the game over screen. Returns what changed; never decides the assertion.
  // Each poll reads ONE page source: with a call per element, a game that ended between two reads left the next
  // one waiting for a gone element until the timeout (2.9 on the A25, 2026-12-23).
  async guess(letter) {
    const errorsBefore = await this.errorsLeft()
    const hiddenBefore = GamePage.hiddenCount(await this.wordDescription())
    await this.tap(GAME.key(letter))
    let outcome = null
    await this.driver.waitUntil(async () => {
      const screen = await this.driver.getPageSource()
      if (END_SCREENS.some((tag) => GamePage.nodeIn(screen, tag))) { outcome = { letter, ended: true }; return true }
      const key = GamePage.nodeIn(screen, GAME.key(letter))
      const errors = GamePage.nodeIn(screen, GAME.errorsLeft)
      const word = GamePage.nodeIn(screen, GAME.word)
      if (!key || !errors || !word || key.enabled === 'true') return false
      const errorsAfter = Number(/\d+/.exec(errors.text)?.[0]) // "Quedan 5 errores" in Spanish
      const hiddenAfter = GamePage.hiddenCount(word['content-desc'])
      if (errorsAfter === errorsBefore && hiddenAfter === hiddenBefore) return false
      outcome = {
        letter, ended: false, errorsBefore, errorsAfter, hiddenBefore, hiddenAfter,
      }
      return true
    }, { timeout: 15000, interval: 400, timeoutMsg: `guess "${letter}" got no answer from the game after 15000ms` })
    return outcome
  }

  async openHintDialog() {
    await this.tap(GAME.hintButton)
    await this.waitForVisible(HINT_DIALOG.title)
  }

  async tapBack() { await this.tap(GAME.back) }

  // The game content (category → hint card) scrolls above the keyboard. On a short screen (Samsung A25,
  // 2026-12-17) an open hint scrolls it to the end of the hint card (app `T-017`), so the category and the
  // errors left can be above the fold. The gesture runs on the hint card, always visible once a hint is
  // open, so it never lands on the keyboard (a swipe there could press a key).
  async scrollGameContentUntilVisible(tag, direction = 'down', maxSwipes = 4) {
    for (let i = 0; i <= maxSwipes; i++) {
      for (const el of await this.driver.$$(BasePage.selector(tag))) {
        if (await el.isDisplayed()) return el
      }
      const card = await this.driver.$(BasePage.selector(GAME.hintCard))
      const { x, y } = await card.getLocation()
      const { width, height } = await card.getSize()
      await this.driver.execute('mobile: scrollGesture', {
        left: Math.round(x), top: Math.round(y), width: Math.round(width), height: Math.round(height),
        direction, percent: 0.8,
      })
    }
    throw new Error(`element ("${tag}") still not displayed after ${maxSwipes} ${direction} scrolls of the game content`)
  }
}
