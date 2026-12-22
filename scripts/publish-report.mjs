// `npm run report:publish` — publishes ONE run's Allure report to GitHub Pages (branch `gh-pages`, which
// carries only the generated report, never code: AGENTS.md `[R-PUSH]`).
//
// The repository is public, so the report is text-only (operator's decision, 2026-12-17): screenshots and
// screen recordings are stripped (they can show the device's Google account, ROADMAP P2-02), and the
// publication is refused if any remaining text holds an e-mail address, a JWT or a value of
// env.local.json (`[R-PRIVATE]`). The previous publication's `history/` is carried over, so trends grow.
//
// Usage: node scripts/publish-report.mjs [resultsDir] [--dry-run]
//   resultsDir  default tests/reports/allure-publish/results (filled by a run with ALLURE_RESULTS_DIR)
//   --dry-run   build and check the report under tests/reports/allure-publish/, push nothing
import { execFileSync } from 'node:child_process'
import {
  cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync,
} from 'node:fs'
import path from 'node:path'
import { loadEnv } from '../tests/support/loadEnv.js'

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const resultsDir = args.find((a) => !a.startsWith('--')) || path.join('tests', 'reports', 'allure-publish', 'results')
const work = path.join('tests', 'reports', 'allure-publish')
const staging = path.join(work, 'staging')
const reportDir = path.join(work, 'report')
const pagesDir = path.join(work, 'gh-pages')
const BRANCH = 'gh-pages'
const KEPT_TYPES = new Set(['text/plain', 'application/json'])

const run = (cmd, cmdArgs, opts = {}) => execFileSync(cmd, cmdArgs, { stdio: 'pipe', encoding: 'utf-8', ...opts })
const fail = (msg) => { console.error(`publish-report: ${msg}`); process.exit(1) }

if (!existsSync(resultsDir) || !readdirSync(resultsDir).some((f) => f.endsWith('-result.json'))) {
  fail(`no Allure results in ${resultsDir} — run the suite with ALLURE_RESULTS_DIR=${resultsDir} first`)
}

// 1. Staging copy with every non-text attachment removed (entries and files).
rmSync(staging, { recursive: true, force: true })
mkdirSync(staging, { recursive: true })
const dropped = new Set()
const stripAttachments = (node) => {
  if (!node || typeof node !== 'object') return
  if (Array.isArray(node.attachments)) {
    node.attachments = node.attachments.filter((a) => {
      if (KEPT_TYPES.has(a.type)) return true
      dropped.add(a.source)
      return false
    })
  }
  for (const step of node.steps || []) stripAttachments(step)
  for (const key of ['befores', 'afters']) for (const fixture of node[key] || []) stripAttachments(fixture)
}
for (const name of readdirSync(resultsDir)) {
  const src = path.join(resultsDir, name)
  if (!statSync(src).isFile()) continue
  if (name.endsWith('-result.json') || name.endsWith('-container.json')) {
    const json = JSON.parse(readFileSync(src, 'utf-8'))
    stripAttachments(json)
    writeFileSync(path.join(staging, name), JSON.stringify(json))
  } else if (!name.includes('-attachment')) {
    cpSync(src, path.join(staging, name))
  }
}
for (const name of readdirSync(resultsDir)) {
  if (name.includes('-attachment') && !dropped.has(name)) cpSync(path.join(resultsDir, name), path.join(staging, name))
}

// 2. Privacy gate over every staged text file.
const env = loadEnv()
const secrets = [env.supabase?.url, env.supabase?.anonKey, env.qa?.email, env.qa?.password, env.qa?.emailInbox]
  .filter((v) => typeof v === 'string' && v.length >= 6)
const patterns = [
  [/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i, 'e-mail address'],
  [/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/, 'JWT'],
]
const leaks = []
for (const name of readdirSync(staging)) {
  const text = readFileSync(path.join(staging, name), 'utf-8')
  for (const [re, label] of patterns) if (re.test(text)) leaks.push(`${name}: ${label}`)
  if (secrets.some((s) => text.includes(s))) leaks.push(`${name}: value from env.local.json`)
}
if (leaks.length) fail(`refused — private data in the results:\n  ${leaks.join('\n  ')}`)

