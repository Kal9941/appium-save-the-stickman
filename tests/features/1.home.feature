Feature: Home
  Guest home screen: title, progress card built from the player's profile and the level table, and the
  entry points to the game and to the points screen.

  Scenario: 1.1 A new guest sees the home screen at the first level with no points
    Given the app is open on the home screen
    Then the home screen shows the game title and subtitle
    And the home screen says the player is a guest
    And the progress card shows the first level with 0 points and the points missing for the next level
    And the play and points buttons are enabled

  # T-030: forced update. `qa_min_version` (dev launch extra) stands in for the server's minimum until the process ends.
  Scenario: 1.2 A version below the minimum is blocked by the update screen until a normal start
    Given the app is open on the home screen
    When the app is started with a minimum version far above the installed one
    Then the update screen is shown in place of the home screen
    When the player opens the store from the update screen and comes back
    Then the update screen is shown in place of the home screen
    When the app is killed and started normally
    Then the home screen is shown and the update screen is not

  Scenario: 1.3 A running app is blocked one version below the minimum and allowed at exactly the minimum
    Given the app is open on the home screen
    When the running app gets a minimum version one above the installed one
    Then the update screen is shown in place of the home screen
    When the running app gets a minimum version equal to the installed one
    Then the home screen is shown and the update screen is not
