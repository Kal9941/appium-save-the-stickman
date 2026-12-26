import { Given, When, Then } from '@wdio/cucumber-framework'
import { expect, driver } from '@wdio/globals'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { HomePage, HOME } from '../pages/HomePage.js'
import { GamePage, GAME } from '../pages/GamePage.js'
import { RankingPage, RANKING } from '../pages/RankingPage.js'
import { DailyCard } from '../pages/DailyCard.js'
import { SettingsPage, SETTINGS, LANGUAGE, DELETE_DIALOG } from '../pages/SettingsPage.js'
import { disableBrowsers, hasLightStatusBar, listBrowsers, openedBrowserUrl, restoreNetwork, setAppLanguage, setNightMode, shell } from '../support/device.js'
import { QaAccountService, qaCredentials } from '../services/QaAccountService.js'
import { launchApp, launchWithExtras, waitForStartScreen, killApp } from '../support/appLifecycle.js'
import { loadEnv } from '../support/loadEnv.js'
import { getSessionLabel } from '../support/sessionLabel.js'
import { installedVersionName } from '../support/apk.js'
import { openAndDismissGoogleSheet, expectNoNoticeFor, noticeText } from './4.account.steps.js'

const env = loadEnv()
const sessionLabel = getSessionLabel()
const settings = () => new SettingsPage(driver)

// The dark theme itself is visual: the switch state is the assertion (`[R-ID]`); a screenshot is saved as
// evidence the session reads, never asserted.
async function evidence(name) {
  const dir = path.join('tests', 'reports', sessionLabel, 'evidence')
  mkdirSync(dir, { recursive: true })
  writeFileSync(path.join(dir, `${name}.png`), await driver.takeScreenshot(), 'base64')
}

// ---- shared

When('the player opens the settings screen', async () => {
  const home = new HomePage(driver)
  await home.waitUntilLoaded()
  await home.tap(SETTINGS.open)
  await settings().waitUntilLoaded()
})

// ---- 8.1 A guest sees the settings screen with dark mode off and the Google sign-in

Then('the settings screen shows dark mode off and the guest account section', async () => {
  expect(await settings().textOf(SETTINGS.title)).toBe('Configurações')
  expect(await settings().textOf(SETTINGS.sectionLook)).toBe('APARÊNCIA')
  // The row carries the toggle state (`A-002`): prove it is a real toggle before reading `checked`.
  expect(await settings().attribute(SETTINGS.darkRow, 'checkable')).toBe('true')
  expect(await settings().darkChecked()).toBe(false)
  expect(await settings().textOf(SETTINGS.guest)).toBe('Você está jogando como convidado. Entre com uma conta para guardar seu progresso.')
  expect(await settings().labelOf(SETTINGS.google)).toBe('Entrar com Google')
  expect(await settings().count(SETTINGS.logout)).toBe(0)
  expect(await settings().count(SETTINGS.account)).toBe(0)
})

When('the player goes back from the settings screen', async () => {
  await settings().tap(SETTINGS.back)
})

// ---- 8.2 Turning dark mode on applies at once and survives an app restart

When('the player toggles dark mode', async function () {
  const before = await settings().darkChecked()
  await settings().tap(SETTINGS.darkRow)
  await driver.waitUntil(async () => (await settings().darkChecked()) !== before, {
    timeout: 5000, interval: 250, timeoutMsg: 'dark mode switch did not change within 5000ms',
  })
  this.darkToggles = (this.darkToggles ?? 0) + 1
})

Then(/^dark mode is (on|off)$/, async function (state) {
  expect(await settings().darkChecked()).toBe(state === 'on')
  await evidence(`8.2-dark-${state}-${this.darkToggles ?? 0}`)
})

When('the app is killed and reopened and the player opens the settings screen', async () => {
  await killApp(driver)
  await launchApp(driver)
  expect(await waitForStartScreen(driver)).toBe('home_text_title')
  const home = new HomePage(driver)
  await home.waitUntilLoaded()
  await home.tap(SETTINGS.open)
  await settings().waitUntilLoaded()
})

