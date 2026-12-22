import { Given, When, Then } from '@wdio/cucumber-framework'
import { expect, driver } from '@wdio/globals'
import { HomePage, HOME } from '../pages/HomePage.js'
import { RankingPage, RANKING, LOGIN_DIALOG, HISTORY, TURN } from '../pages/RankingPage.js'
import { QaAccountService } from '../services/QaAccountService.js'
import { freeNickname } from './4.account.steps.js'

const ranking = () => new RankingPage(driver)
const home = () => new HomePage(driver)

// R5-06 (`T-021`): every tab is points; captions name Brasília time (app §10.11).
const BRT = 'America/Sao_Paulo'
const monthName = (date = new Date()) => new Intl.DateTimeFormat('pt-BR', { month: 'long', timeZone: BRT }).format(date)
const CAPTION = {
  daily: () => 'Pontos de todas as palavras de hoje, palavra do dia (×2) incluída. Zera à meia-noite, horário de Brasília (UTC−3).',
  weekly: () => 'Pontos ganhos nesta semana, palavra do dia e bônus de sequência incluídos. Zera na segunda às 00:00, horário de Brasília (UTC−3).',
  monthly: () => `Pontos ganhos em ${monthName()}, palavra do dia e bônus de sequência incluídos. Zera no dia 1º às 00:00, horário de Brasília (UTC−3).`,
}
const EMPTY = { daily: 'Ninguém pontuou hoje ainda.', weekly: 'Ninguém pontuou nesta semana ainda.', monthly: 'Ninguém pontuou neste mês ainda.' }
const TAB = { daily: RANKING.tabDaily, weekly: RANKING.tabWeekly, monthly: RANKING.tabMonthly }
const TAB_LABEL = { daily: 'Diário', weekly: 'Semanal', monthly: 'Mensal' }
// pt-BR thousands ("1.240 pts"), as the app writes it.
const pts = (n) => `${n.toLocaleString('pt-BR')} pts`

// Waits until `tab` is the selected one and its first load is over.
async function waitForTab(tab) {
  await driver.waitUntil(async () => ranking().selected(tab), {
    timeout: 10000, interval: 300, timeoutMsg: `${tab} not selected within 10000ms`,
  })
  await ranking().waitForGone(RANKING.loading, 20000)
}

// Only `kind` is selected among the three tabs.
async function expectSelected(kind) {
  for (const [k, tab] of Object.entries(TAB)) expect(await ranking().selected(tab)).toBe(k === kind)
}

// Rows XOR empty text, matching the db for the QA account right now; the first row reads "N pts".
async function expectListMatchesServer(kind, server) {
  if (server.rows.length === 0) {
    expect(await ranking().labelOf(RANKING.empty)).toBe(EMPTY[kind])
    expect(await ranking().count(RANKING.row(1))).toBe(0)
  } else {
    expect(await ranking().count(RANKING.empty)).toBe(0)
    expect(await ranking().textOf('ranking_text_detail_1')).toBe(pts(server.rows[0].totalPoints))
  }
}

async function expectOwnRowRanked(kind, nickname) {
  const server = await QaAccountService.ranking(kind)
  expect(server.me.nickname).toBe(nickname)
  expect(typeof server.me.position).toBe('number')
  expect(await ranking().labelOf(RANKING.caption)).toBe(CAPTION[kind]())
  expect(await ranking().labelOf(RANKING.mePosition)).toContain(String(server.me.position))
  expect(await ranking().labelOf(RANKING.meName)).toBe(`${nickname} (você)`)
  expect(await ranking().labelOf(RANKING.meDetail)).toBe(pts(server.me.totalPoints))
}

// ---- shared

