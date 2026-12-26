Feature: Offline
  Without a connection the app shows the no-connection screen instead of a broken one, and "Tentar de novo"
  brings the player back once the connection returns. `@offline`: afterScenario always restores the network.

  @offline
  Scenario: 7.1 Opening the app without a connection shows the offline screen and retry recovers it
    Given the app is open on the home screen
    When the device loses its connection and the app is reopened
    Then the offline screen is shown with its title, retry button and footer
    When the connection returns and the player taps retry
    Then the home screen is shown again

  @offline
  Scenario: 7.2 Starting a game without a connection shows the offline screen and retry opens the game
    Given the app is open on the home screen
    When the device loses its connection and the player starts a game
    Then the offline screen is shown with its title, retry button and footer
    When the connection returns and the player taps retry
    Then the game screen is shown

  @offline
  Scenario: 7.3 Practicing without a connection shows the practice game and free hints without the dialog
    Given the app is open on the home screen
    When the device loses its whole network and the app is reopened
    Then the offline screen is shown with its title, retry button and footer
    When the player starts practicing
    Then the practice game shows its badge and title without a level
    When the player uses every free hint
    Then the free hints showed the pack word's hints in order and none is left

  @offline
  Scenario: 7.4 Winning a practice word offline shows the practice result and leaving returns to the offline screen
    Given the app is open on the home screen
    When the device loses its whole network and the app is reopened
    And the player starts practicing
    And the player identifies the practice word by its free hints
    And the player wins the practice word
    Then the practice result shows a win with no errors and the hints used, without points
    And the practice result offers the next word and leaving the practice
    When the player double taps leaving the practice
    Then the offline screen is shown and the practice is gone

  @offline
  Scenario: 7.5 Losing a practice word offline shows the practice result and the system back returns to the offline screen
    Given the app is open on the home screen
    When the device loses its whole network and the app is reopened
    And the player starts practicing
    And the player identifies the practice word by its free hints
    And the player loses the practice word
    Then the practice result shows a loss with every error and the hints used, without points
    And the practice result offers the next word and leaving the practice
    When the player goes back with the system button
    Then the offline screen is shown and the practice is gone

  @offline
  Scenario: 7.6 The connection returning mid practice keeps the word and the result offers playing for points
    Given the app is open on the home screen
    When the device loses its whole network and the app is reopened
    And the player starts practicing
    And the player identifies the practice word by its free hints
    And the player misses one letter of the practice word
    And the device gets its network back
    Then the practice game is unchanged
    When the player wins the practice word
    Then the practice result shows a win with one error, the hints used and that the internet is back
    When the player plays online from the practice result
    Then a normal game with the level is shown
    When the player goes back from the game
    Then the home screen is shown with its progress

  @offline
  Scenario: 7.7 A fast double tap on the free hint gives one hint and a tap a second later gives the next
    Given the app is open on the home screen
    When the device loses its whole network and the app is reopened
    And the player starts practicing
    And the player double taps the free hint fast
    Then only one free hint is shown
    When the player taps the free hint again after a second
    Then the second free hint is shown

  # T-043: each language has its own practice words (T-041 had none in English and Spanish).
  @offline @language
  Scenario Outline: 7.8 Practicing without a connection in <language> plays and wins a word of that language
    Given the app is open on the home screen
    And the player opens the settings screen
    And the player chooses "<language>" in the language sheet
    And the player goes back from the settings screen
    When the device loses its whole network and the app is reopened
    Then the offline screen is in "<language>" and offers the practice
    When the player starts practicing
    Then the practice game is in "<language>"
    When the player identifies the practice word by its free hints
    And the player wins the practice word
    Then the practice result in "<language>" shows the word won without points

    Examples:
      | language |
      | English  |
      | Español  |