// ---- 8.3 Dismissing the Google sheet from the settings screen keeps the guest and logs the cancel

When('the player opens the Google sign-in from the settings screen and dismisses it', async () => {
  await openAndDismissGoogleSheet(SETTINGS.google)
})

Then('the settings screen still shows the guest account section with no notice', async () => {
  await settings().waitUntilLoaded()
  await expectNoNoticeFor()
  expect(await settings().textOf(SETTINGS.guest)).toBe('Você está jogando como convidado. Entre com uma conta para guardar seu progresso.')
  expect(await settings().labelOf(SETTINGS.google)).toBe('Entrar com Google')
  expect(await settings().count(SETTINGS.account)).toBe(0)
})

// ---- 8.4 The settings screen shows the installed app version in four parts (T-008)

Then('the settings screen shows the installed app version in four parts', async () => {
  const versionName = installedVersionName()
  // `[R-VERSION]` (app, T-008): MAJOR.MINOR.PATCH.BUILD.
  expect(versionName).toMatch(/^\d+\.\d+\.\d+\.\d+$/)
  await settings().scrollUntilVisible(SETTINGS.version)
  expect(await settings().textOf(SETTINGS.version)).toBe(`Salve o Boneco · versão ${versionName}`)
})

// ---- 8.5 A signed-in player turns the word of the day reminder off and on (T-016 item 1)

// Permission granted by `beforeScenario` (device.js `setNotificationPermission`): checked = setting on and
// Android allowing notifications.
const REMINDER_ON_HINT = 'Todo dia às 9h, se você ainda não jogou'
const REMINDER_OFF_HINT = 'Desligado'

async function reminderHint() {
  // The hint is the row's second line; it may recompose right after a toggle: poll one value (`R-WAIT`).
  let hint = ''
  await driver.waitUntil(async () => {
    hint = await settings().notifyHint().catch(() => hint)
    return hint !== ''
  }, { timeout: 5000, interval: 250 }).catch(() => {})
  return hint
}

Then('the settings screen shows the reminder section with the reminder on', async () => {
  await settings().scrollUntilVisible(SETTINGS.notifyRow)
  expect(await settings().textOf(SETTINGS.sectionNotify)).toBe('NOTIFICAÇÕES')
  expect(await settings().textOf(SETTINGS.notifyText)).toBe('Avisar da palavra do dia')
  // The row carries the toggle state: prove it is a real toggle before reading `checked` (`A-002`).
  expect(await settings().attribute(SETTINGS.notifyRow, 'checkable')).toBe('true')
  await driver.waitUntil(() => settings().notifyChecked(), {
    timeout: 5000, interval: 250, timeoutMsg: 'the reminder row is not checked within 5000ms',
  })
  expect(await reminderHint()).toBe(REMINDER_ON_HINT)
  // Placed between Aparência and Conta.
  const [look, notify, account] = await Promise.all([SETTINGS.sectionLook, SETTINGS.sectionNotify, SETTINGS.sectionAccount]
    .map(async (tag) => (await driver.$(SettingsPage.selector(tag))).getLocation('y')))
  expect(look).toBeLessThan(notify)
  expect(notify).toBeLessThan(account)
})

When('the player toggles the word of the day reminder', async () => {
  await settings().scrollUntilVisible(SETTINGS.notifyRow)
  const before = await settings().notifyChecked()
  await settings().tap(SETTINGS.notifyRow)
  await driver.waitUntil(async () => (await settings().notifyChecked()) !== before, {
    timeout: 5000, interval: 250, timeoutMsg: 'the reminder row did not change within 5000ms',
  })
})

Then('the reminder is off', async () => {
  await settings().scrollUntilVisible(SETTINGS.notifyRow)
  expect(await settings().notifyChecked()).toBe(false)
  await driver.waitUntil(async () => (await reminderHint()) === REMINDER_OFF_HINT, { timeout: 5000, interval: 250 }).catch(() => {})
  expect(await reminderHint()).toBe(REMINDER_OFF_HINT)
})

// ---- 8.6 A guest sees no reminder section on the settings screen (T-016 item 2)

