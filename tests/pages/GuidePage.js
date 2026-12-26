// Guided first game (route `GuideRoute`, R6-10, `T-042`). Tags: app-save-the-stickman/.agents/PROJECT_CONTEXT.md §10.16.
// Steps 2 to 7 are the real game screen (`GamePage.js`) with the guide over it.
import { BasePage } from './BasePage.js'
import { GAME, GamePage } from './GamePage.js'

export const GUIDE = {
  title: 'guide_text_title',
  body: 'guide_text_body',
  start: 'guide_button_start',
  skip: 'guide_button_skip',
  step: 'guide_text_step',
  balloon: 'guide_text_balloon',
  next: 'guide_button_next',
  retry: 'guide_button_retry',
  word: 'guide_text_word',
  loadingBonus: 'guide_loading_bonus',
  bonusCard: 'guide_card_bonus',
  bonus: 'guide_text_bonus',
  bonusLabel: 'guide_text_bonus_label',
  bonusPending: 'guide_text_bonus_pending',
  rules: 'guide_text_rules',
  ruleWord: 'guide_text_rule_word',
  ruleErrors: 'guide_text_rule_errors',
  ruleHint: 'guide_text_rule_hint',
  continue: 'guide_button_continue',
  google: 'guide_button_google',
  later: 'guide_button_later',
  example: 'guide_text_example',
  play: 'guide_button_play',
  home: 'guide_button_home',
}

// The guide ignores taps for 400 ms after a step or a screen changes.
const TAP_GATE_MS = 400

export class GuidePage extends BasePage {
  // Taps a control that has just appeared, once the guide accepts taps again (condition, `R-WAIT`).
  async tapNew(tag) {
    await this.waitForVisible(tag, 15000)
    const seenAt = Date.now()
    await this.driver.waitUntil(async () => Date.now() - seenAt >= TAP_GATE_MS + 100, {
      timeout: 5000, interval: 100, timeoutMsg: 'the tap gate of the guide did not elapse',
    })
    await this.tap(tag)
  }

  // Waits until the stickman says `text`; returns what he says at the end (never decides the assertion).
  async balloonWhen(text) {
    let shown = ''
    await this.driver.waitUntil(async () => {
      shown = await this.textOf(GUIDE.balloon).catch(() => shown)
      return shown === text
    }, { timeout: 10000, interval: 300 }).catch(() => {})
    return shown
  }

  // Free step: taps a letter and waits for its answer — the key disabled, the win screen or the retry button.
  async playLetter(letter) {
    await this.tapNew(GAME.key(letter))
    await this.driver.waitUntil(async () => {
      const screen = await this.driver.getPageSource()
      if (GamePage.nodeIn(screen, GUIDE.word) || GamePage.nodeIn(screen, GUIDE.retry)) return true
      return GamePage.nodeIn(screen, GAME.key(letter))?.enabled === 'false'
    }, { timeout: 10000, interval: 300, timeoutMsg: `the guide did not answer the letter "${letter}" within 10000ms` })
  }
}
