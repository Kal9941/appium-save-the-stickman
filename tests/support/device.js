// Device actions through `mobile: shell` (the `adb_shell` insecure feature is enabled only for
// UiAutomator2 on the local 127.0.0.1 Appium server, wdio.shared.conf.js). Clock and network changes are
// meant for the suite's dedicated AVD (AGENTS.md §9); on a real phone they switch technique and are
// always undone in `afterScenario`.
import { execFileSync } from 'node:child_process'
import { loadEnv } from './loadEnv.js'

const env = loadEnv()

const pad = (n, len = 2) => String(n).padStart(len, '0')

// Real phone (adb over wifi `ip:5555` or a USB serial) × dedicated AVD (`emulator-NNNN`). A real phone
// has no root adbd, and turning its wifi off would drop the adb connection itself.
export const isRealDevice = () => !String(env.device.udid).startsWith('emulator-')

// Restarts adbd as root (idempotent). Called in `onPrepare`, outside Appium. AVD only.
export function ensureAdbRoot() {
  if (isRealDevice()) return
  execFileSync('adb', ['-s', env.device.udid, 'root'], { stdio: 'ignore' })
  execFileSync('adb', ['-s', env.device.udid, 'wait-for-device'], { stdio: 'ignore' })
}

// Appium starts its helper app (`io.appium.settings`) with a location foreground service in every session and
// never stops it, so the phone keeps showing location in use after the run. Called in `onComplete`, outside
// Appium; the next session starts the helper again.
export function stopAppiumSettings() {
  execFileSync('adb', ['-s', env.device.udid, 'shell', 'am', 'force-stop', 'io.appium.settings'], { stdio: 'ignore', timeout: 15000 })
}

export async function shell(driver, command, args = []) {
  return driver.execute('mobile: shell', { command, args })
}

// Sets the device clock to `date` (absolute UTC Date) and turns automatic time off; `restoreClock`
// undoes it. Only in scenarios tagged `@clock` (word of the day turns at 00:00 BRT, AGENTS.md §9).
// Android `date` format: MMDDhhmmYYYY.ss (UTC).
export async function setClock(driver, date) {
  await shell(driver, 'settings', ['put', 'global', 'auto_time', '0'])
  const value = `${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${date.getUTCFullYear()}.${pad(date.getUTCSeconds())}`
  // A real phone has no root `date`: `cmd alarm set-time` (ms since the epoch) does the same.
  if (isRealDevice()) await shell(driver, 'cmd', ['alarm', 'set-time', String(date.getTime())])
  else await shell(driver, 'date', ['-u', value])
}

export async function restoreClock(driver) {
  await setClock(driver, new Date())
  await shell(driver, 'settings', ['put', 'global', 'auto_time', '1'])
}

// Network off for `@offline` scenarios; `afterScenario` ALWAYS restores it. After turning it back on the
// emulator may take minutes to mark the network VALIDATED: prove reconnection by the app's behavior,
// not the system flag (AGENTS.md §10). On a real phone wifi is the adb channel itself: the system firewall
// denies network to the app package only (`cmd connectivity` chain3), so adb/Appium stay up.
// `{ radios: true }`: the device itself loses its network (wifi and mobile data off), for screens that read
// the system's VALIDATED flag (practice Result, `T-011`), which the per-package firewall leaves on. Only on a
// USB phone (serial without ':') or the AVD: a wifi adb link would drop with the radio.
export const isUsbPhone = () => isRealDevice() && !String(env.device.udid).includes(':')
// What this worker turned off, so a second restore (step, then afterScenario) is a no-op.
let radiosOff = false
let firewallOn = false

export async function disableNetwork(driver, { radios = false } = {}) {
  if (radios && isUsbPhone()) {
    await shell(driver, 'cmd', ['wifi', 'set-wifi-enabled', 'disabled'])
    await shell(driver, 'svc', ['data', 'disable'])
    radiosOff = true
    return
  }
  if (radios && isRealDevice()) throw new Error('disableNetwork({ radios }) needs a USB phone or the AVD: a wifi adb link drops with the radio')
  if (isRealDevice()) {
    await shell(driver, 'cmd', ['connectivity', 'set-chain3-enabled', 'true'])
    await shell(driver, 'cmd', ['connectivity', 'set-package-networking-enabled', 'false', env.app.appPackage])
    firewallOn = true
    return
  }
  await driver.execute('mobile: setConnectivity', { wifi: false, data: false })
}

