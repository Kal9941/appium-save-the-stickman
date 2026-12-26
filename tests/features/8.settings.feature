Feature: Settings
  The settings screen behind the gear on Home (app R2, `T-005`): dark mode saved on the device and the
  account section (guest → Google sign-in; signed in → account and sign-out, covered in `4.account.feature`).

  Scenario: 8.1 A guest sees the settings screen with dark mode off and the Google sign-in
    Given the app is open on the home screen
    When the player opens the settings screen
    Then the settings screen shows dark mode off and the guest account section
    When the player goes back from the settings screen
    Then the home screen is shown again

  Scenario: 8.2 Turning dark mode on applies at once and survives an app restart
    Given the app is open on the home screen
    And the player opens the settings screen
    When the player toggles dark mode
    Then dark mode is on
    When the app is killed and reopened and the player opens the settings screen
    Then dark mode is on
    When the player toggles dark mode
    Then dark mode is off

  Scenario: 8.3 Dismissing the Google sheet from the settings screen keeps the guest and logs the cancel
    Given the app is open on the home screen
    And the player opens the settings screen
    When the player opens the Google sign-in from the settings screen and dismisses it
    Then the settings screen still shows the guest account section with no notice
    And the app logged the Google sheet cancel

  Scenario: 8.4 The settings screen shows the installed app version in four parts
    Given the app is open on the home screen
    And the player opens the settings screen
    Then the settings screen shows the installed app version in four parts

  # T-016: daily-word reminder setting (signed-in accounts only).
  Scenario: 8.5 A signed-in player turns the word of the day reminder off and on and the choice survives a restart
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the settings screen
    Then the settings screen shows the reminder section with the reminder on
    When the player toggles the word of the day reminder
    Then the reminder is off
    When the app is killed and reopened and the player opens the settings screen
    Then the reminder is off
    When the player toggles the word of the day reminder
    Then the settings screen shows the reminder section with the reminder on

  Scenario: 8.6 A guest sees no reminder section on the settings screen
    Given the app is open on the home screen
    When the player opens the settings screen
    Then the settings screen has no reminder section

  # T-031: account/data deletion. Real and permanent: confirmed only on the scenario's own disposable guest.
  Scenario: 8.7 A guest keeps the data on the first try and then deletes it for good
    Given the app is open on the home screen
    And the player starts a game
    And the player guesses the letters "E"
    And the player leaves the game for the home screen
    And the player opens the settings screen
    When the player taps the delete button
    Then the delete dialog asks to confirm erasing the guest's data
    When the player chooses to keep the data
    Then the delete dialog is closed and the settings screen still offers to delete the guest's data
    When the player goes back from the settings screen
    And the player plays again from the home screen
    Then the same game is resumed with its category, word and errors left
    When the player leaves the game for the home screen
    And the player opens the settings screen
    And the player taps the delete button
    And the guest confirms the deletion
    Then the data deleted notice is shown
    And the home screen shows a guest with 0 points
    When the app is killed and started normally
    Then the home screen shows a guest with 0 points
    When the player starts a game
    Then the word is fully hidden
    And the game shows every error left
    And every key of the keyboard is enabled

  @offline
  Scenario: 8.8 Confirming the deletion without a connection deletes nothing
    Given the app is open on the home screen
    And the player starts a game
    And the player guesses the letters "E"
    And the player leaves the game for the home screen
    And the player opens the settings screen
    And the player taps the delete button
    When the device loses its connection
    And the guest confirms the deletion
    Then the offline notice is shown
    And the delete dialog is closed and the settings screen still offers to delete the guest's data
    When the device gets its connection back
    And the player goes back from the settings screen
    And the player plays again from the home screen
    Then the same game is resumed with its category, word and errors left

  # The QA account is shared: this scenario only ever taps "Manter".
  Scenario: 8.9 A signed-in player sees what deleting the account erases and keeps it
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the settings screen
    When the player taps the delete button
    Then the delete dialog asks to confirm deleting the account
    When the player chooses to keep the data
    Then the delete dialog is closed and the settings screen still offers to delete the account
    When the player goes back from the settings screen
    Then the home screen shows the QA account's level and 99 points

  # Deletes only the disposable account of the db's `S-007`; the last step proves it and creates it again.
  Scenario: 8.10 A signed-in player deletes the account for good and starts over as a guest
    Given a fresh disposable account exists
    And the app is launched with the disposable account
    And the player opens the settings screen
    Then the settings screen shows the disposable account
    When the player taps the delete button
    Then the delete dialog asks to confirm deleting the account
    When the player confirms deleting the disposable account
    Then the account deleted notice is shown
    And the home screen shows a guest with 0 points
    And the disposable account no longer exists on the server

  # T-037: privacy policy link in the fixed footer, guest and signed in.
  Scenario: 8.11 A guest opens the privacy policy in the browser and comes back to the settings screen
    Given the app is open on the home screen
    When the player opens the settings screen
    Then the privacy policy link is visible right above the version without scrolling
    When the player taps the privacy policy link
    Then the browser shows the privacy policy page
    And the app logged that the privacy policy was opened
    When the player goes back from the browser
    Then the settings screen is shown again with the privacy policy link

  Scenario: 8.12 A signed-in player also sees the privacy policy link
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player opens the settings screen
    Then the settings screen shows a signed-in account
    And the privacy policy link is visible right above the version without scrolling

  Scenario: 8.13 The privacy policy link stays visible in dark mode
    Given the app is open on the home screen
    And the player opens the settings screen
    When the player toggles dark mode
    Then dark mode is on
    And the privacy policy link is visible right above the version without scrolling

  # T-038: the status bar icons follow the app's dark mode, not the phone's theme.
  @night_mode
  Scenario: 8.14 The status bar icons follow the app's dark mode on a phone in dark mode
    Given the phone is in dark mode and the app is reopened
    And the player opens the settings screen
    Then the status bar icons are dark, for the light app
    When the player toggles dark mode
    Then dark mode is on
    And the status bar icons are light, for the dark app
    When the player toggles dark mode
    Then dark mode is off
    And the status bar icons are dark, for the light app

  # T-037: every browser of the phone is off during the scenario and back on right after it.
  @no_browser
  Scenario: 8.15 The privacy policy link warns when the phone has no browser
    Given the app is open on the home screen
    And the phone has no browser
    When the player opens the settings screen
    And the player taps the privacy policy link with no browser
    Then the no browser notice is shown
    And the app logged that there was no browser and the settings screen is still shown

  @language
  Scenario Outline: 8.16 Choosing <language> changes the texts of every screen and survives a restart
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the settings screen
    When the player chooses "<language>" in the language sheet
    Then the settings screen is in "<language>"
    When the player goes back from the settings screen
    Then the home screen is in "<language>"
    When the app is killed and reopened
    Then the home screen is in "<language>"
    And the word of the day game screen is in "<language>"
    When the player opens the ranking
    Then the ranking screen is in "<language>"
    When the player goes back from the ranking and opens the settings screen
    And the player chooses "Português" in the language sheet
    Then the settings screen is in "Português"

    Examples:
      | language |
      | English  |
      | Español  |

  @language
  Scenario: 8.17 Changing the app language with a game open keeps the same game
    Given the app is open on the home screen
    And the player starts a game
    And the player guesses the letters "E"
    When the app language is changed to English in the phone settings with the game open
    Then the game screen is in English with the same category, letters and errors left
    And every guessed key is disabled
