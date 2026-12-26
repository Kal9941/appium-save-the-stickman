// Settings screen (route `SettingsRoute`, from `home_button_settings`). Tags:
// app-save-the-stickman/.agents/PROJECT_CONTEXT.md §10.9 (T-005).
import { BasePage } from './BasePage.js'

export const SETTINGS = {
  open: 'home_button_settings',
  back: 'settings_button_back',
  title: 'settings_text_title',
  sectionLook: 'settings_text_section_look',
  sectionAccount: 'settings_text_section_account',
  language: 'settings_button_language', // R6-09, `T-040`
  languageName: 'settings_text_language',
  howto: 'settings_button_howto', // R6-10, `T-042`: replays the guide
  darkRow: 'settings_row_dark',
  darkSwitch: 'settings_switch_dark',
  loadingAccount: 'settings_loading_account',
  guest: 'settings_text_guest',
  google: 'settings_button_google',
  account: 'settings_button_account',
  accountImage: 'settings_image_account',
  accountName: 'settings_text_account_name',
  accountState: 'settings_text_account_state',
  logout: 'settings_button_logout',
  delete: 'settings_button_delete', // R6-03, `T-031`: guest and signed in
  privacy: 'settings_button_privacy', // `T-037`: fixed footer, right above the version
  version: 'settings_text_version',
  // Daily-word reminder (app T-016, signed-in accounts only); the row carries `checked`, like the dark row.
  sectionNotify: 'settings_text_section_notify',
  notifyRow: 'settings_row_notify',
  notifyText: 'settings_text_notify',
  notifySwitch: 'settings_switch_notify',
  notifyHint: 'settings_text_notify_hint',
}

// Language sheet (R6-09, `T-040`; app §10.9). The names are never translated; `checked` marks the current one (dump 2026-12-25: `selected` is always "false").
export const LANGUAGE = {
  title: 'language_text_title',
  option: (code) => `language_button_${code}`,
  note: 'language_text_note', // `T-041`
  close: 'language_button_close',
}

// Deletion dialog (R6-03, `T-031`; app §10.8). `confirm` is permanent: only ever on a disposable guest.
export const DELETE_DIALOG = {
  title: 'delete_text_title',
  body: 'delete_text_body',
  warning: 'delete_text_warning',
  confirm: 'delete_button_confirm',
  cancel: 'delete_button_cancel',
}

export class SettingsPage extends BasePage {
  async waitUntilLoaded() {
    await this.waitForVisible(SETTINGS.title, 20000)
    await this.waitForGone(SETTINGS.loadingAccount)
  }

  // The checked state is exposed on the toggleable row, not on the switch node (dump 2026-12-14: the row is
  // `checkable`/`checked`, the switch always `checked="false"`); app inventory §10.9 confirms it (`Q-002`).
  async darkChecked() {
    return (await this.attribute(SETTINGS.darkRow, 'checked')) === 'true'
  }

  async notifyChecked() {
    return (await this.attribute(SETTINGS.notifyRow, 'checked')) === 'true'
  }

  // The reminder's second line ("Todo dia às 9h…" / "Desligado"), tagged since 0.7.0.1 (`Q-004`).
  async notifyHint() {
    return this.textOf(SETTINGS.notifyHint)
  }
}
