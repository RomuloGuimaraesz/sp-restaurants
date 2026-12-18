# One or more scenarios per requirement, tagged with the IDs they cover.
# Steps describe what a visitor sees or does, never how it is implemented.
# For Portuguese, replace the first line below with "# language: pt" and use
# Funcionalidade / Cenário / Dado / Quando / Então / E.

Feature: <Landing page name>

  @R1 @C1
  Scenario: Visitor understands the product from the first screen
    Given I open the landing page on a 1440x900 screen
    When the page finishes loading
    Then I see a headline that says what the product does
    And I see the primary action without scrolling
    And I see proof of the product below the headline

  @R1 @C1
  Scenario: Same first screen on mobile
    Given I open the landing page on a 390x844 screen
    When the page finishes loading
    Then I see the headline, the primary action and the proof without scrolling
