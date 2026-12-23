Feature: Account
  The dev QA login (app D-36, `T-003`): launch extras sign the allow-listed QA account in, or start a fresh
  guest. The QA account's state is arranged with `qa_reset_player` (db S-001) before each scenario uses it.

  Scenario: 4.1 Launching with the QA login shows the QA account's level and points
    Given the QA account has 99 points
    When the app is launched with the QA login
    Then the home screen shows the QA account's level and 99 points

  Scenario: 4.2 The QA account's first game is the first fixed test word
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player starts a game
    Then the game shows the test category and a five-letter hidden word
    When the player guesses the letters "B,L"
    Then each guess revealed letters without costing an error

  Scenario: 4.3 Relaunching with the QA guest extra starts a fresh guest
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the app is relaunched with the QA guest extra
    Then the home screen shows a guest with 0 points

  Scenario: 4.4 A wrong QA password shows the error notice and continues as a guest
    When the app is launched with the QA login and a wrong password
    Then the QA login error notice is shown
    And the home screen shows a guest with 0 points

  Scenario: 4.5 A signed-in account sees its account only in the settings screen
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    Then the home screen shows no account footer and no Google button
    When the player opens the points and levels screen
    Then the points screen shows no account card and no sign-out button
    When the player goes back from the points screen
    And the player opens the settings screen
    Then the settings screen shows the signed-in account and the sign-out button

  Scenario: 4.6 Staying in the sign-out dialog keeps the account
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the settings screen
    When the player taps the sign-out button
    Then the sign-out dialog asks to confirm
    When the player chooses to stay
    Then the sign-out dialog is closed and the account is still signed in

  Scenario: 4.7 Signing out returns to a fresh guest
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the settings screen
    When the player taps the sign-out button
    And the player confirms the sign-out
    Then the signed-out notice is shown
    And the home screen shows a guest with 0 points
    And the home screen offers the sign-in

  @offline
  Scenario: 4.8 Signing out without a connection keeps the account
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the settings screen
    And the device loses its connection
    When the player taps the sign-out button
    And the player confirms the sign-out
    Then the offline notice is shown
    And the sign-out dialog is closed and the account is still signed in

  Scenario: 4.9 Dismissing the Google sheet from the home screen keeps the guest and logs the cancel
    Given the app is open on the home screen
    When the player opens the Google sign-in from the home screen and dismisses it
    Then the guest home screen is unchanged with no notice
    And the app logged the Google sheet cancel

  Scenario: 4.10 Choosing a nickname rejects an invalid and a taken name and saves a free one
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the settings screen
    When the player opens the nickname dialog from the settings screen
    And the player submits the nickname "ab"
    Then the nickname dialog shows the invalid nickname error
    When the player submits a nickname taken by another account
    Then the nickname dialog shows the taken nickname error
    When the player submits a free nickname
    Then the nickname saved notice is shown
    And the settings screen shows the new nickname
    When the player goes back from the settings screen
    Then the home screen says the player plays with the new nickname

  # Signs the app in with the device's Google account (operator's decision in T-008: leave it signed in).
  Scenario: 4.11 A guest with no points signs in with the device's Google account
    Given the app is open on the home screen
    When the guest with 0 points signs in with the device's Google account from the home screen
    Then the account connected notice is shown
    And the home screen has no Google button
    When the player opens the settings screen
    Then the settings screen shows the signed-in account and the sign-out button

  # T-015: db F-010 nickname filter (digit spellings, repeated letters, dotted) and a false-hit guard.
  Scenario: 4.12 The nickname filter refuses disguised blocked words and accepts an ordinary name with dots
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the settings screen
    When the player opens the nickname dialog from the settings screen
    And the player submits the nickname "p0rr4"
    Then the nickname dialog shows the not allowed nickname error
    When the player submits the nickname "porrrra"
    Then the nickname dialog shows the not allowed nickname error
    When the player submits the nickname "p.o.r.r.a"
    Then the nickname dialog shows the not allowed nickname error
    When the player submits a free ordinary nickname with dots
    Then the nickname saved notice is shown
    And the settings screen shows the new nickname

  # T-029 (D-56): email + password login hidden in 0.7.7.3. 4.13 and 4.14 were the T-018 email entry points;
  # they now prove the entry points are gone (the email screen is unreachable). QA login (D-36) is unchanged.
  Scenario: 4.13 A guest's login dialog offers only Google and not now, with no email sign-in
    Given the app is open on the home screen
    When the guest taps the word of the day card
    Then the login dialog offers only Google and not now
    When the guest dismisses the login dialog
    Then the login dialog is closed and the guest stays on the home screen

  Scenario: 4.14 A guest's settings screen offers only the Google sign-in, with no email sign-in
    Given the app is open on the home screen
    And the player opens the settings screen
    Then the settings screen offers only the Google sign-in

  # T-020: one free nickname change, then paid. `qa_reset_player` restores the free change (db S-005).
  Scenario: 4.15 The free nickname change is announced, spent on a new name and then the change is paid
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the settings screen
    When the player opens the nickname dialog from the settings screen
    Then the nickname dialog announces the free change
    When the player submits a free nickname
    Then the nickname saved notice is shown
    And the settings screen shows the new nickname
    When the player opens the nickname change from the settings screen with no free change left
    Then the paid nickname dialog explains the change is paid
    When the player chooses to see the store
    Then the paid change coming soon notice is shown
    And the settings screen shows the new nickname

  Scenario: 4.16 With no free change left the nickname change opens the paid dialog and not now keeps the name
    Given the QA account has 99 points
    And the QA account has no free nickname change left
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the settings screen
    When the player opens the nickname change from the settings screen with no free change left
    Then the paid nickname dialog explains the change is paid
    When the player chooses not now in the paid nickname dialog
    Then the paid nickname dialog is closed and the nickname is unchanged

  Scenario: 4.17 The first nickname choice from the home screen shows no free change note and saves the name
    Given the QA account has 99 points
    And the QA account has no nickname
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player opens the first nickname choice from the home screen
    Then the nickname dialog asks for a first nickname without the free change note
    When the player submits a free nickname
    Then the nickname saved notice is shown
    And the home screen says the player plays with the new nickname

  Scenario: 4.18 The nickname dialog links to the terms of use page
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the settings screen
    When the player opens the nickname dialog from the settings screen
    Then the nickname dialog says that saving accepts the terms of use
    When the player taps the terms of use link
    Then the browser shows the terms of use page