Then('the settings screen has no reminder section', async () => {
  // Absence only after the whole screen was seen: the version line is the last one (sentinel, `[R-AFP]`).
  await settings().scrollUntilVisible(SETTINGS.version)
  for (const tag of [SETTINGS.sectionNotify, SETTINGS.notifyRow, SETTINGS.notifyText, SETTINGS.notifySwitch]) {
    expect(await settings().count(tag)).toBe(0)
  }
})

// ---- 8.7 / 8.8 / 8.9 Account and data deletion (T-031)

When('the player leaves the game for the home screen', async () => {
  await new GamePage(driver).tapBack()
  await new HomePage(driver).waitUntilLoaded()
})

When('the player plays again from the home screen', async () => {
  const home = new HomePage(driver)
  await home.waitUntilLoaded()
  await home.tapPlay()
  await new GamePage(driver).waitUntilLoaded()
})

When('the player taps the delete button', async () => {
  await settings().scrollUntilVisible(SETTINGS.delete)
  await settings().tap(SETTINGS.delete)
  await settings().waitForVisible(DELETE_DIALOG.title)
})

async function expectDeleteDialog({ title, body, confirm }) {
  expect(await settings().textOf(DELETE_DIALOG.title)).toBe(title)
  expect(await settings().textOf(DELETE_DIALOG.body)).toBe(body)
  expect(await settings().textOf(DELETE_DIALOG.warning)).toBe('Não dá para desfazer.')
  expect(await settings().labelOf(DELETE_DIALOG.confirm)).toBe(confirm)
  expect(await settings().labelOf(DELETE_DIALOG.cancel)).toBe('Manter')
}

Then('the delete dialog asks to confirm erasing the guest\'s data', async () => {
  await expectDeleteDialog({
    title: 'Apagar seus dados?',
    body: 'Os pontos e as partidas deste convidado serão apagados para sempre. Você recomeça do zero.',
    confirm: 'Apagar dados',
  })
})

Then('the delete dialog asks to confirm deleting the account', async () => {
  await expectDeleteDialog({
    title: 'Apagar sua conta?',
    body: 'Seus pontos, apelido, partidas e histórico do ranking serão apagados para sempre. Você volta a jogar como um convidado novo.',
    confirm: 'Apagar conta',
  })
})

When('the player chooses to keep the data', async () => {
  await settings().tap(DELETE_DIALOG.cancel)
})

// Permanent: refuses to run unless the dialog is the guest's, so it can never delete the shared QA account.
// Idle wait off from the tap on: the 3.5 s notice follows the dialog's close (the notice step restores it).
When('the guest confirms the deletion', async () => {
  expect(await settings().textOf(DELETE_DIALOG.title)).toBe('Apagar seus dados?')
  await driver.updateSettings({ waitForIdleTimeout: 0 })
  await settings().tap(DELETE_DIALOG.confirm)
})

Then('the data deleted notice is shown', async () => {
  expect(await noticeText('notice_success')).toBe('Dados apagados.')
})

When('the device gets its connection back', async () => {
  await restoreNetwork(driver)
})

Then(/^the delete dialog is closed and the settings screen still offers to delete (the guest's data|the account)$/, async (what) => {
  await settings().waitForGone(DELETE_DIALOG.title)
  expect(await settings().count(DELETE_DIALOG.title)).toBe(0)
  await settings().scrollUntilVisible(SETTINGS.delete)
  const expected = what === 'the account' ? 'Apagar conta' : 'Apagar meus dados'
  // The button leaves its loading state and recomposes after a failed deletion: poll, then assert.
  let label = ''
  await driver.waitUntil(async () => {
    label = await settings().labelOf(SETTINGS.delete).catch(() => '')
    return label === expected
  }, { timeout: 10000, interval: 500 }).catch(() => {})
  expect(label).toBe(expected)
})

// ---- 8.10 A signed-in player deletes the account for good (T-031 item 2, db S-007)

const HOME_NICKNAME_BUTTON = 'home_button_nickname'

Given('a fresh disposable account exists', async function () {
  const { email } = await QaAccountService.recreateDisposable()
  expect(email).not.toBe(qaCredentials().email)
  this.disposableEmail = email
})

