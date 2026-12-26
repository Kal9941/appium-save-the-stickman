// Common base for the per-platform configs (wdio.android.conf.js): reporters, lifecycle hooks and
// cucumberOpts. Ported from appium-prime-visita-3/wdio.shared.conf.js.
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { SevereServiceError } from 'webdriverio'
import { fileURLToPath } from 'node:url'
import { loadEnv } from './tests/support/loadEnv.js'
import { getSessionLabel } from './tests/support/sessionLabel.js'
import { artifactBase, captureFailureArtifacts, logClassifiedFailure } from './tests/support/failureArtifacts.js'
import { startScenarioEvidence, finishScenarioEvidence } from './tests/support/evidence.js'
import { resetAppState, launchWithExtras, waitForStartScreen } from './tests/support/appLifecycle.js'
import { SupabaseService } from './tests/services/SupabaseService.js'
import {
  ensureAdbRoot, restoreClock, restoreNetwork, restoreNightMode, setNotificationPermission, stopAppiumSettings, restoreAppLanguage, restoreBrowsers,
} from './tests/support/device.js'
import {
  selectApk, verifyManifest, installApk, clearAndVerifyData, recordApkUsed,
} from './tests/support/apk.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const env = loadEnv()
export const sessionLabel = getSessionLabel()

// The @wdio/local-runner worker is a separate process that re-runs this config from scratch; pinning the
// label here keeps the whole run in a single report folder.
process.env.SESSION_LABEL = sessionLabel
mkdirSync(path.join(__dirname, 'tests', 'reports', sessionLabel), { recursive: true })

const hasTag = (world, tag) => world.pickle.tags.some((t) => t.name === tag)

// wdio only logs an ordinary error thrown in `onPrepare` and runs the scenarios anyway, on whatever build the phone
// has (5.3 on 2026-12-23, adb daemon down during the install). Only a `SevereServiceError` stops the run.
const stopRunOnError = (prepare) => async function () {
  try {
    await prepare()
  } catch (error) {
    throw new SevereServiceError(error.message)
  }
}

export const sharedConfig = {
  runner: 'local',
  // Every feature in ONE worker (group): a single Appium session, in sequence. `--spec` on the CLI
  // replaces the group (`npm run test:spec -- tests/features/<file>.feature:<line>`, `[R-RUN]`).
  specs: [['./tests/features/**/*.feature']],
  // Serial: the emulator and Appium port are a single resource (`[R-MULTI]`).
  maxInstances: 1,

  // `adb_shell` enabled only for UiAutomator2 and only on this local server: `mobile: shell` for clock and
  // network scenarios. Never expose this Appium server beyond 127.0.0.1.
  services: [['appium', {
    args: { address: '127.0.0.1', port: env.appium.port, allowInsecure: 'uiautomator2:adb_shell' },
  }]],
  port: env.appium.port,

  logLevel: 'warn',
  framework: 'cucumber',
  reporters: [
    'spec',
    ['json', { outputDir: path.join('tests', 'reports', sessionLabel) }],
    // allure-results is shared across runs and append-only: that is what gives history/trends.
    // `ALLURE_RESULTS_DIR` sends one run to its own folder (the published report, scripts/publish-report.mjs).
    ['allure', {
      outputDir: process.env.ALLURE_RESULTS_DIR || path.join('tests', 'reports', 'allure-results'),
      useCucumberStepReporter: false,
      disableWebdriverStepsReporting: true,
      disableWebdriverScreenshotsReporting: false,
    }],
  ],
  cucumberOpts: {
    require: ['./tests/steps/**/*.steps.js'],
    timeout: 90000,
    ignoreUndefinedDefinitions: false,
    // `@skip` = isolation with an owner and a re-enable condition (`[R-ONLY]`): never runs.
    tags: 'not @skip',
    format: [`json:${path.join('tests', 'reports', sessionLabel, `cucumber-report-${process.pid}.json`)}`],
  },

  onPrepare: stopRunOnError(async () => {
    // `[R-REALAPI]`: fail early, with its own category, if the dev database is unreachable.
    await SupabaseService.ensureReachable()
    // Root adbd: `mobile: shell` needs it for the clock (dedicated AVD only).
    ensureAdbRoot()
    // Installs the chosen APK (the newest in docs/apk, or `APK=T-NNN`) ONCE per run — never mid-scenario
    // (`[R-APK]`). `APK_ALREADY_INSTALLED=1` (debugging the suite itself only) skips installation; a result
    // obtained that way can NOT be recorded in a `T-NNN` (no traceable APK).
    if (process.env.APK_ALREADY_INSTALLED === '1') {
      console.warn('APK_ALREADY_INSTALLED=1: no traceable APK — do not record this result in a T-NNN')
      return
    }
    const apk = selectApk()
    apk.sha256 = verifyManifest(apk)
    const versionName = installApk(apk)
    const cleared = clearAndVerifyData()
    recordApkUsed(sessionLabel, { ...apk, ...cleared }, versionName)
    console.log(`APK under test: ${apk.name} (versionName ${versionName})`)
  }),

  // State isolation: clean app (fresh guest) per scenario (`R-ISOLATE`).
  // Screen recording + app log start first, so a failure's evidence covers the whole scenario.
  beforeScenario: async function (world) {
    await startScenarioEvidence(driver)
    await resetAppState(driver)
    // Notification permission granted before launch, so its once-only prompt (app T-016) never blocks a
    // scenario; `@notify_prompt` starts from the fresh-install state instead (revoked, flags cleared).
    await setNotificationPermission(driver, !hasTag(world, '@notify_prompt'))
    // A new guest's "Jogar" opens the guided first game (app R6-10, `T-042`): marked as seen, except in `@guide`.
    await launchWithExtras(driver, { qa_guide: String(hasTag(world, '@guide')) })
    await waitForStartScreen(driver)
  },

  afterScenario: async function (world, result) {
    const failed = Boolean(result.error)
    const base = failed ? artifactBase(sessionLabel, world.pickle.name) : null
    // Stops the recording always (discarded on a pass); on a failure saves video + logcat and attaches
    // them to the Allure report.
    const evidence = await finishScenarioEvidence(driver, { failed, base })
    if (failed) {
      logClassifiedFailure(result.error)
      await captureFailureArtifacts({
        driver, sessionLabel, testTitle: world.pickle.name, error: result.error, evidence,
      })
    }
    // Always undo device changes, passing or failing (after the failure artifacts, so they show the
    // state at the moment of failure).
    if (hasTag(world, '@offline')) await restoreNetwork(driver).catch((e) => console.error(`restoreNetwork failed: ${e.message}`))
    if (hasTag(world, '@clock')) await restoreClock(driver).catch((e) => console.error(`restoreClock failed: ${e.message}`))
    if (hasTag(world, '@night_mode')) await restoreNightMode(driver).catch((e) => console.error(`restoreNightMode failed: ${e.message}`))
    if (hasTag(world, '@no_browser')) await restoreBrowsers(driver).catch((e) => console.error(`restoreBrowsers failed: ${e.message}`))
    if (hasTag(world, '@language')) await restoreAppLanguage(driver).catch((e) => console.error(`restoreAppLanguage failed: ${e.message}`))
  },

  // Runs once, passing or failing: leaves no Appium helper using the phone's location. Never fails the run.
  onComplete: function () {
    try { stopAppiumSettings() } catch (e) { console.error(`stopAppiumSettings failed: ${e.message}`) }
  },
}
