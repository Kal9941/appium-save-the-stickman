Feature: Ranking
  The ranking screen from Home (app R2 `T-007`, R5-06 `T-021`): daily, weekly and monthly points tabs, the
  player's own pinned row, its history sheet, and the login dialog a guest gets instead. Positions and points
  come from the real `get_ranking` / `ranking_history` of the QA account.

  Scenario: 6.1 A signed-in account sees the daily and the monthly ranking with its own row
    Given the QA account has 99 points, a nickname and won the word of the day on the last 2 days
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player opens the ranking
    Then the daily ranking shows its caption, its points rows or empty text and the own row not scored today
    When the player switches to the monthly ranking
    Then the monthly ranking shows its caption and the own row with its position, nickname and points

  Scenario: 6.2 Switching the ranking tabs quickly ends on the last tab tapped with its content
    Given the QA account has 99 points, a nickname and won the word of the day on the last 2 days
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the ranking
    When the player switches the ranking tabs quickly several times ending on the monthly tab
    Then the monthly ranking shows its caption and the own row with its position, nickname and points

  Scenario: 6.3 A guest opening the ranking gets the login dialog and can dismiss it
    Given the app is open on the home screen
    When the guest taps the ranking button
    Then the login dialog invites the guest to sign in for the word of the day
    When the guest dismisses the login dialog
    Then the login dialog is closed and the guest stays on the home screen

  Scenario: 6.4 The weekly ranking sits between the daily and the monthly tabs and stays put when the phone is turned
    Given the QA account has 99 points, a nickname and won the word of the day on the last 2 days
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player opens the ranking
    Then the ranking tabs are daily, weekly and monthly in this order
    When the player switches to the weekly ranking
    Then the weekly ranking shows its caption and the own row with its position, nickname and points
    When the device is turned to landscape and back
    Then the app stayed in portrait with the weekly ranking still selected

  # T-021 item 2: own history sheet per tab, compared with the db's `ranking_history`.
  Scenario: 6.5 The own history sheet of each tab matches the closed periods of the account
    Given the QA account has 99 points, a nickname and won the word of the day on the last 2 days
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the ranking
    When the player opens the own history
    Then the history sheet of the daily tab matches the account's closed periods
    When the player closes the history sheet
    And the player switches to the monthly ranking
    And the player opens the own history
    Then the history sheet of the monthly tab matches the account's closed periods

  Scenario: 6.6 The card of the closed day shows the final result once and opens the daily ranking
    Given the QA account has 99 points, a nickname and won the word of the day on the last 2 days
    And the QA account has not seen yesterday's closed ranking
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player opens the ranking with closed periods still unseen
    Then the turn card shows the result of the closed day
    When the player goes on to the current ranking from the turn card
    Then the turn card is closed with the daily tab selected
    When the player leaves the ranking and opens it again
    Then no turn card is shown again

  Scenario: 6.7 The own history opened from the card of the closed day includes that day
    Given the QA account has 99 points, a nickname and won the word of the day on the last 2 days
    And the QA account has not seen yesterday's closed ranking
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player opens the ranking with closed periods still unseen
    Then the turn card shows the result of the closed day
    When the player opens the own history from the turn card
    Then the daily history sheet starts with the closed day of the card
    When the player closes the history sheet
    And the player leaves the ranking and opens it again
    Then no turn card is shown again

  Scenario: 6.8 Dismissing the card of the closed day with the system back counts as seen
    Given the QA account has 99 points, a nickname and won the word of the day on the last 2 days
    And the QA account has not seen yesterday's closed ranking
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player opens the ranking with closed periods still unseen
    Then the turn card shows the result of the closed day
    When the player dismisses the turn card with the system back
    Then the turn card is closed with the daily tab selected
    When the player leaves the ranking and opens it again
    Then no turn card is shown again

  Scenario: 6.9 With a day and a week closed the cards come oldest first and the week's opens the weekly ranking
    Given the QA account has 99 points, a nickname and won the word of the day on the last 2 days
    And the QA account has not seen yesterday's and last week's closed rankings
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player opens the ranking with closed periods still unseen
    Then the turn cards come oldest first, the week's one going on to the weekly ranking
    And the turn card is closed with the weekly tab selected
    When the player leaves the ranking and opens it again
    Then no turn card is shown again

  # T-039 item 1.
  Scenario: 6.10 Hiding a player masks the nickname only and showing the player brings it back
    Given the QA account has 99 points, a nickname and won the word of the day on the last 2 days
    And another QA player with points today is in the ranking
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the ranking
    When the player opens the options of the other QA player
    Then the player sheet shows the nickname and the position in today's ranking
    When the player hides the other QA player
    Then the player hidden notice is shown
    And the other QA player's row reads "Jogador oculto" with the same position and points
    When the player opens the options of the other QA player
    And the player shows the other QA player again
    Then the player shown again notice is shown
    And the other QA player's row reads the nickname with the same position and points

  # T-039 item 2.
  Scenario: 6.11 Cancelling a report changes nothing and confirming it hides the player
    Given the QA account has 99 points, a nickname and won the word of the day on the last 2 days
    And another QA player with points today is in the ranking
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the ranking
    When the player opens the options of the other QA player
    And the player asks to report the nickname
    Then the report dialog explains what happens to the nickname
    When the player cancels the report
    Then the other QA player's row reads the nickname with the same position and points
    When the player opens the options of the other QA player
    And the player asks to report the nickname
    And the player confirms the report
    Then the report sent notice is shown
    And the other QA player's row reads "Jogador oculto" with the same position and points

  # T-039 item 3.
  Scenario: 6.12 The own row in the list has no options button
    Given the QA account has 99 points, a nickname and won the word of the day on the last 2 days
    And another QA player with points today is in the ranking
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player opens the ranking
    Then the other QA player's row has the options button and the own row has none

  # T-039 item 4.
  @offline
  Scenario: 6.13 Reporting without a connection warns and leaves the row unchanged
    Given the QA account has 99 points, a nickname and won the word of the day on the last 2 days
    And another QA player with points today is in the ranking
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the ranking
    When the player opens the options of the other QA player
    And the player asks to report the nickname
    And the device loses its connection
    And the player confirms the report
    Then the offline notice is shown
    And the other QA player's row reads the nickname with the same position and points

  # T-039 item 6.
  Scenario: 6.14 A nickname reported by three players reads as under review with no options button
    Given the QA account has 99 points, a nickname and won the word of the day on the last 2 days
    And another QA player with points today was reported by three players
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player opens the ranking
    Then the other QA player's row reads "Apelido em análise" with the same position and points
    And the other QA player's row has no options button

  # T-039 item 7.
  Scenario: 6.15 A refused nickname asks for a new one once per visit and saving it keeps the points
    Given the QA account has 99 points, a nickname and won the word of the day on the last 2 days
    And the QA account's nickname was refused
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player with a refused nickname opens the ranking
    Then the nickname dialog says the nickname was removed
    When the player chooses not now in the nickname dialog
    Then the nickname dialog does not open again during the visit
    When the player leaves the ranking and opens it again without a nickname
    Then the nickname dialog says the nickname was removed
    When the player submits a free nickname
    Then the nickname saved notice is shown
    And the daily ranking shows the own row with the new nickname and the same points

  # Daily report limit (`JF024`), QA data from db S-010.
  Scenario: 6.16 Reporting past the daily limit warns and hides nobody
    Given the QA account has 99 points, a nickname and won the word of the day on the last 2 days
    And the QA account has used every report of today and another QA player is in the ranking
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the ranking
    When the player opens the options of the other QA player
    And the player asks to report the nickname
    And the player confirms the report
    Then the daily report limit notice is shown
    And the other QA player's row reads the nickname with the same position and points

  Scenario: 6.17 Reporting past the weekly limit points to next week and hides nobody
    Given the QA account has 99 points, a nickname and won the word of the day on the last 2 days
    And the QA account has used every report of this week and another QA player is in the ranking
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the ranking
    When the player opens the options of the other QA player
    And the player asks to report the nickname
    And the player confirms the report
    Then the weekly report limit notice is shown
    And the other QA player's row reads the nickname with the same position and points
