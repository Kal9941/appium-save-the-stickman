// Service Object for the `dev` QA account (S-001, db `PROJECT_CONTEXT.md` §8–§9): password sign-in and
// `qa_reset_player` / `set_nickname`, the only writes this suite makes through HTTP — on its own allow-listed
// QA account, to arrange a known state (points, word list restarted, nickname); `get_ranking` is a read. Never a mock (`[R-MOCK]`); credentials only
// in env.local.json (`qa.email`/`qa.password`), never logged.
import { loadEnv } from '../support/loadEnv.js'

const env = loadEnv()

export function qaCredentials() {
  const { email, password } = env.qa ?? {}
  if (!email || !password) {
    throw new Error('qa_credentials_missing: fill qa.email/qa.password in env.local.json (git-ignored)')
  }
  return { email, password }
}

async function call(route, { body, token }) {
  const url = env.supabase.url.replace(/\/+$/, '')
  const response = await fetch(`${url}${route}`, {
    method: 'POST',
    headers: {
      apikey: env.supabase.anonKey,
      authorization: `Bearer ${token ?? env.supabase.anonKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  })
  const text = await response.text()
  let json = null
  try { json = text ? JSON.parse(text) : null } catch { /* non-JSON body */ }
  return { status: response.status, body: json }
}

export const QaAccountService = {
  async signIn() {
    const result = await call('/auth/v1/token?grant_type=password', { body: qaCredentials() })
    if (result.status !== 200) throw new Error(`rpc_error: QA sign-in answered ${result.status} ${result.body?.error_code ?? ''}`)
    return result.body.access_token
  },

  // Sets the QA account's total points (level follows), words solved 0, deletes its games so the fixed
  // word list restarts at its first word → { totalPoints, level, wordsSolved }.
  async resetPlayer(totalPoints) {
    const token = await this.signIn()
    const result = await call('/rest/v1/rpc/qa_reset_player', { body: { p_total_points: totalPoints }, token })
    if (result.status !== 200) throw new Error(`rpc_error: qa_reset_player answered ${result.status} ${JSON.stringify(result.body)}`)
    return result.body
  },

  // Seeds N won daily games ending yesterday (db `qa_seed_streak`, S-003) → `{ streak, nextMilestone, nextBonus }`.
  // The QA account's daily word is always PORTA-RETRATO; `qa_reset_player` clears the seeded games.
  async seedStreak(days) {
    const token = await this.signIn()
    const result = await call('/rest/v1/rpc/qa_seed_streak', { body: { p_days: days }, token })
    if (result.status !== 200) throw new Error(`rpc_error: qa_seed_streak answered ${result.status} ${JSON.stringify(result.body)}`)
    return result.body
  },

  // Sets the QA account's public nickname (db `set_nickname`, F-005) → `{ ..., nickname }`.
  async setNickname(nickname) {
    const token = await this.signIn()
    const result = await call('/rest/v1/rpc/set_nickname', { body: { p_nickname: nickname }, token })
    if (result.status !== 200) throw new Error(`rpc_error: set_nickname answered ${result.status} ${JSON.stringify(result.body)}`)
    return result.body
  },

  // Sets the QA account's free nickname changes left (db `qa_set_nickname_changes`, S-005; 0–100) → the new
  // value. `qa_reset_player` already restores 1.
  async setNicknameChanges(left) {
    const token = await this.signIn()
    const result = await call('/rest/v1/rpc/qa_set_nickname_changes', { body: { p_left: left }, token })
    if (result.status !== 200) throw new Error(`rpc_error: qa_set_nickname_changes answered ${result.status} ${JSON.stringify(result.body)}`)
    return result.body
  },

  // Clears the QA account's nickname (db `qa_clear_nickname`, S-006): the next `set_nickname` is a free first
  // choice. The scenario that clears it saves a new one before it ends.
  async clearNickname() {
    const token = await this.signIn()
    const result = await call('/rest/v1/rpc/qa_clear_nickname', { body: {}, token })
    if (result.status !== 200 && result.status !== 204) throw new Error(`rpc_error: qa_clear_nickname answered ${result.status} ${JSON.stringify(result.body)}`)
  },

  // Today's word of the day for the QA account (db `daily_status`, F-006) → `{ state, gameId, errorsLeft, won, … }`.
  // `language` only matters before today's attempt starts (F-018).
  async dailyStatus(language = 'pt') {
    const token = await this.signIn()
    const result = await call('/rest/v1/rpc/daily_status', { body: { p_language: language }, token })
    if (result.status !== 200) throw new Error(`rpc_error: daily_status answered ${result.status} ${JSON.stringify(result.body)}`)
    return result.body
  },

  // Deletes (if it still exists) and creates again the disposable signed-in account (db `qa_recreate_account`,
  // S-007), with the QA account's own password → `{ email, hadUser, hadProfile }`, the last two about BEFORE the
  // call: both false prove that a deletion made in the app worked.
  async recreateDisposable() {
    const token = await this.signIn()
    const result = await call('/rest/v1/rpc/qa_recreate_account', { body: {}, token })
    if (result.status !== 200) throw new Error(`rpc_error: qa_recreate_account answered ${result.status} ${JSON.stringify(result.body)}`)
    return result.body
  },

  // Makes yesterday's closed daily period unseen for the QA account and, with `weekly`, last week's too; every
  // other one is marked seen (db `qa_seed_turns`, S-008) → the same list as `unseenTurns`.
  async seedTurns({ weekly = false } = {}) {
    const token = await this.signIn()
    const result = await call('/rest/v1/rpc/qa_seed_turns', { body: { p_weekly: weekly }, token })
    if (result.status !== 200) throw new Error(`rpc_error: qa_seed_turns answered ${result.status} ${JSON.stringify(result.body)}`)
    return result.body
  },

  // Recreates the QA target of the nickname reports, 500 points today, and leaves the QA account ranked today
  // (db `qa_seed_reports`, S-009…S-011). `state`: visible (clean target) | review (reported by 3 QA reporters) |
  // refused (clean target, the QA account's own nickname removed) | limit | week_limit (clean target, the reports of
  // today or of this week used) → `{ state, target: { nickname, ref }, me }`.
  async seedReports(state) {
    const token = await this.signIn()
    const result = await call('/rest/v1/rpc/qa_seed_reports', { body: { p_state: state }, token })
    if (result.status !== 200) throw new Error(`rpc_error: qa_seed_reports answered ${result.status} ${JSON.stringify(result.body)}`)
    return result.body
  },

  // Closed periods the QA account has not seen, oldest first (db `ranking_unseen_turns`, F-012); marks nothing →
  // `[{ period, periodStart, position, points, players }]`.
  async unseenTurns() {
    const token = await this.signIn()
    const result = await call('/rest/v1/rpc/ranking_unseen_turns', { body: {}, token })
    if (result.status !== 200) throw new Error(`rpc_error: ranking_unseen_turns answered ${result.status} ${JSON.stringify(result.body)}`)
    return result.body
  },

  // Marks every closed ranking period of the QA account as seen (db `ranking_unseen_turns` / `mark_turns_seen`,
  // F-012), so the turn cards (`ranking_turn_dialog`, app D-46) do not cover the ranking → how many there were.
  async markTurnsSeen() {
    const token = await this.signIn()
    const unseen = await call('/rest/v1/rpc/ranking_unseen_turns', { body: {}, token })
    if (unseen.status !== 200) throw new Error(`rpc_error: ranking_unseen_turns answered ${unseen.status} ${JSON.stringify(unseen.body)}`)
    for (const { period, periodStart } of unseen.body) {
      const result = await call('/rest/v1/rpc/mark_turns_seen', { body: { p_period: period, p_period_start: periodStart }, token })
      if (result.status !== 200 && result.status !== 204) throw new Error(`rpc_error: mark_turns_seen answered ${result.status} ${JSON.stringify(result.body)}`)
    }
    return unseen.body.length
  },

  // Ranking as the QA account sees it (db `get_ranking`): `{ rows, me }`, `kind` = daily | weekly | overall.
  // Own closed periods for a ranking tab (db `ranking_history`, F-012) → `{ rows: [...], best }`.
  async rankingHistory(period) {
    const token = await this.signIn()
    const result = await call('/rest/v1/rpc/ranking_history', { body: { p_period: period }, token })
    if (result.status !== 200) throw new Error(`rpc_error: ranking_history answered ${result.status} ${JSON.stringify(result.body)}`)
    return result.body
  },

  async ranking(kind) {
    const token = await this.signIn()
    const result = await call('/rest/v1/rpc/get_ranking', { body: { p_kind: kind, p_limit: 50 }, token })
    if (result.status !== 200) throw new Error(`rpc_error: get_ranking answered ${result.status} ${JSON.stringify(result.body)}`)
    return result.body
  },
}
