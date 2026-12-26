Feature: Game
  A game against the real dev word pool: masked word, category, errors left, keyboard, hints and the end of
  the game. The word is drawn by the server, so these scenarios assert rules that hold for any word.

  Scenario: 2.1 A new game shows the category, every error left, the hidden word and no hints
    Given the app is open on the home screen
    When the player starts a game
    Then the game screen shows the title and the player's level
    And the game shows one of the categories of the word pool
    And the game shows every error left
    And the word is fully hidden
    And no hint has been shown yet
    And every key of the keyboard is enabled

  Scenario: 2.2 Each guessed letter disables its key and either reveals letters or costs one error
    Given the app is open on the home screen
    And the player starts a game
    When the player guesses the letters "A,E,O"
    Then every guessed key is disabled
    And each guess either revealed letters or cost exactly one error

  Scenario: 2.3 Running out of errors loses the game and reveals the word with no points
    Given the app is open on the home screen
    And the player starts a game
    When the player keeps guessing letters until the game is over
    Then the result screen says the game was lost with 0 points
    And the revealed word contains every letter that hit and none that missed
    And the result screen shows the category of the game
    When the player goes back home from the result screen
    Then the home screen still shows 0 points

  Scenario: 2.4 Confirming a hint shows the first hint without spending an error
    Given the app is open on the home screen
    And the player starts a game
    When the player opens the hint dialog
    Then the hint dialog asks to spend the hint cost
    When the player confirms the hint
    Then the first hint is shown as hint 1 of the level's maximum
    And the game still shows every error left

  Scenario: 2.5 Cancelling the hint dialog shows no hint
    Given the app is open on the home screen
    And the player starts a game
    When the player opens the hint dialog
    And the player cancels the hint
    Then the hint dialog is closed
    And no hint has been shown yet

  Scenario: 2.6 Leaving a game and playing again resumes the same game
    Given the app is open on the home screen
    And the player starts a game
    And the player guesses the letters "E"
    When the player leaves the game and plays again
    Then the same game is resumed with its category, word and errors left
    And every guessed key is disabled

  Scenario: 2.7 Killing the app mid-game and playing again resumes the same game
    Given the app is open on the home screen
    And the player starts a game
    And the player guesses the letters "E"
    When the app is killed and reopened and the player plays again
    Then the same game is resumed with its category, word and errors left
    And every guessed key is disabled

  # T-026 (db B-013, anti-farm): a win under `game_rules.min_scored_game_ms` is worth no points.
  Scenario: 2.8 A win in under three seconds shows the too fast text and gives no points
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player wins the first QA word as fast as the keyboard allows
    Then the result screen says the win was too fast to score
    When the player goes back home from the result screen
    Then the home screen shows the QA account's level and 99 points

  Scenario: 2.9 A win that reaches the next level shows the level up screen and the score breakdown
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player starts a game
    When the player uses 1 hint
    And the player wins the first QA word after missing the letter "z"
    Then the level up screen shows the new level and its word mix
    When the player continues from the level up screen
    Then the result screen shows the score breakdown of an easy word with 1 miss and 1 hint
    When the player goes back home from the result screen
    Then the home screen shows the new total and the new level

  Scenario: 2.10 A key without accent reveals the accented letters of the word
    Given the QA account has 0 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 0 points
    And the player starts a game
    When the player guesses the letters "A"
    Then the word shows the letters A and Ã and still hides the other three
    And the game still shows every error left

  Scenario Outline: 2.11 Level <level> allows only two hints per word
    Given the QA account has <points> points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and <points> points
    And the player starts a game
    When the player uses 2 hints
    Then the game shows 2 hints as the maximum of level <level> and offers no other hint

    Examples:
      | level | points |
      | 4     | 700    |
      | 5     | 1500   |

  # T-041: words in the app's language (R6-09).
  @language
  Scenario Outline: 2.12 A game started in <first> keeps its word after switching to <second> and the next one is in <second>
    Given the app is open on the home screen
    And the player opens the settings screen
    And the player chooses "<first>" in the language sheet
    And the player goes back from the settings screen
    When the player starts a game
    Then the new game has a word in "<first>"
    When the player guesses the letters "E"
    And the player leaves the game for the home screen
    And the player opens the settings screen
    And the player chooses "<second>" in the language sheet
    And the player goes back from the settings screen
    And the player plays again from the home screen
    Then the same game with the "<first>" word comes back with its texts in "<second>"
    When the player keeps guessing letters until the game is over
    And the player goes back home from the result screen
    And the player starts a game
    Then the new game has a word in "<second>"

    Examples:
      | first   | second  |
      | English | Español |
      | Español | English |

  # T-041: words in the app's language (R6-09).
  @language
  Scenario: 2.13 Playing in a language without words for the account shows the notice and returns to the home screen
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the settings screen
    And the player chooses "English" in the language sheet
    And the player goes back from the settings screen
    When the player taps play with no word in the language
    Then the no words notice is shown in "English"
    And the player is back on the home screen and no game was started

  # T-042: guided first game and welcome bonus (R6-10).
  @guide
  Scenario: 2.14 A new player follows the whole guide, gets the welcome bonus and then plays a normal game
    Given the app is open on the home screen
    When the new player taps play
    And the player follows the guide up to the free step
    And the player finds the last letters of the guide
    Then the guide is won with the welcome bonus and the values of the next games
    When the guest goes through the sign-in, the example ranking and the example history
    And the player goes home from the guide
    Then the home screen shows the points of the welcome bonus
    And playing again opens a normal game instead of the guide

  # T-042: guided first game and welcome bonus (R6-10).
  @guide
  Scenario: 2.15 Losing in the guide goes back to the free step and winning still gives the bonus
    Given the app is open on the home screen
    When the new player taps play
    And the player follows the guide up to the free step
    And the player misses until the stickman is gone
    Then the guide offers to try again
    When the player tries the guide again
    Then the guide is back at the start of the free step
    When the player finds the last letters of the guide
    Then the guide is won with the welcome bonus and the values of the next games

  # T-042: guided first game and welcome bonus (R6-10).
  @guide
  Scenario: 2.16 Skipping the guide opens a normal game with no bonus and the guide does not come back
    Given the app is open on the home screen
    When the new player taps play
    And the player skips the guide
    Then a normal game opens with no welcome bonus
    When the player leaves the game for the home screen
    Then the home screen still shows no points
    And playing again opens a normal game instead of the guide

  # T-042: guided first game and welcome bonus (R6-10).
  @guide @offline
  Scenario: 2.17 Winning the guide without a connection keeps the bonus until the connection is back
    Given the app is open on the home screen
    When the new player taps play
    And the player follows the guide up to the free step
    And the device loses its whole network
    And the player finds the last letters of the guide
    Then the guide is won with the bonus waiting for the connection
    When the player continues from the guide without a connection
    And the connection comes back and the bonus notice is shown
    Then the home screen shows the points of the welcome bonus

  # T-042: guided first game and welcome bonus (R6-10).
  Scenario: 2.18 A signed-in player replays the guide from the settings and gets the bonus only once
    Given the QA account has a nickname, 0 points and no welcome bonus
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 0 points
    And the player opens the settings screen
    When the player replays the guide from the settings screen
    And the player follows the guide up to the free step
    And the player finds the last letters of the guide
    Then the guide is won with the welcome bonus and the values of the next games
    And the guide shows the real ranking with the account's row and the bonus
    When the player goes on to the example history
    And the player goes home from the guide
    Then the home screen shows the points of the welcome bonus
    When the player opens the settings screen
    And the player replays the guide from the settings screen
    And the player follows the guide up to the free step
    And the player finds the last letters of the guide
    Then the guide is won with no bonus card