// The device's own network back, proven the way the app reads it (`ConnectivityWatcher`): a non-IMS network
// with `IS_VALIDATED` in `dumpsys connectivity`. Not a ping: a carrier may drop ICMP (2026-12-15, phone on LTE
// after wifi failed to rejoin).
export const hasValidatedNetwork = async (driver) => String(await shell(driver, 'dumpsys', ['connectivity']).catch(() => ''))
  .split(/\r?\n/).some((l) => /NetworkAgentInfo\{/.test(l) && /IS_VALIDATED/.test(l) && !/extra: ims/.test(l))
const NETWORK_BACK_TIMEOUT_MS = 90000

// Radios back on without waiting, for a scenario that watches what the app does at that moment. `radiosOff` stays set,
// so `restoreNetwork` in `afterScenario` still waits for the validated network.
export async function switchRadiosOn(driver) {
  await shell(driver, 'cmd', ['wifi', 'set-wifi-enabled', 'enabled'])
  await shell(driver, 'svc', ['data', 'enable'])
}

export async function restoreNetwork(driver) {
  if (radiosOff) {
    await shell(driver, 'cmd', ['wifi', 'set-wifi-enabled', 'enabled'])
    await shell(driver, 'svc', ['data', 'enable'])
    radiosOff = false
    // Wait until the device is really back online (`R-WAIT`): the next scenario's fresh guest signs in at
    // launch, and a wifi still rejoining sends it to the Offline screen (Samsung A25, regression 2026-12-17:
    // 7.4, 7.6 and 8.1 each started offline right after a radios scenario).
    await driver.waitUntil(() => hasValidatedNetwork(driver), {
      timeout: NETWORK_BACK_TIMEOUT_MS, interval: 2000,
      timeoutMsg: `no validated network ${NETWORK_BACK_TIMEOUT_MS}ms after the radios came back`,
    })
    return
  }
  if (isRealDevice()) {
    if (!firewallOn) return
    await shell(driver, 'cmd', ['connectivity', 'set-package-networking-enabled', 'true', env.app.appPackage])
    await shell(driver, 'cmd', ['connectivity', 'set-chain3-enabled', 'false'])
    firewallOn = false
    return
  }
  await driver.execute('mobile: setConnectivity', { wifi: true, data: true })
}

// versionName of the installed app (`dumpsys package`).
// Android 13+ notification permission of the app under test (app `T-016`, 0.6.0.1+): set before every launch
// (`beforeScenario`) so the once-only system prompt never blocks a scenario that is not about it. `granted:
// false` also clears the user-set/user-fixed flags, so the app may ask again (fresh-install state). An older
// APK does not declare the permission: `pm` refuses and the call is a no-op.
const NOTIFICATIONS = 'android.permission.POST_NOTIFICATIONS'
export async function setNotificationPermission(driver, granted) {
  try {
    if (granted) {
      await shell(driver, 'pm', ['grant', env.app.appPackage, NOTIFICATIONS])
    } else {
      await shell(driver, 'pm', ['revoke', env.app.appPackage, NOTIFICATIONS])
      await shell(driver, 'pm', ['clear-permission-flags', env.app.appPackage, NOTIFICATIONS, 'user-set', 'user-fixed'])
    }
  } catch (err) {
    if (!/not a changeable permission|has not requested permission|Unknown permission/i.test(err.message)) throw err
  }
}

export async function notificationPermissionGranted(driver) {
  const out = String(await shell(driver, 'dumpsys', ['package', env.app.appPackage]))
  return new RegExp(`${NOTIFICATIONS}: granted=true`).test(out)
}

export async function installedVersion(driver) {
  const output = String(await shell(driver, 'dumpsys', ['package', env.app.appPackage]))
  return /versionName=(\S+)/.exec(output)?.[1] ?? null
}

// Phone-wide dark theme (`cmd uimode night`: yes | no | auto | custom…). Only in scenarios tagged `@night_mode`;
// `restoreNightMode` puts back the mode found before the first change.
let nightModeBefore = null
export async function setNightMode(driver, mode) {
  const current = /Night mode:\s*(\S+)/.exec(String(await shell(driver, 'cmd', ['uimode', 'night'])))?.[1]
  if (!current) throw new Error('could not read the phone night mode, so it was not changed')
  nightModeBefore ??= current
  if (current !== mode) await shell(driver, 'cmd', ['uimode', 'night', mode])
}

export async function restoreNightMode(driver) {
  if (nightModeBefore === null) return
  await shell(driver, 'cmd', ['uimode', 'night', nightModeBefore])
  nightModeBefore = null
}

// Every app that can open a web address, turned off for the current user (`pm disable-user`, no data lost). Only in
// scenarios tagged `@no_browser`; `restoreBrowsers` turns back on exactly those and the default browser. What was
// found is kept BEFORE the first change, so a failure midway is undone too.
const BROWSER_ROLE = 'android.app.role.BROWSER'
const MATCH_ALL = '131072' // without it the query answers only the default browser
let browsersBefore = null

export async function listBrowsers(driver) {
  const out = String(await shell(driver, 'cmd', ['package', 'query-activities', '--brief', '--query-flags', MATCH_ALL,
    '-a', 'android.intent.action.VIEW', '-c', 'android.intent.category.BROWSABLE', '-d', 'https://example.com/']))
  return [...new Set([...out.matchAll(/^\s*([\w.]+)\/[\w.$]+\s*$/gm)].map((m) => m[1]))]
}

export async function disableBrowsers(driver) {
  const packages = await listBrowsers(driver)
  if (packages.length === 0) throw new Error('no browser found on the device: nothing to turn off')
  const role = String(await shell(driver, 'cmd', ['role', 'get-role-holders', BROWSER_ROLE])).trim()
  browsersBefore = { packages, role }
  console.log(`browsers turned off for this scenario: ${packages.join(', ')} (default: ${role || 'none'})`)
  for (const name of packages) await shell(driver, 'pm', ['disable-user', '--user', '0', name])
}

export async function restoreBrowsers(driver) {
  if (browsersBefore === null) return
  const { packages, role } = browsersBefore
  for (const name of packages) await shell(driver, 'pm', ['enable', '--user', '0', name])
  if (role) await shell(driver, 'cmd', ['role', 'add-role-holder', '--user', '0', BROWSER_ROLE, role])
  const browsersNow = await listBrowsers(driver)
  const missing = packages.filter((name) => !browsersNow.includes(name))
  if (missing.length > 0) throw new Error(`still off: ${missing.join(', ')} (adb shell pm enable <package>)`)
  browsersBefore = null
}

// Whether the focused window has dark status bar icons (`LIGHT_STATUS_BARS` = icons for a light bar). Read from
// the status bar's region in `dumpsys window`: the window's own `apr=` is a bare number on Samsung.
export async function hasLightStatusBar(driver) {
  const out = String(await shell(driver, 'dumpsys', ['window']))
  if (!new RegExp(`mCurrentFocus=Window\\{[^}]*${env.app.appPackage}/`).test(out)) throw new Error(`${env.app.appPackage} is not the focused window`)
  const region = /mLastStatusBarAppearanceRegions=\s*AppearanceRegion\{([^\n]*)/.exec(out)
  if (!region) throw new Error('no status bar AppearanceRegion in dumpsys window')
  return region[1].includes('LIGHT_STATUS_BARS')
}

// Full address of the page the app opened in the browser. Samsung Internet hides the page content from
// UiAutomator2 and shows only the host until its address bar is tapped (dump 2026-12-22). `onPage` runs with the
// page in front (evidence). Editing is closed again, so one Back leaves the page.
export async function openedBrowserUrl(driver, host, onPage = async () => {}) {
  await driver.waitUntil(async () => (await driver.getCurrentPackage()) !== env.app.appPackage, {
    timeout: 15000, interval: 500, timeoutMsg: 'the app did not leave for the browser within 15000ms',
  })
  const address = () => driver.$(`android=new UiSelector().className("android.widget.EditText").textContains("${host}")`)
  await address().waitForDisplayed({ timeout: 20000 })
  await onPage()
  await address().click()
  let url = ''
  await driver.waitUntil(async () => {
    url = await address().getText().catch(() => '')
    return url.startsWith('https://')
  }, { timeout: 10000, interval: 500 }).catch(() => {})
  if (await driver.isKeyboardShown()) await driver.back()
  if ((await address().getAttribute('focused')) === 'true') await driver.back()
  await driver.waitUntil(async () => (await address().getAttribute('focused')) === 'false', {
    timeout: 5000, interval: 250, timeoutMsg: 'the address bar is still being edited after 5000ms',
  })
  return url
}

// The app's own language, as set in the phone settings (Android 13+ per-app language). Scenarios tagged `@language`
// clear it at the end, so the app follows the phone again and the next text checks read Portuguese.
export async function setAppLanguage(driver, code) {
  await shell(driver, 'cmd', ['locale', 'set-app-locales', env.app.appPackage, '--user', '0', '--locales', code])
}

export async function restoreAppLanguage(driver) {
  await shell(driver, 'cmd', ['locale', 'set-app-locales', env.app.appPackage, '--user', '0'])
  const now = String(await shell(driver, 'cmd', ['locale', 'get-app-locales', env.app.appPackage, '--user', '0']))
  if (!/\[\]/.test(now)) throw new Error(`app language not cleared: ${now.trim()}`)
}
