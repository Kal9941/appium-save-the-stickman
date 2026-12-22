// Word-of-the-day card on Home (R2 plan 3, `T-009`). One clickable node whose children keep their tags
// (dump 2026-12-14). Tags: app-save-the-stickman/.agents/PROJECT_CONTEXT.md §10.1.
import { BasePage } from './BasePage.js'

export const DAILY = {
  card: 'home_card_daily',
  title: 'home_text_daily_title',
  state: 'home_text_daily_state',
  position: 'home_text_daily_position',
  button: 'home_button_daily',
  retry: 'home_button_daily_retry',
  streak: 'home_text_daily_streak', // R4-01, `T-013`
  streakNext: 'home_text_daily_streak_next',
  gameBadge: 'game_text_daily_badge',
}

export class DailyCard extends BasePage {
  // Home scrolls since `T-009`: the card can sit below the fold on a short screen.
  async waitUntilShown() {
    await this.scrollUntilVisible(DAILY.title)
  }

  async open() {
    await this.waitUntilShown()
    await this.tap(DAILY.card)
  }
}