// Own state arranged through the db (`[R-DATA]`): points reset, a fresh nickname (the reset restores the free
// change, db S-005) and won daily games on the last 2 days (`qa_seed_streak`, S-003), so the account is
// ranked this week and this month but has not scored today.
Given('the QA account has {int} points, a nickname and won the word of the day on the last 2 days', async function (points) {
  const reset = await QaAccountService.resetPlayer(points)
  expect(reset.totalPoints).toBe(points)
  this.nickname = freeNickname()
  expect((await QaAccountService.setNickname(this.nickname)).nickname).toBe(this.nickname)
  await QaAccountService.seedStreak(2)
  this.qaPoints = points
})

// Turn cards of closed periods (R5-06, from 2026-12-19 on) would open over the ranking: mark them seen first.
When('the player opens the ranking', async () => {
  await QaAccountService.markTurnsSeen()
  await home().waitUntilLoaded()
  await home().tap(RANKING.open)
  await ranking().waitUntilLoaded()
})

When('the player switches to the monthly ranking', async () => {
  await ranking().tap(RANKING.tabMonthly)
  await waitForTab(RANKING.tabMonthly)
})

When('the player switches to the weekly ranking', async () => {
  await ranking().tap(RANKING.tabWeekly)
  await waitForTab(RANKING.tabWeekly)
})

// ---- 6.1 A signed-in account sees the daily and the monthly ranking with its own row

Then('the daily ranking shows its caption, its points rows or empty text and the own row not scored today', async () => {
  expect(await ranking().textOf(RANKING.title)).toBe('Ranking')
  await expectSelected('daily')
  expect(await ranking().labelOf(RANKING.caption)).toBe(CAPTION.daily())
  const server = await QaAccountService.ranking('daily')
  await expectListMatchesServer('daily', server)
  // The seeded wins are yesterday and before: nothing today, so no position.
  expect(server.me.position ?? null).toBe(null)
  expect(await ranking().count(RANKING.me)).toBe(1)
  expect(await ranking().labelOf(RANKING.meDetail)).toBe('Você ainda não pontuou hoje')
  expect(await ranking().count(RANKING.mePosition)).toBe(0)
})

Then('the monthly ranking shows its caption and the own row with its position, nickname and points', async function () {
  await expectSelected('monthly')
  await expectListMatchesServer('monthly', await QaAccountService.ranking('monthly'))
  await expectOwnRowRanked('monthly', this.nickname)
})

// ---- 6.2 Switching the ranking tabs quickly ends on the last tab tapped with its content

When('the player switches the ranking tabs quickly several times ending on the monthly tab', async () => {
  // No wait between taps on purpose: the app must settle on the last tab tapped, never stuck loading.
  for (const tab of [RANKING.tabMonthly, RANKING.tabDaily, RANKING.tabWeekly, RANKING.tabDaily, RANKING.tabMonthly]) {
    await ranking().tap(tab)
  }
  await waitForTab(RANKING.tabMonthly)
  expect(await ranking().count(RANKING.loading)).toBe(0)
})

// ---- 6.3 A guest opening the ranking gets the login dialog and can dismiss it

When('the guest taps the ranking button', async () => {
  await home().waitUntilLoaded()
  await home().tap(RANKING.open)
  await home().waitForVisible(LOGIN_DIALOG.title)
})

Then('the login dialog invites the guest to sign in for the word of the day', async () => {
  expect(await home().textOf(LOGIN_DIALOG.title)).toBe('Entre para jogar a palavra do dia')
  // 0.7.0.1 (`T-018`): the body no longer names Google — email accounts exist too.
  expect(await home().textOf(LOGIN_DIALOG.body)).toBe('Com uma conta seu progresso fica salvo e você entra no ranking com um apelido. Seu nome nunca aparece.')
  expect(await home().labelOf(LOGIN_DIALOG.confirm)).toBe('Entrar com Google')
  expect(await home().labelOf(LOGIN_DIALOG.cancel)).toBe('Agora não')
  expect(await home().count(RANKING.title)).toBe(0)
})

When('the guest dismisses the login dialog', async () => {
  await home().tap(LOGIN_DIALOG.cancel)
})

