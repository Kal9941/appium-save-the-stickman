import { Given, When, Then } from '@wdio/cucumber-framework'
import { expect, driver } from '@wdio/globals'
import { HomePage, HOME } from '../pages/HomePage.js'
import { UpdatePage, UPDATE } from '../pages/UpdatePage.js'
import { SupabaseService } from '../services/SupabaseService.js'
import { killApp, launchApp, launchWithExtras, waitForStartScreen } from '../support/appLifecycle.js'
import { installedVersionCode, installedVersionName } from '../support/apk.js'

const home = () => new HomePage(driver)

// ---- 1.1 A new guest sees the home screen at the first level with no points

Given('the app is open on the home screen', async () => {
  await home().waitUntilLoaded()
})

Then('the home screen shows the game title and subtitle', async () => {
  expect(await home().textOf(HOME.title)).toBe('Salve o Boneco')
  expect(await home().textOf(HOME.subtitle)).toBe('Adivinhe a palavra antes que o boneco suma.')
})

Then('the home screen says the player is a guest', async () => {
  expect(await home().guestText()).toBe('Jogando como convidado')
})

// Every scenario starts with a cleared app, i.e. a brand-new anonymous guest: 0 points, the lowest level,
// and the threshold of the next level read from the real `level_config` (never a literal, `[R-POM]`).
Then('the progress card shows the first level with 0 points and the points missing for the next level', async () => {
  const [first, second] = await SupabaseService.levelConfig()
  expect(first.min_points).toBe(0)
  expect(await home().textOf(HOME.level)).toBe(`Nível ${first.level}`)
  expect(await home().textOf(HOME.points)).toBe('0 pts')
  expect(await home().textOf(HOME.missing)).toBe(`Faltam ${second.min_points} pts para o nível ${second.level}`)
  expect(await home().count(HOME.retry)).toBe(0)
})

Then('the play and points buttons are enabled', async () => {
  expect(await home().isEnabled(HOME.play)).toBe(true)
  expect(await home().isEnabled(HOME.pointsButton)).toBe(true)
})

// ---- 1.2 / 1.3 Forced update (T-030)

const STORE_PACKAGE = 'com.android.vending'
const FAR_ABOVE = 999
const update = () => new UpdatePage(driver)

When('the app is started with a minimum version far above the installed one', async () => {
  expect(installedVersionCode()).toBeLessThan(FAR_ABOVE)
  await killApp(driver)
  await launchWithExtras(driver, { qa_min_version: FAR_ABOVE })
})

When('the running app gets a minimum version one above the installed one', async () => {
  await launchWithExtras(driver, { qa_min_version: installedVersionCode() + 1 })
})

When('the running app gets a minimum version equal to the installed one', async () => {
  await launchWithExtras(driver, { qa_min_version: installedVersionCode() })
})

Then('the update screen is shown in place of the home screen', async () => {
  await update().waitUntilLoaded()
  // The outgoing Home coexists with the new screen for a moment: wait for it to go, then assert.
  await update().waitForGone(HOME.title)
  expect(await update().textOf(UPDATE.title)).toBe('Atualize o app')
  expect(await update().textOf(UPDATE.body)).toBe('Esta versão ficou antiga e não funciona mais. Atualize pela Play Store para continuar jogando.')
  expect(await update().textOf(UPDATE.points)).toBe('Seus pontos continuam guardados.')
  expect(await update().labelOf(UPDATE.store)).toBe('Atualizar')
  expect(await update().isEnabled(UPDATE.store)).toBe(true)
  expect(await update().textOf(UPDATE.version)).toBe(`Versão instalada: ${installedVersionName()}`)
  for (const tag of [HOME.title, HOME.progressCard, HOME.play, HOME.pointsButton]) {
    expect({ tag, count: await update().count(tag) }).toEqual({ tag, count: 0 })
  }
})

// The `dev` package has no Play Store page: only the store in front is asserted, never its content.
When('the player opens the store from the update screen and comes back', async () => {
  await update().tap(UPDATE.store)
  await driver.waitUntil(async () => (await driver.getCurrentPackage()) === STORE_PACKAGE, {
    timeout: 20000, interval: 500, timeoutMsg: `Play Store (${STORE_PACKAGE}) not in front 20000ms after tapping ${UPDATE.store}`,
  })
  await driver.back()
  await driver.waitUntil(async () => (await driver.getCurrentPackage()) !== STORE_PACKAGE, {
    timeout: 10000, interval: 500, timeoutMsg: 'Play Store still in front 10000ms after BACK',
  })
})

When('the app is killed and started normally', async () => {
  await killApp(driver)
  await launchApp(driver)
  expect(await waitForStartScreen(driver)).toBe('home_text_title')
})

Then('the home screen is shown and the update screen is not', async () => {
  await home().waitUntilLoaded()
  await home().waitForGone(UPDATE.title)
  expect(await home().textOf(HOME.title)).toBe('Salve o Boneco')
  for (const tag of [UPDATE.title, UPDATE.store]) expect({ tag, count: await home().count(tag) }).toEqual({ tag, count: 0 })
})
