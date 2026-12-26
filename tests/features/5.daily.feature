Feature: Word of the day
  The word-of-the-day card on Home and the daily game (app R2 plan 3, `T-009`): one attempt per BRT day, ×2
  points, its own Result with the position line. The QA account's daily word is always PORTA-RETRATO (db
  `S-003`): 5.1–5.4 lose it with rare letters, 5.8 wins it. `qa_reset_player` also resets the QA account's
  daily attempt; `qa_seed_streak(N)` gives it an N-day streak (`T-013`).

  Scenario: 5.1 A signed-in account sees the word of the day available on the home screen
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    Then the word of the day card is available
    And the word of the day card shows no streak for an account without one

  Scenario: 5.2 Leaving the word of the day after a miss shows it in progress on the home screen
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player opens the word of the day
    Then the game shows the word of the day badge
    When the player guesses letters until one misses
    And the player leaves the word of the day
    Then the word of the day card shows it in progress with the errors left

  Scenario: 5.3 Losing the word of the day shows its result, the daily ranking and the card done
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player opens the word of the day
    And the player keeps guessing letters until the game is over
    Then the daily result says the word of the day was lost with 0 points
    And the daily result shows no streak
    When the player opens the ranking from the daily result
    Then the ranking opens on the daily tab
    When the player goes back from the ranking
    Then the word of the day card says it is done without points
    And the word of the day card shows no streak for an account without one

  Scenario: 5.4 Tapping the finished word of the day opens its result directly
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player has lost the word of the day and gone back home
    When the player opens the finished word of the day watching every frame
    Then no frame showed the word or a key before the daily result
    And the daily result of the lost word of the day is shown with no keyboard

  Scenario: 5.5 A guest tapping the word of the day gets the login dialog and can dismiss it
    Given the app is open on the home screen
    Then the word of the day card is locked for the guest
    And the locked card screenshot is attached for a visual check
    And the locked card shows no streak
    When the guest taps the word of the day card
    Then the login dialog invites the guest to sign in for the word of the day
    When the guest dismisses the login dialog
    Then the login dialog is closed and the guest stays on the home screen

  Scenario: 5.6 Coming back to the home screen reads the word of the day once
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the word of the day card is available
    When the player opens the settings screen
    And the player goes back from the settings screen
    Then the app log shows a single word of the day read after the home screen came back

  Scenario: 5.7 An account with a 2-day streak sees it and the next bonus on the word of the day card
    Given the QA account has 0 points, a nickname and a 2-day streak
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 0 points
    Then the word of the day card shows a 2-day streak and the bonus of the third day

  Scenario: 5.8 Winning the word of the day on the third day adds the streak bonus to the total
    Given the QA account has 0 points, a nickname and a 2-day streak
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 0 points
    When the player opens the word of the day
    And the player wins the QA word of the day
    Then the daily result shows the doubled points, the 3-day streak bonus inside the total and the next bonus
    When the player goes home from the daily result
    Then the word of the day card shows it won with a 3-day streak and no next bonus

  # T-016: daily-word reminder (dev launch extra `qa_notify`) and the once-only notification permission prompt.
  Scenario: 5.9 The reminder check notifies a signed-in player who has not played the word of the day and the notification opens home
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the word of the day card is available
    When the daily reminder check runs now
    Then the app logged the reminder as shown
    And the word of the day notification is in the shade
    When the player taps the word of the day notification
    Then the home screen is shown again

  Scenario: 5.10 The reminder check skips a player who already finished the word of the day
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player has lost the word of the day and gone back home
    When the daily reminder check runs now
    Then the app logged the reminder as skipped because the word was played
    And there is no word of the day notification

  # Starts from the fresh-install permission state (revoked, flags cleared) instead of the granted default.
  @notify_prompt
  Scenario: 5.11 The notification permission is asked once, back home after the first finished word of the day
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player loses the word of the day and goes back home
    Then the system asks for the notification permission
    When the player allows notifications
    Then the home screen is shown with notifications allowed
    When the player opens the finished word of the day and goes back home
    Then the system does not ask for the notification permission again

  Scenario: 5.12 Winning the word of the day without a nickname asks for one and then shows the position
    Given the QA account has 0 points
    And the QA account has no nickname
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 0 points
    When the player opens the word of the day
    And the player without a nickname wins the QA word of the day
    Then the nickname dialog opens by itself over the daily result
    When the player chooses not now in the nickname dialog
    Then the daily result invites the player to choose a nickname to enter the ranking
    When the player opens the nickname dialog from the daily result
    And the player submits a free nickname
    Then the daily result shows the player's position instead of the invitation

  # T-041: words in the app's language (R6-09).
  @language
  Scenario: 5.13 The word of the day started in English continues in Spanish as the same single attempt
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the settings screen
    And the player chooses "English" in the language sheet
    And the player goes back from the settings screen
    When the player opens the word of the day
    Then the word of the day is a word in "English"
    When the player guesses letters until one misses
    And the player leaves the word of the day
    And the player opens the settings screen
    And the player chooses "Español" in the language sheet
    And the player goes back from the settings screen
    And the player continues the word of the day
    Then the same word of the day in "English" comes back with its texts in "Español"
    When the player finishes losing the word of the day
    Then the word of the day is over in every language with that single attempt