Then('the login dialog is closed and the guest stays on the home screen', async () => {
  await home().waitForGone(LOGIN_DIALOG.title)
  expect(await home().count(LOGIN_DIALOG.title)).toBe(0)
  expect(await home().count(RANKING.title)).toBe(0)
  // Home scrolls since `T-009` (word-of-the-day card): the guest footer can sit below the fold.
  await home().scrollUntilVisible(HOME.guest)
  expect(await home().textOf(HOME.guest)).toBe('Jogando como convidado')
})

// ---- 6.4 The weekly ranking sits between the daily and the monthly tabs and survives a rotation

Then('the ranking tabs are daily, weekly and monthly in this order', async () => {
  const left = async (tab) => RankingPage.bounds(await ranking().attribute(tab, 'bounds')).l
  const [daily, weekly, monthly] = [await left(RANKING.tabDaily), await left(RANKING.tabWeekly), await left(RANKING.tabMonthly)]
  expect(daily).toBeLessThan(weekly)
  expect(weekly).toBeLessThan(monthly)
  for (const [k, tab] of Object.entries(TAB)) expect(await ranking().labelOf(tab)).toBe(TAB_LABEL[k])
  expect(await ranking().count('ranking_tab_overall')).toBe(0)
})

Then('the weekly ranking shows its caption and the own row with its position, nickname and points', async function () {
  await expectSelected('weekly')
  await expectListMatchesServer('weekly', await QaAccountService.ranking('weekly'))
  await expectOwnRowRanked('weekly', this.nickname)
})

// Portrait only on phones since 0.7.4.2 (D-53, `T-024`): Appium's `setOrientation` is refused ("locked
// programmatically"), so the phone is turned the way a user would — system rotation forced to landscape
// (`user_rotation 1`, auto-rotate off) — and restored in `finally` to what it was before.
const shell = (command, args) => driver.execute('mobile: shell', { command, args })
When('the device is turned to landscape and back', async function () {
  const before = {
    auto: String(await shell('settings', ['get', 'system', 'accelerometer_rotation'])).trim(),
    user: String(await shell('settings', ['get', 'system', 'user_rotation'])).trim(),
  }
  try {
    await shell('settings', ['put', 'system', 'accelerometer_rotation', '0'])
    await shell('settings', ['put', 'system', 'user_rotation', '1'])
    await driver.pause(2000) // the system applies the rotation asynchronously; fixed settle, nothing to poll on
    await ranking().waitForVisible(RANKING.title)
    const { width, height } = await driver.getWindowRect()
    this.turnedWindow = { width, height }
  } finally {
    await shell('settings', ['put', 'system', 'user_rotation', before.user === 'null' ? '0' : before.user])
    await shell('settings', ['put', 'system', 'accelerometer_rotation', before.auto === 'null' ? '0' : before.auto])
  }
})

Then('the app stayed in portrait with the weekly ranking still selected', async function () {
  // While the device was asked to be landscape, the app window stayed taller than wide.
  expect(this.turnedWindow.height).toBeGreaterThan(this.turnedWindow.width)
  await ranking().waitForVisible(RANKING.title)
  await ranking().waitForGone(RANKING.loading, 20000)
  expect(await ranking().selected(RANKING.tabWeekly)).toBe(true)
  expect(await ranking().labelOf(RANKING.caption)).toBe(CAPTION.weekly())
})

// ---- 6.5 The own history sheet of each tab (T-021 item 2)

const HISTORY_CAPTION = {
  daily: 'Seus últimos 30 dias. Os dias em que você não jogou não aparecem.',
  monthly: 'Seus últimos 12 meses. Os meses em que você não jogou não aparecem.',
}
const HISTORY_EMPTY = 'Ainda não há histórico aqui. Ele começa na próxima virada do ranking.'

