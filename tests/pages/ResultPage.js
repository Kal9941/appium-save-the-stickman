// Result screen (route `ResultRoute`). Tags: app-save-the-stickman/.agents/PROJECT_CONTEXT.md §10.6.
import { BasePage } from './BasePage.js'

export const RESULT = {
  title: 'result_text_title',
  wordLabel: 'result_text_word_label',
  word: 'result_text_word',
  pointsCard: 'result_card_points',
  base: 'result_text_base',
  bonus: 'result_text_bonus',
  hints: 'result_text_hints',
  total: 'result_text_total',
  totalLabel: 'result_text_total_label',
  noScore: 'result_text_no_score', // anti-farm, `T-026`: replaces `total` on a 0-point win
  level: 'result_text_level',
  nextLevel: 'result_text_next_level',
  category: 'result_text_category',
  loseNote: 'result_text_lose_note',
  next: 'result_button_next',
  home: 'result_button_home',
  // Daily Result (R2 plan 3, `T-009`, app §10.6).
  dailyBadge: 'result_text_daily_badge',
  dailyMultiplier: 'result_text_daily_multiplier',
  dailyPosition: 'result_text_daily_position',
  dailyRank: 'result_text_daily_rank',
  ranking: 'result_button_ranking',
  streak: 'result_text_streak', // R4-01, `T-013`
  streakNext: 'result_text_streak_next',
  // Practice Result (R3-01, `T-011`, app §10.6).
  practiceBadge: 'result_text_practice_badge',
  practiceCard: 'result_card_practice',
  practiceErrors: 'result_text_practice_errors',
  practiceHints: 'result_text_practice_hints',
  practiceNote: 'result_text_practice_note',
  onlineCard: 'result_card_online',
  onlineTitle: 'result_text_online_title',
  practiceNext: 'result_button_practice_next',
  practiceExit: 'result_button_practice_exit',
  playOnline: 'result_button_play_online',
}

export class ResultPage extends BasePage {
  async waitUntilLoaded() {
    await this.waitForVisible(RESULT.title, 15000)
  }

  async tapHome() { await this.tap(RESULT.home) }
}
