Feature: Search Bar UI and Availability on FirstCry

  Background:
    Given the user loads Excel test data from "data/testData.xlsx"
    And the user is on the FirstCry homepage

  @positive @TS_01 @TC_SRCH_001
  Scenario: Search input is visible and enabled on homepage
    Then the search input should be visible and enabled

  @positive @TS_01 @TC_SRCH_002
  Scenario: Search default prompt and icon match the JSON UI specification
    Then the search input default prompt should match the JSON specification
    And the search icon should be visible and aligned beside the search input

  @positive @TS_01 @TC_SRCH_007
  Scenario: Search input is keyboard accessible and attributes match specification
    When the user navigates to the search input using the Tab key
    Then the search input should receive keyboard focus
    And the search input attributes should match the specification for "TC_SRCH_010"

  @positive @TS_01 @TC_SRCH_004_005
  Scenario Outline: Search input accepts valid character types from Excel "<testCaseId>"
    When the user enters search input for Excel test case "<testCaseId>"
    Then the search input should display the entered value for "<testCaseId>"
    And the search control should remain visible and usable

    Examples:
      | testCaseId  |
      | TC_SRCH_004 |
      | TC_SRCH_005 |

  @negative @TS_01 @TC_SRCH_006
  Scenario: Search input handles special characters safely without executing scripts
    When the user enters negative input for Excel test case "TC_SRCH_006"
    Then the search input should accept the characters for "TC_SRCH_006"
    But no script dialog should execute and the search control should remain intact
