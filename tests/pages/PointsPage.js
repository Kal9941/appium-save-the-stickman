// Points and levels screen (route `PointsRoute`). Tags: app-save-the-stickman/.agents/PROJECT_CONTEXT.md §10.2.
import { BasePage } from './BasePage.js'

export const POINTS = {
  back: 'points_button_back',
  help: 'points_button_help', // "?" → scoring help (R5-04, `T-019`)
  title: 'points_text_title',
  progressCard: 'points_card_progress',
  level: 'points_text_level',
  points: 'points_text_points',
  missing: 'points_text_missing',
  retry: 'points_button_retry',
  row: (n) => `points_row_level_${n}`,
  badge: (n) => `points_text_badge_${n}`,
  rowTitle: (n) => `points_text_row_title_${n}`,
  mix: (n) => `points_text_mix_${n}`,
  state: (n) => `points_text_state_${n}`,
  howTitle: 'points_text_how_title',
  how: 'points_text_how',
}

export class PointsPage extends BasePage {
  async waitUntilLoaded() {
    await this.waitForVisible(POINTS.progressCard, 20000)
  }

  // Text of a tag that may sit below the fold.
  async textBelowFold(tag) {
    return (await this.scrollUntilVisible(tag)).getText()
  }

  async tapBack() { await this.tap(POINTS.back) }
}
