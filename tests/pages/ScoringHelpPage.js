// Scoring help screen (route `ScoringHelpRoute`, from `points_button_help`; app R5-04, `T-019`).
// Tags: app-save-the-stickman/.agents/PROJECT_CONTEXT.md §10.14.
import { BasePage } from './BasePage.js'

export const HELP = {
  back: 'help_button_back',
  title: 'help_text_title',
  example: 'help_card_example',
  exampleTitle: 'help_text_example_title',
  exampleBase: 'help_text_example_base',
  exampleChances: 'help_text_example_chances',
  exampleHint: 'help_text_example_hint',
  exampleTotal: 'help_text_example_total',
}

// Section ids in screen order (app §10.14).
export const HELP_SECTIONS = ['word', 'chances', 'hints', 'daily', 'streak', 'lost', 'levels', 'rankings', 'practice']
export const helpCard = (id) => `help_card_${id}`
export const helpTitle = (id) => `help_text_${id}_title`
export const helpBody = (id) => `help_text_${id}_body`

export class ScoringHelpPage extends BasePage {
  async waitUntilLoaded() {
    await this.waitForVisible(HELP.title, 20000)
    await this.waitForVisible(HELP.example, 20000)
  }

  // Example lines are merged as "label: value" in the node's `content-desc` (app §10.14).
  async mergedLine(tag) {
    return this.attribute(tag, 'content-desc')
  }

  async top(tag) {
    return BasePage.bounds(await this.attribute(tag, 'bounds')).t
  }
}