When('the player opens the own history', async () => {
  await ranking().scrollUntilVisible(RANKING.history)
  expect(await ranking().labelOf(RANKING.history)).toBe('Meu histórico')
  await ranking().tap(RANKING.history)
  await ranking().waitForVisible(HISTORY.title, 15000)
  await ranking().waitForGone(HISTORY.loading, 20000)
})

async function expectHistory(kind) {
  expect(await ranking().textOf(HISTORY.title)).toBe(`Meu histórico · ${TAB_LABEL[kind]}`)
  const server = await QaAccountService.rankingHistory(kind)
  if (server.rows.length === 0) {
    // No closed period yet for this account (the first turn is the daily of 2026-12-18, closed at midnight BRT).
    expect(await ranking().textOf(HISTORY.empty)).toBe(HISTORY_EMPTY)
    expect(await ranking().count(HISTORY.best)).toBe(0)
    expect(await ranking().count(HISTORY.row(1))).toBe(0)
  } else {
    expect(await ranking().count(HISTORY.empty)).toBe(0)
    expect(await ranking().textOf(HISTORY.caption)).toBe(HISTORY_CAPTION[kind])
    expect(await ranking().count(HISTORY.best)).toBe(1)
    // Newest first: row 1 carries the newest period's position and points (`content-desc` "<label>, Nº, N pts").
    // Compose puts it on a child node of the row, not on the tagged one (dump 2026-12-21).
    const first = server.rows[0]
    const desc = await ranking().descriptionOf(HISTORY.row(1))
    expect(desc).toContain(`, ${first.position}º, ${pts(first.points)}`)
  }
}

Then('the history sheet of the daily tab matches the account\'s closed periods', async () => {
  await expectHistory('daily')
})

Then('the history sheet of the monthly tab matches the account\'s closed periods', async () => {
  await expectHistory('monthly')
})

When('the player closes the history sheet', async () => {
  await driver.back()
  await ranking().waitForGone(HISTORY.title)
})

// ---- 6.6–6.9 The turn card of a closed period (T-034, D-46)

const dayMonth = (iso, plusDays = 0) => {
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d + plusDays))
  return `${String(date.getUTCDate()).padStart(2, '0')}/${String(date.getUTCMonth() + 1).padStart(2, '0')}`
}
const yesterdayBrt = () => new Intl.DateTimeFormat('en-CA', { timeZone: BRT }).format(new Date(Date.now() - 24 * 60 * 60 * 1000))
const TURN_TEXT = {
  daily: {
    label: (start) => dayMonth(start),
    title: (label) => `O dia ${label} terminou`,
    body: (label, points) => `No ranking diário de ${label}, com ${points} pontos.`,
    fresh: 'Hoje começou do zero: boa sorte!',
    confirm: 'Ver o ranking de hoje',
  },
  weekly: {
    label: (start) => `${dayMonth(start)} a ${dayMonth(start, 6)}`,
    title: (label) => `A semana de ${label} terminou`,
    body: (label, points) => `No ranking semanal de ${label}, com ${points} pontos.`,
    fresh: 'Uma nova semana começou do zero: boa sorte!',
    confirm: 'Ver o ranking desta semana',
  },
}
// The card opens after the list loads, one `ranking_unseen_turns` call later.
const TURN_CARD_MS = 15000
// Observation window for "no card" (`[R-AFP]`): longer than the card took to open when there was one.
const NO_CARD_WINDOW_MS = 6000

