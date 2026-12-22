// Email screen (route `EmailRoute(tab)`, from `login_button_email` / `settings_button_email`; app R5-03,
// `T-018`). Tags: app-save-the-stickman/.agents/PROJECT_CONTEXT.md §10.13.
import { BasePage } from './BasePage.js'

export const EMAIL = {
  back: 'email_button_back',
  title: 'email_text_title',
  tabCreate: 'email_tab_create',
  tabSignin: 'email_tab_signin',
  form: 'email_card_form',
  address: 'email_field_address',
  addressError: 'email_address_text_error',
  password: 'email_field_password',
  passwordToggle: 'email_field_password_toggle',
  passwordSupport: 'email_password_text_support',
  passwordError: 'email_password_text_error',
  createInfo: 'email_text_create_info',
  create: 'email_button_create',
}

export class EmailPage extends BasePage {
  async waitUntilLoaded() {
    await this.waitForVisible(EMAIL.title, 20000)
    await this.waitForVisible(EMAIL.form)
  }

  // Tabs expose the current one as `selected`.
  async selected(tag) {
    return (await this.attribute(tag, 'selected')) === 'true'
  }

  // Hidden/visible is the eye button's description (app §10.1 `<field tag>_toggle`): "Mostrar senha" while
  // hidden, "Ocultar senha" while shown. The field's UiAutomator2 `password` attribute is Compose's Password
  // semantics and stays "true" in both states (page-source 2026-12-18), so it cannot tell them apart.
  async passwordToggleLabel() {
    return this.descriptionOf(EMAIL.passwordToggle)
  }

  async passwordHidden() {
    return (await this.passwordToggleLabel()) === 'Mostrar senha'
  }
}