When('the app is launched with the disposable account', async function () {
  await launchWithExtras(driver, { qa_email: this.disposableEmail, qa_password: qaCredentials().password })
  // Signed in without a nickname: Home offers to choose one (a guest never sees this button).
  const home = new HomePage(driver)
  await home.waitUntilLoaded()
  await driver.waitUntil(async () => {
    if ((await home.count(HOME_NICKNAME_BUTTON)) > 0) return true
    await home.scrollToEnd()
    return (await home.count(HOME_NICKNAME_BUTTON)) > 0
  }, { timeout: 30000, interval: 500, timeoutMsg: 'home did not show the disposable account signed in within 30000ms' })
  await home.scrollToTop()
})

Then('the settings screen shows the disposable account', async function () {
  await settings().waitUntilLoaded()
  // An email account shows its email as the name (app §10.9).
  expect(await settings().textOf(SETTINGS.accountName)).toBe(this.disposableEmail)
  this.disposableShown = true
})

// Permanent: refuses to run unless Settings has just shown the disposable account, never the shared QA account.
When('the player confirms deleting the disposable account', async function () {
  expect(this.disposableShown).toBe(true)
  expect(await settings().textOf(DELETE_DIALOG.title)).toBe('Apagar sua conta?')
  await driver.updateSettings({ waitForIdleTimeout: 0 })
  await settings().tap(DELETE_DIALOG.confirm)
})

Then('the account deleted notice is shown', async () => {
  expect(await noticeText('notice_success')).toBe('Conta apagada.')
})

Then('the disposable account no longer exists on the server', async function () {
  const { email, hadUser, hadProfile } = await QaAccountService.recreateDisposable()
  expect({ email, hadUser, hadProfile }).toEqual({ email: this.disposableEmail, hadUser: false, hadProfile: false })
})

// ---- 8.11 / 8.12 / 8.13 Privacy policy link (T-037)

const POLICY_HOST = 'kal9941.github.io'
const POLICY_URL = `https://${POLICY_HOST}/salve-o-boneco/privacidade/`

Then('the privacy policy link is visible right above the version without scrolling', async () => {
  // No scroll on purpose: the footer is fixed.
  expect(await settings().labelOf(SETTINGS.privacy)).toBe('Política de privacidade')
  const link = SettingsPage.bounds(await settings().attribute(SETTINGS.privacy, 'bounds'))
  const version = SettingsPage.bounds(await settings().attribute(SETTINGS.version, 'bounds'))
  expect(link.b).toBeLessThanOrEqual(version.t)
  await evidence(`privacy-link-${Date.now()}`)
})

When('the player taps the privacy policy link', async () => {
  await settings().tap(SETTINGS.privacy)
})

Then('the browser shows the privacy policy page', async () => {
  expect(await openedBrowserUrl(driver, POLICY_HOST, () => evidence('8.11-policy-page'))).toBe(POLICY_URL)
})

Then('the app logged that the privacy policy was opened', async () => {
  const log = String(await shell(driver, 'run-as', [env.app.appPackage, 'cat', 'files/forca.log']))
  expect(log).toMatch(/event settings privacy opened/)
  expect(log).not.toMatch(/event settings privacy no_browser/)
})

When('the player goes back from the browser', async () => {
  await driver.back()
})

Then('the settings screen is shown again with the privacy policy link', async () => {
  await settings().waitUntilLoaded()
  expect(await driver.getCurrentPackage()).toBe(env.app.appPackage)
  expect(await settings().labelOf(SETTINGS.privacy)).toBe('Política de privacidade')
})

Then('the settings screen shows a signed-in account', async () => {
  await settings().waitForVisible(SETTINGS.account)
  expect(await settings().count(SETTINGS.guest)).toBe(0)
})

// ---- 8.14 The status bar icons follow the app's dark mode (T-038)

Given('the phone is in dark mode and the app is reopened', async () => {
  await setNightMode(driver, 'yes')
  await killApp(driver)
  await launchApp(driver)
  expect(await waitForStartScreen(driver)).toBe('home_text_title')
})

