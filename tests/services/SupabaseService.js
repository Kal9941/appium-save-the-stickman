// Service Object — raw HTTP reads against the real Supabase `dev` project, no UI (AGENTS.md `R-POM`:
// layers never mix). Read-only server-state checks behind a scenario; never writes, never a mock
// (`[R-MOCK]`). Contracts: db-save-the-stickman/.agents/PROJECT_CONTEXT.md §7 (RLS) and §8 (RPCs).
// The anon key only reaches what RLS grants to `anon` (config tables); per-user reads need a session.
import { loadEnv } from '../support/loadEnv.js'

const env = loadEnv()

function config() {
  const { url, anonKey } = env.supabase ?? {}
  if (!url || !anonKey) {
    throw new Error('db_unavailable: supabase.url/anonKey missing — fill them in env.local.json (git-ignored)')
  }
  return { url: url.replace(/\/+$/, ''), anonKey }
}

async function request(route, { method = 'GET', body, token } = {}) {
  const { url, anonKey } = config()
  const response = await fetch(`${url}${route}`, {
    method,
    headers: {
      apikey: anonKey,
      authorization: `Bearer ${token ?? anonKey}`,
      ...(body ? { 'content-type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000),
  })
  const text = await response.text()
  let json = null
  try { json = text ? JSON.parse(text) : null } catch { /* non-JSON body */ }
  return { status: response.status, body: json }
}

export const SupabaseService = {
  // `[R-REALAPI]`: fail early with its own category if the `dev` database is unreachable, instead of
  // letting scenarios break midway with a screen error.
  async ensureReachable() {
    let result
    try {
      result = await request('/auth/v1/settings')
    } catch (error) {
      throw new Error(`db_unavailable: ${config().url} unreachable (${error.cause?.code ?? error.message})`)
    }
    if (result.status !== 200) throw new Error(`db_unavailable: /auth/v1/settings answered ${result.status}`)
    // Guest play depends on anonymous sign-ins (app D-19).
    if (result.body?.external?.anonymous_users !== true) {
      throw new Error('db_unavailable: anonymous sign-ins are disabled on dev — guest session cannot start')
    }
    return result.body
  },

  // Config tables readable by `anon` (db §7): `game_rules`, `difficulty_points`, `level_config`, `categories`.
  async select(table, query = 'select=*') {
    const result = await request(`/rest/v1/${table}?${query}`)
    if (result.status !== 200) throw new Error(`rpc select ${table} failed: ${result.status} ${JSON.stringify(result.body)}`)
    return result.body
  },

  // Level thresholds and word mix, ordered by level (`level_config`, db §6 D-17).
  async levelConfig() {
    return this.select('level_config', 'select=*&order=level')
  },

  // Single row: max_errors, error_bonus, max_error_bonus, hint_cost, min_action_interval_ms… (db §6 D-07/D-16).
  async gameRules() {
    return (await this.select('game_rules'))[0]
  },

  // { easy, medium, hard } → base points.
  async difficultyPoints() {
    const rows = await this.select('difficulty_points')
    return Object.fromEntries(rows.map((r) => [r.difficulty, r.base_points]))
  },

  async categoryNames() {
    return (await this.select('categories', 'select=name')).map((c) => c.name)
  },

  // Category names of one language (`pt` | `en` | `es`, F-018).
  async categoryNamesIn(language) {
    return (await this.select('categories', `select=name&language=eq.${language}`)).map((c) => c.name)
  },
}
