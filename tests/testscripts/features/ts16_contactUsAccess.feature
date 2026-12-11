@TS_16
Feature: Contact Us Option Visibility and Access

  @TC_151 @TC_152 @TC_153 @TC_154 @TC_155 @TC_156 @TC_157 @positive @excel
  Scenario: Verify Contact Us link access, page load, heading, and layout
    Given user opens the Edureka homepage
    Then the Contact Us link should be visible and clickable
    When user clicks Contact Us from the footer
    Then Contact Us page should load with expected heading and title from Excel "TS16_Page"
    And Contact Us page sections should be aligned cleanly

  @TC_158 @TC_159 @negative
  Scenario: Verify Contact Us link does not lead to a broken URL or blank screen
    Given user opens the Edureka homepage
    When user navigates from Edureka homepage to the Contact Us page
    Then Contact Us page content should be visible
    But it should not redirect to a 404 page or display a blank screen

  @TC_160 @negative
  Scenario: Verify Contact Us navigation fails gracefully when network is offline
    When user tries to open the Contact Us page while offline
    Then a network failure should be reported
    But the Contact Us enquiry form should not be displayed
