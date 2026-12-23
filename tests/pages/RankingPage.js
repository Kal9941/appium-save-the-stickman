// Ranking screen (route `RankingRoute(tab)`) and the guest login dialog. Tags:
// app-save-the-stickman/.agents/PROJECT_CONTEXT.md §10.11, §10.12 (T-007).
import { BasePage } from './BasePage.js'

export const RANKING = {
  open: 'home_button_ranking',
  back: 'ranking_button_back',
  title: 'ranking_text_title',
  tabDaily: 'ranking_tab_daily',
  tabWeekly: 'ranking_tab_weekly', // R4-01, `T-013`
  tabMonthly: 'ranking_tab_monthly', // R5-06, `T-021` (replaced `ranking_tab_overall`)
  caption: 'ranking_text_caption',
  list: 'ranking_list',
  row: (n) => `ranking_row_${n}`,
  rowName: (n) => `ranking_text_name_${n}`,
  rowDetail: (n) => `ranking_text_detail_${n}`,
  rowMore: (n) => `ranking_button_more_${n}`, // R6-08, `T-039`: absent on the own row and under review
  empty: 'ranking_text_empty',
  loading: 'ranking_loading',
  retry: 'ranking_button_retry',
  me: 'ranking_row_me',
  mePosition: 'ranking_text_me_position',
  meName: 'ranking_text_me_name',
  meDetail: 'ranking_text_me_detail',
  meNickname: 'ranking_button_me_nickname',
  history: 'ranking_button_history', // "Meu histórico" (R5-06)
}

// "Meu histórico" bottom sheet (R5-06, `T-021`; app §10.11).
export const HISTORY = {
  sheet: 'history_sheet',
  title: 'history_text_title',
  loading: 'history_loading',
  retry: 'history_button_retry',
  best: 'history_card_best',
  bestText: 'history_text_best',
  caption: 'history_text_caption',
  list: 'history_list',
  row: (n) => `history_row_${n}`,
  empty: 'history_text_empty',
}

// Turn card of a closed period (D-46, `T-034`; app §10.11), a dialog over the ranking.
export const TURN = {
  dialog: 'ranking_turn_dialog',
  title: 'ranking_turn_text_title',
  place: 'ranking_turn_text_place',
  body: 'ranking_turn_text_body',
  fresh: 'ranking_turn_text_fresh',
  confirm: 'ranking_turn_button_confirm',
  history: 'ranking_turn_button_history',
}

// Options of another player's row (R6-08, `T-039`; app §10.11): bottom sheet, then the report dialog.
export const PLAYER = {
  title: 'player_text_title',
  position: 'player_text_position',
  close: 'player_button_close',
  report: 'player_button_report',
  hide: 'player_button_hide',
  show: 'player_button_show',
}

export const REPORT = {
  title: 'report_text_title',
  body: 'report_text_body',
  confirm: 'report_button_confirm',
  cancel: 'report_button_cancel',
}

export const LOGIN_DIALOG = {
  dialog: 'login_dialog',
  title: 'login_text_title',
  body: 'login_text_body',
  confirm: 'login_button_confirm',
  cancel: 'login_button_cancel',
}

export class RankingPage extends BasePage {
  async waitUntilLoaded() {
    await this.waitForVisible(RANKING.title, 20000)
    await this.waitForGone(RANKING.loading, 20000)
  }

  async selected(tag) {
    return (await this.attribute(tag, 'selected')) === 'true'
  }
}
