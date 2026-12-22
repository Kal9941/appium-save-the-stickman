// Offline screen (route `OfflineRoute`). Tags: app-save-the-stickman/.agents/PROJECT_CONTEXT.md §10.3.
import { BasePage } from './BasePage.js'

export const OFFLINE = {
  icon: 'offline_image_icon',
  title: 'offline_text_title',
  retry: 'offline_button_retry',
  practice: 'offline_button_practice', // R3-01, `T-011`
  footer: 'offline_text_footer',
}

export class OfflinePage extends BasePage {
  async waitUntilLoaded() {
    await this.waitForVisible(OFFLINE.title, 20000)
  }
}