// 3. Previous publication (history/ for trends) and the report's own metadata.
const remote = run('git', ['remote', 'get-url', 'origin']).trim()
rmSync(pagesDir, { recursive: true, force: true })
const hasBranch = run('git', ['ls-remote', '--heads', 'origin', BRANCH]).trim() !== ''
if (hasBranch) {
  run('git', ['clone', '--quiet', '--depth', '1', '--branch', BRANCH, remote, pagesDir])
  const history = path.join(pagesDir, 'history')
  if (existsSync(history)) cpSync(history, path.join(staging, 'history'), { recursive: true })
}
const apkUsed = (() => {
  const label = process.env.SESSION_LABEL
  const file = label && path.join('tests', 'reports', label, 'apk-used.json')
  return file && existsSync(file) ? JSON.parse(readFileSync(file, 'utf-8')) : null
})()
const environment = {
  App: 'app-save-the-stickman (Android, Jetpack Compose)',
  Database: 'Supabase dev (real, no mocks)',
  'APK under test': apkUsed ? `${apkUsed.name} (versionName ${apkUsed.versionName})` : 'see apk-used.json of the run',
  Stack: 'WebdriverIO + Cucumber, Appium UiAutomator2',
  Device: process.env.REPORT_DEVICE || 'real Android phone over USB',
}
writeFileSync(path.join(staging, 'environment.properties'),
  Object.entries(environment).map(([k, v]) => `${k.replace(/ /g, '\\ ')}=${v}`).join('\n'))
const buildOrder = hasBranch && existsSync(path.join(pagesDir, 'executor.json'))
  ? JSON.parse(readFileSync(path.join(pagesDir, 'executor.json'), 'utf-8')).buildOrder + 1 : 1
const repoUrl = remote.replace(/\.git$/, '')
const pagesUrl = repoUrl.replace(/^https:\/\/github\.com\/([^/]+)\/(.+)$/, 'https://$1.github.io/$2/')
const executor = {
  name: 'Local run (operator\'s phone)', type: 'local', buildOrder,
  buildName: `Run ${buildOrder} · ${new Date().toISOString().slice(0, 10)}`, reportUrl: pagesUrl, url: repoUrl,
}
writeFileSync(path.join(staging, 'executor.json'), JSON.stringify(executor))

// 4. Generate.
rmSync(reportDir, { recursive: true, force: true })
run(process.execPath, [path.join('node_modules', 'allure-commandline', 'bin', 'allure'), 'generate', staging, '--clean', '--output', reportDir], { stdio: 'inherit' })
writeFileSync(path.join(reportDir, '.nojekyll'), '')
writeFileSync(path.join(reportDir, 'executor.json'), JSON.stringify(executor))
console.log(`report built: ${reportDir} (${dropped.size} image/video attachments stripped, privacy gate passed)`)
if (dryRun) { console.log('dry run: nothing pushed'); process.exit(0) }

// 5. Push the generated report alone to gh-pages.
if (!hasBranch) {
  mkdirSync(pagesDir, { recursive: true })
  run('git', ['init', '--quiet', '--initial-branch', BRANCH], { cwd: pagesDir })
  run('git', ['remote', 'add', 'origin', remote], { cwd: pagesDir })
}
for (const name of readdirSync(pagesDir)) if (name !== '.git') rmSync(path.join(pagesDir, name), { recursive: true, force: true })
cpSync(reportDir, pagesDir, { recursive: true })
run('git', ['add', '--all'], { cwd: pagesDir })
run('git', ['commit', '--quiet', '-m', `docs(report): publish allure report run ${buildOrder}`], { cwd: pagesDir })
run('git', ['push', '--quiet', 'origin', BRANCH], { cwd: pagesDir, stdio: 'inherit' })
console.log(`published to ${BRANCH}: ${pagesUrl}`)
