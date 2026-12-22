// Selection and installation of the APK under test (AGENTS.md `[R-APK]`). Contract with the app's session
// (app AGENTS.md `[R-APK]`): `scripts/publish-apk.sh` drops IMMUTABLE builds into `app.apkDir` named
// `T-NNN[+T-MMM|T-AAA..T-ZZZ]_YYYYMMDD-HHmm.apk` and writes one block per build to `MANIFEST.md` with its
// SHA-256 (see `verifyManifest`). The suite installs only at the start of a run (`onPrepare`), never mid-scenario,
// and never reads Gradle's `build/outputs` (it can be rewritten at any time).
import {
  existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync,
} from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { loadEnv } from './loadEnv.js'

const env = loadEnv()

// Requests in the name: `T-NNN`, joined with `+` or as a range `T-001..T-018`
// — e.g. `T-001..T-005+T-008_20261214-1930.apk`.
const NAME_PATTERN = /^((?:T-\d{3}(?:\.\.T-\d{3})?)(?:\+T-\d{3}(?:\.\.T-\d{3})?)*)_(\d{8})-(\d{4})\.apk$/

// `T-001..T-003+T-008` -> ['T-001', 'T-002', 'T-003', 'T-008'] (an inverted range expands to nothing).
export function expandRequests(text) {
  return text.split('+').flatMap((part) => {
    const [from, to] = part.split('..')
    if (!to) return [from]
    const start = Number(from.slice(2))
    const end = Number(to.slice(2))
    return Array.from({ length: Math.max(0, end - start + 1) }, (_, i) => `T-${String(start + i).padStart(3, '0')}`)
  })
}

export function listApks(dir = env.app.apkDir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .map((name) => ({ name, m: NAME_PATTERN.exec(name) }))
    .filter(({ m }) => m)
    .map(({ name, m }) => ({
      name,
      requests: expandRequests(m[1]),
      // Builds are cumulative: the APK named `T-029` covers every request numbered <= 29.
      coversUpTo: Math.max(...expandRequests(m[1]).map((r) => Number(r.slice(2)))),
      // YYYYMMDD-HHmm sorts as text (newest = greatest).
      stamp: `${m[2]}${m[3]}`,
      path: path.join(dir, name),
    }))
    .sort((a, b) => a.stamp.localeCompare(b.stamp))
}

// Default: the NEWEST build in the folder. `request` (`APK=T-017`) only to investigate a regression:
// the newest build that covers that request.
export function selectApk(request = process.env.APK) {
  const all = listApks()
  if (all.length === 0) throw new Error(`apk_missing: no APK named T-NNN_YYYYMMDD-HHmm.apk in ${env.app.apkDir}`)
  // `APK=<exact file name>` pins one build (a request that names an older APK, e.g. `T-015` → T-014's build).
  if (request && request.endsWith('.apk')) {
    const pinned = all.find((a) => a.name === request)
    if (!pinned) throw new Error(`apk_missing: ${request} not found in ${env.app.apkDir}`)
    return pinned
  }
  const candidates = request ? all.filter((a) => a.coversUpTo >= Number(request.slice(2))) : all
  if (candidates.length === 0) throw new Error(`apk_missing: no APK covers ${request} in ${env.app.apkDir}`)
  return candidates[candidates.length - 1]
}

// Checks the file's SHA-256 against its line in `MANIFEST.md`: the build under test is the one the
// app declared.
export function verifyManifest(apk, dir = env.app.apkDir) {
  const manifest = path.join(dir, 'MANIFEST.md')
  if (!existsSync(manifest)) throw new Error(`apk_missing: ${manifest} not found — build without a trail`)
  // Two accepted shapes: one line with the name and the SHA-256 in backticks, or the block the app's
  // scripts/publish-apk.sh writes (`## <name>` heading … `- SHA-256: <hex>` before the next heading).
  const lines = readFileSync(manifest, 'utf-8').split(/\r?\n/)
  const line = lines.find((l) => l.includes(apk.name) && /`[0-9a-f]{64}`/.test(l))
  let expected = line && /`([0-9a-f]{64})`/.exec(line)?.[1]
  if (!expected) {
    const start = lines.findIndex((l) => l.trim() === `## ${apk.name}`)
    const end = start < 0 ? -1 : lines.findIndex((l, i) => i > start && l.startsWith('## '))
    const block = start < 0 ? [] : lines.slice(start + 1, end < 0 ? undefined : end)
    expected = block.map((l) => /^- SHA-256:\s*`?([0-9a-f]{64})`?\s*$/.exec(l)?.[1]).find(Boolean)
  }
  if (!expected) throw new Error(`apk_missing: ${apk.name} has no SHA-256 in MANIFEST.md — build without a trail`)
  const actual = createHash('sha256').update(readFileSync(apk.path)).digest('hex')
  if (actual !== expected) throw new Error(`apk_missing: SHA-256 of ${apk.name} differs from MANIFEST.md (file changed?)`)
  return actual
}

const adb = (...args) => execFileSync('adb', ['-s', env.device.udid, ...args], { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'] })

// `adb install -r -d` on the suite's device (`device.udid`) only — never on another one.
export function installApk(apk) {
  adb('install', '-r', '-d', apk.path)
  return /versionName=(\S+)/.exec(adb('shell', 'dumpsys', 'package', env.app.appPackage))?.[1] ?? 'unknown'
}

// `versionName` of the build installed on the suite's device (the one `onPrepare` installed), so an
// assertion on the version text follows the APK under test instead of a hard-coded number.
export function installedVersionName() {
  return /versionName=(\S+)/.exec(adb('shell', 'dumpsys', 'package', env.app.appPackage))?.[1] ?? 'unknown'
}

// versionCode of the installed app: the boundary of the forced update (`T-030`).
export function installedVersionCode() {
  const code = /versionCode=(\d+)/.exec(adb('shell', 'dumpsys', 'package', env.app.appPackage))?.[1]
  if (!code) throw new Error(`versionCode of ${env.app.appPackage} not found in dumpsys package`)
  return Number(code)
}

// After installing a new build: `pm clear` and a CHECK that the app's storage is empty, so a run never
// starts with leftovers of a previous build. `run-as` works only on debug builds (the suite's).
// A missing directory counts as empty.
export function clearAndVerifyData() {
  adb('shell', 'pm', 'clear', env.app.appPackage)
  const contents = (dir) => {
    try { return adb('shell', 'run-as', env.app.appPackage, 'ls', '-A', dir).trim() } catch { return '' }
  }
  const folders = ['files', 'databases', 'shared_prefs', 'cache', 'code_cache']
  const leftovers = folders.map((f) => [f, contents(f)]).filter(([, c]) => c)
  if (leftovers.length > 0) {
    throw new Error(`failed to start: app data not cleared after installing the APK — ${leftovers.map(([f, c]) => `${f}: ${c.replace(/\s+/g, ',')}`).join(' | ')}`)
  }
  return { dataCleared: true, checkedFolders: folders }
}

// Records, in the run's folder, which build was tested (a `T-NNN` result cites it).
export function recordApkUsed(sessionLabel, apk, versionName) {
  const dir = path.join('tests', 'reports', sessionLabel)
  mkdirSync(dir, { recursive: true })
  writeFileSync(path.join(dir, 'apk-used.json'), JSON.stringify({ ...apk, versionName }, null, 2), 'utf-8')
}