Then(/^the status bar icons are (dark, for the light app|light, for the dark app)$/, async (icons) => {
  const wanted = icons.startsWith('dark')
  await driver.waitUntil(async () => (await hasLightStatusBar(driver)) === wanted, {
    timeout: 5000, interval: 500, timeoutMsg: `the app window's LIGHT_STATUS_BARS is not ${wanted} within 5000ms`,
  })
  await evidence(`8.14-icons-${wanted ? 'dark' : 'light'}`)
})

// ---- 8.15 The privacy policy link warns when the phone has no browser (T-037)

Given('the phone has no browser', async () => {
  await disableBrowsers(driver)
  expect(await listBrowsers(driver)).toEqual([])
})

// Idle wait off from the tap on: the notice lasts ~3.5 s (`noticeText` turns it back on).
When('the player taps the privacy policy link with no browser', async () => {
  await driver.updateSettings({ waitForIdleTimeout: 0 })
  await settings().tap(SETTINGS.privacy)
})

Then('the no browser notice is shown', async () => {
  expect(await noticeText('notice_error')).toBe('Não deu pra abrir a política: nenhum navegador encontrado.')
})

Then('the app logged that there was no browser and the settings screen is still shown', async () => {
  const log = String(await shell(driver, 'run-as', [env.app.appPackage, 'cat', 'files/forca.log']))
  expect(log).toMatch(/event settings privacy no_browser/)
  expect(log).not.toMatch(/event settings privacy opened/)
  expect(await driver.getCurrentPackage()).toBe(env.app.appPackage)
  expect(await settings().labelOf(SETTINGS.privacy)).toBe('Política de privacidade')
})

// ---- 8.16 / 8.17 The app in three languages (T-040, R6-09)

export const TEXTS = {
  'Português': {
    code: 'pt', settings: 'Configurações', look: 'APARÊNCIA', row: 'Idioma',
    note: 'Uma partida já começada continua no idioma dela. A próxima vem no novo.',
  },
  English: {
    code: 'en', settings: 'Settings', look: 'APPEARANCE', row: 'Language',
    note: 'A game you already started stays in its language. The next one comes in the new one.',
    noWord: 'Couldn’t start: there are no words available yet.',
    offline: {
      title: 'No connection', retry: 'Try again', practice: 'Practice without internet',
      footer: 'Practice words give no points and don’t count for the ranking.',
    },
    practice: {
      title: 'Practice', badge: 'Practice · no points', hint: 'Free hint', won: 'You got it!',
      note: 'Practice gives no points. Go online and the next word counts.',
    },
    home: { title: 'Save the Stickman', subtitle: 'Guess the word before the stickman is gone.', play: 'Play' },
    game: 'Game', category: 'Category: ', tabs: ['Daily', 'Weekly', 'Monthly'],
  },
  'Español': {
    code: 'es', settings: 'Configuración', look: 'APARIENCIA', row: 'Idioma',
    note: 'Una partida ya empezada sigue en su idioma. La próxima viene en el nuevo.',
    offline: {
      title: 'Sin conexión', retry: 'Intentar de nuevo', practice: 'Practicar sin internet',
      footer: 'En la práctica, las palabras no dan puntos ni cuentan para el ranking.',
    },
    practice: {
      title: 'Práctica', badge: 'Práctica · sin puntos', hint: 'Pista gratis', won: '¡Acertaste!',
      note: 'La práctica no da puntos. Con internet, la próxima sí.',
    },
    home: { title: 'Salva al Monigote', subtitle: 'Adivina la palabra antes de que desaparezca el monigote.', play: 'Jugar' },
    game: 'Partida', category: 'Categoría: ', tabs: ['Diario', 'Semanal', 'Mensual'],
  },
}

// The screen is rebuilt when the language changes: poll a text until it is in the new language, assert the last read.
async function expectText(page, tag, expected) {
  let shown = ''
  await driver.waitUntil(async () => {
    shown = await page.textOf(tag).catch(() => shown)
    return shown === expected
  }, { timeout: 10000, interval: 500 }).catch(() => {})
  expect(shown).toBe(expected)
}

