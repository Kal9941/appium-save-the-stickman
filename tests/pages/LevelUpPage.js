// Level up screen (route `LevelUpRoute`, between the winning guess and the Result). Tags:
// app-save-the-stickman/.agents/PROJECT_CONTEXT.md §10.7.
import { BasePage } from './BasePage.js'

export const LEVEL_UP = {
  you: 'levelup_text_you',
  level: 'levelup_text_level',
  body: 'levelup_text_body',
  mixTitle: 'levelup_text_mix_title',
  mix: (difficulty) => `levelup_text_mix_${difficulty}`,
  continue: 'levelup_button_continue',
}

export class LevelUpPage extends BasePage {
  async waitUntilLoaded() {
    await this.waitForVisible(LEVEL_UP.level, 15000)
  }

  async tapContinue() {
    await this.scrollUntilVisible(LEVEL_UP.continue)
    await this.tap(LEVEL_UP.continue)
  }
}
