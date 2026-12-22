// Update required screen (no route: replaces the navigation while the installed version is below the server's
// minimum). Tags: app-save-the-stickman/.agents/PROJECT_CONTEXT.md §10.15 (T-030).
import { BasePage } from './BasePage.js'

export const UPDATE = {
  hangman: 'update_image_hangman',
  title: 'update_text_title',
  body: 'update_text_body',
  points: 'update_text_points',
  store: 'update_button_store',
  version: 'update_text_version',
}

export class UpdatePage extends BasePage {
  async waitUntilLoaded() {
    await this.waitForVisible(UPDATE.title, 20000)
  }
}
