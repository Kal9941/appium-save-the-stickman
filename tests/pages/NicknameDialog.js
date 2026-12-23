// Nickname dialog (from Settings, the Home footer or Ranking). Tags:
// app-save-the-stickman/.agents/PROJECT_CONTEXT.md §10.10 (T-007).
import { BasePage } from './BasePage.js'

export const NICKNAME = {
  dialog: 'nickname_dialog',
  title: 'nickname_text_title',
  body: 'nickname_text_body',
  field: 'nickname_field_name',
  support: 'nickname_text_support',
  error: 'nickname_text_error',
  confirm: 'nickname_button_confirm',
  confirmLoading: 'nickname_button_confirm_loading',
  cancel: 'nickname_button_cancel',
  terms: 'nickname_text_terms', // R6-08 (`T-039`): every mode except paid
  termsLink: 'nickname_button_terms',
  freeChange: 'nickname_text_free_change', // R5-05: only with a nickname and 1 free change left (`T-020`)
}

// Shown instead of the field when no free change is left (R5-05, `T-020`).
export const NICKNAME_PAID = {
  dialog: 'nickname_paid_dialog',
  title: 'nickname_paid_text_title',
  body: 'nickname_paid_text_body',
  confirm: 'nickname_paid_button_confirm',
  cancel: 'nickname_paid_button_cancel',
}

export class NicknameDialog extends BasePage {
  async waitUntilOpen() {
    await this.waitForVisible(NICKNAME.field, 15000)
  }

  // Types the name and taps "Salvar"; waits until the save call ends (loading gone). Never hides the
  // keyboard first: UiAutomator2 `hideKeyboard` sends BACK, which closes the dialog too (2026-12-14).
  // The tap and the wait for the save run with UiAutomator2's idle wait off: with it on, each lookup after
  // "Salvar" can block until the dialog and keyboard animations settle and eat the 3.5 s notice that follows
  // (4.10 on the A25, 2026-12-18). Restored right after.
  async submit(name) {
    await this.type(NICKNAME.field, name)
    await this.driver.updateSettings({ waitForIdleTimeout: 0 })
    try {
      await this.tap(NICKNAME.confirm)
      await this.waitForGone(NICKNAME.confirmLoading, 15000)
    } finally {
      await this.driver.updateSettings({ waitForIdleTimeout: 10000 })
    }
  }
}