// The card on screen is `turn`, a row of `ranking_unseen_turns`. The position is asserted by its sentence.
async function expectTurnCard(turn) {
  const text = TURN_TEXT[turn.period]
  const label = text.label(turn.periodStart)
  await driver.waitUntil(async () => (await ranking().count(TURN.title)) > 0 && (await ranking().textOf(TURN.title)) === text.title(label), {
    timeout: TURN_CARD_MS, interval: 300, timeoutMsg: `turn card "${text.title(label)}" not shown within ${TURN_CARD_MS}ms`,
  })
  expect(await ranking().textOf(TURN.place)).toBe(`Você ficou em ${turn.position}º lugar`)
  expect(await ranking().textOf(TURN.body)).toBe(text.body(label, turn.points.toLocaleString('pt-BR')))
  expect(await ranking().textOf(TURN.fresh)).toBe(text.fresh)
  expect(await ranking().labelOf(TURN.confirm)).toBe(text.confirm)
  expect(await ranking().labelOf(TURN.history)).toBe('Meu histórico')
}

Given('the QA account has not seen yesterday\'s closed ranking', async function () {
  this.turns = await QaAccountService.seedTurns()
  expect(this.turns.map((t) => t.period)).toEqual(['daily'])
  expect(this.turns[0].periodStart).toBe(yesterdayBrt())
})

Given('the QA account has not seen yesterday\'s and last week\'s closed rankings', async function () {
  this.turns = await QaAccountService.seedTurns({ weekly: true })
  expect(this.turns.map((t) => t.period).sort()).toEqual(['daily', 'weekly'])
})

// Unlike "the player opens the ranking", marks nothing as seen: the turn card must open.
When('the player opens the ranking with closed periods still unseen', async () => {
  await home().waitUntilLoaded()
  await home().tap(RANKING.open)
})

Then('the turn card shows the result of the closed day', async function () {
  await expectTurnCard(this.turns[0])
})

When('the player goes on to the current ranking from the turn card', async () => {
  await ranking().tap(TURN.confirm)
})

When('the player dismisses the turn card with the system back', async () => {
  await driver.back()
})

When('the player opens the own history from the turn card', async () => {
  await ranking().tap(TURN.history)
  await ranking().waitForVisible(HISTORY.title, 15000)
  await ranking().waitForGone(HISTORY.loading, 20000)
})

Then(/^the turn card is closed with the (daily|weekly) tab selected$/, async (kind) => {
  await ranking().waitForGone(TURN.title)
  await waitForTab(TAB[kind])
  await expectSelected(kind)
  expect(await ranking().labelOf(RANKING.caption)).toBe(CAPTION[kind]())
})

Then('the daily history sheet starts with the closed day of the card', async function () {
  await expectHistory('daily')
  const [turn] = this.turns
  const desc = await ranking().descriptionOf(HISTORY.row(1))
  expect(desc).toBe(`${dayMonth(turn.periodStart)}, ${turn.position}º, ${pts(turn.points)}`)
})

// The week's card goes on to its ranking and the day's is dismissed (the tab stays), so the weekly tab ends
// selected in either order: the week comes first except on Mondays, when both periods ended together (db S-008).
Then('the turn cards come oldest first, the week\'s one going on to the weekly ranking', async function () {
  const mondayBrt = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: BRT }).format(new Date()) === 'Monday'
  expect(this.turns.map((t) => t.period)).toEqual(mondayBrt ? ['daily', 'weekly'] : ['weekly', 'daily'])
  for (const turn of this.turns) {
    await expectTurnCard(turn)
    if (turn.period === 'weekly') await ranking().tap(TURN.confirm)
    else await driver.back()
  }
})

When('the player leaves the ranking and opens it again', async () => {
  await ranking().tap(RANKING.back)
  await home().waitUntilLoaded()
  await home().tap(RANKING.open)
  await ranking().waitUntilLoaded()
})

// The list is loaded (right screen) and stays without a card for the whole window; the server agrees.
Then('no turn card is shown again', async () => {
  await ranking().waitForVisible(RANKING.me)
  const end = Date.now() + NO_CARD_WINDOW_MS
  while (Date.now() < end) {
    expect(await ranking().count(TURN.title)).toBe(0)
    await driver.pause(500)
  }
  expect(await ranking().count(RANKING.me)).toBe(1)
  expect(await QaAccountService.unseenTurns()).toEqual([])
})