When('the player chooses {string} in the language sheet', async (language) => {
  await settings().tap(SETTINGS.language)
  await settings().waitForVisible(LANGUAGE.title)
  const { code } = TEXTS[language]
  // The note under the options is in the language still on screen (`T-041`).
  const current = []
  for (const text of Object.values(TEXTS)) {
    if ((await settings().attribute(LANGUAGE.option(text.code), 'checked')) === 'true') current.push(text)
  }
  expect(current.length).toBe(1)
  expect(await settings().textOf(LANGUAGE.note)).toBe(current[0].note)
  expect(await settings().labelOf(LANGUAGE.option(code))).toBe(language)
  expect(await settings().attribute(LANGUAGE.option(code), 'checked')).toBe('false')
  await settings().tap(LANGUAGE.option(code))
  await settings().waitForGone(LANGUAGE.title)
})

Then('the settings screen is in {string}', async (language) => {
  const text = TEXTS[language]
  await expectText(settings(), SETTINGS.title, text.settings)
  expect(await settings().textOf(SETTINGS.sectionLook)).toBe(text.look)
  expect(await settings().labelOf(SETTINGS.language)).toBe(`${text.row} ${language}`)
})

Then('the home screen is in {string}', async (language) => {
  const { home } = TEXTS[language]
  const page = new HomePage(driver)
  await page.waitUntilLoaded()
  await expectText(page, HOME.title, home.title)
  expect(await page.textOf(HOME.subtitle)).toBe(home.subtitle)
  expect(await page.labelOf(HOME.play)).toBe(home.play)
})

When('the app is killed and reopened', async () => {
  await killApp(driver)
  await launchApp(driver)
  expect(await waitForStartScreen(driver)).toBe('home_text_title')
})

// The word of the day, not "Play": the QA account has normal words only in Portuguese (`JF008`, 2.13) since games
// come in the app's language (`T-041`).
Then('the word of the day game screen is in {string}', async (language) => {
  const game = new GamePage(driver)
  await new DailyCard(driver).open()
  await game.waitUntilLoaded()
  expect(await game.textOf(GAME.title)).toBe(TEXTS[language].game)
  expect((await game.textOf(GAME.category)).startsWith(TEXTS[language].category)).toBe(true)
  await game.tapBack()
})

Then('the ranking screen is in {string}', async (language) => {
  const ranking = new RankingPage(driver)
  const tabs = []
  for (const tab of [RANKING.tabDaily, RANKING.tabWeekly, RANKING.tabMonthly]) tabs.push(await ranking.labelOf(tab))
  expect(tabs).toEqual(TEXTS[language].tabs)
})

When('the player goes back from the ranking and opens the settings screen', async () => {
  const home = new HomePage(driver)
  await home.tap(RANKING.back)
  await home.waitUntilLoaded()
  await home.tap(SETTINGS.open)
  await settings().waitUntilLoaded()
})

// The activity is rebuilt under the open game, which the in-app sheet (reached from Home) cannot do.
When('the app language is changed to English in the phone settings with the game open', async function () {
  this.wordBefore = await new GamePage(driver).wordDescription()
  await setAppLanguage(driver, 'en')
})

// "Palavra: 1 letra oculta, E" and "Word: 1 hidden letter, E" → "1, E": the word without its language.
const wordOf = (description) => description.replace(/^[^:]+: /, '').replace(/(\d+) (letras? ocultas?|hidden letters?)/g, '$1')

Then('the game screen is in English with the same category, letters and errors left', async function () {
  const game = new GamePage(driver)
  await expectText(game, GAME.title, TEXTS.English.game)
  await game.waitUntilLoaded()
  expect(await game.textOf(GAME.category)).toBe(this.game.category.replace(/^Categoria: /, TEXTS.English.category))
  const description = await game.wordDescription()
  expect(description).toMatch(/^Word: .*hidden letter/)
  expect(wordOf(description)).toBe(wordOf(this.wordBefore))
  expect(await game.errorsLeft()).toBe(this.guesses.at(-1).errorsAfter)
})
