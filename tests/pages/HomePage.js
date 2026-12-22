// Home screen (route `HomeRoute`, start destination). Tags: app-save-the-stickman/.agents/PROJECT_CONTEXT.md §10.1.
import { BasePage } from './BasePage.js'

export const HOME = {
  title: 'home_text_title',
  subtitle: 'home_text_subtitle',
  hangman: 'home_image_hangman',
  progressCard: 'home_card_progress',
  level: 'home_text_level',
  points: 'home_text_points',
  progressBar: 'home_progress_level',
  missing: 'home_text_missing',
  retry: 'home_button_retry',
  play: 'home_button_play',
  pointsButton: 'home_button_points',
  guest: 'home_text_guest',
}

export class HomePage extends BasePage {
  async waitUntilLoaded() {
    await this.waitForVisible(HOME.progressCard, 20000)
  }

  async tapPlay() { await this.tap(HOME.play) }

  async tapPoints() { await this.tap(HOME.pointsButton) }

  // Home scrolls since `T-009` (word-of-the-day card). `mobile: scrollGesture` answers false once the content
  // cannot move further: an explicit exit condition (`R-WAIT`).
  async scrollAll(direction, maxSwipes = 6) {
    const { width, height } = await this.driver.getWindowSize()
    for (let i = 0; i < maxSwipes; i++) {
      const more = await this.driver.execute('mobile: scrollGesture', {
        left: Math.round(width * 0.1), top: Math.round(height * 0.25), width: Math.round(width * 0.8), height: Math.round(height * 0.5),
        direction, percent: 0.8,
      })
      if (!more) return
    }
  }

  // Before an absence assertion on the lower part of Home, or it is vacuous (`[R-AFP]`).
  async scrollToEnd() { await this.scrollAll('down') }

  async scrollToTop() { await this.scrollAll('up') }

  // The guest footer can sit below the fold: scroll to it, read it, and go back to the top so the next
  // step still finds the progress card.
  async guestText() {
    await this.scrollUntilVisible(HOME.guest)
    const text = await this.textOf(HOME.guest)
    await this.scrollToTop()
    return text
  }
}
