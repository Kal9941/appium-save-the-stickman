// App lifecycle on the device: state isolation per scenario and launch (AGENTS.md `R-ISOLATE`).
// Strategy: the APK is installed once per run (`onPrepare`, tests/support/apk.js); before every scenario
// `mobile: clearApp` wipes the app's storage (guest session, cached profile) and `activateApp` opens it
// again — a fresh anonymous guest per scenario. Faster than reinstalling and just as hermetic, because the
// app's state lives in its storage (game state lives on the server, per guest user).
import { loadEnv } from './loadEnv.js'

const env = loadEnv()

const byTag = (tag) => `android=new UiSelector().resourceId("${tag}")`

// Kills the app process without clearing its storage, and waits until it is gone. `am force-stop` + `pidof`
// instead of `mobile: terminateApp`: from 0.7.4.2 on the A25 the latter kept reporting "still running after
// 5000ms" although `force-stop` ends the process within a second (2026-12-18).
// Only the processes found before the stop count: Android may start a new service-only one right after it for a
// scheduled job (`JobInfoSchedulerService` 250 ms later, 8.7 on 2026-12-22).
export async function killApp(driver) {
  const appId = env.app.appPackage
  const pids = async () => String(await driver.execute('mobile: shell', { command: 'pidof', args: [appId] }).catch(() => ''))
    .trim().split(/\s+/).filter(Boolean)
  const before = await pids()
  await driver.execute('mobile: shell', { command: 'am', args: ['force-stop', appId] })
  await driver.waitUntil(async () => {
    const now = await pids()
    return !before.some((pid) => now.includes(pid))
  }, { timeout: 10000, interval: 500, timeoutMsg: `${appId} still running 10000ms after am force-stop` })
}

export async function resetAppState(driver) {
  await killApp(driver).catch(() => {})
  await driver.execute('mobile: clearApp', { appId: env.app.appPackage })
}

export async function launchApp(driver) {
  await driver.execute('mobile: activateApp', { appId: env.app.appPackage })
}

// Starts MainActivity with string extras (`{ qa_email, qa_password }` / `{ qa_guest: 'true' }`, app
// `PROJECT_CONTEXT.md` §4 D-36). Works cold and on the running app (`singleTop`: `onNewIntent` restarts
// the task). `adbd` logs the `am start` line with the extras: use test-only credentials.
export async function launchWithExtras(driver, extras) {
  await driver.execute('mobile: startActivity', {
    component: `${env.app.appPackage}/${env.app.appActivity}`,
    extras: Object.entries(extras).map(([key, value]) => ['s', key, String(value)]),
    wait: false,
  })
}

// Screens the app can settle on after a cold start (app `PROJECT_CONTEXT.md` §10): Home once the guest
// session and profile load, or Offline when there is no connection. No first-run dialogs exist yet; if
// the app adds one, dismiss it here (loop with priority over the target screen).
const START_SCREENS = ['home_text_title', 'offline_text_title']

export async function waitForStartScreen(driver, timeoutMs = 30000) {
  let settled = null
  await driver.waitUntil(async () => {
    for (const tag of START_SCREENS) {
      if ((await driver.$$(byTag(tag))).length > 0) { settled = tag; return true }
    }
    return false
  }, {
    timeout: timeoutMs,
    interval: 500,
    timeoutMsg: `timed out while waiting for the start screen (${START_SCREENS.join(' | ')}) after launch`,
  })
  return settled
}
