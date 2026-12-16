Feature: Search Suggestions and Navigation on FirstCry

  Background:
    Given the user loads Excel test data from "data/testData.xlsx"
    And the user is on the FirstCry homepage

  @positive @TS_03 @TC_SRCH_021
  Scenario: Autosuggestions appear while typing a partial keyword
    When the user types the partial keyword from JSON suggestion data
    Then autosuggestions should be displayed in the dropdown

  @positive @TS_03 @TC_SRCH_022_JSON
  Scenario: Displayed suggestions relate to the JSON typed keyword
    When the user types the relevant keyword from JSON suggestion data
    Then the displayed suggestions should relate to that keyword

  @positive @TS_03 @TC_SRCH_023_024
  Scenario Outline: Selecting a suggestion navigates to results for "<testCaseId>"
    When the user selects an autosuggestion for Excel test case "<testCaseId>"
    Then the browser should navigate to the corresponding results page

    Examples:
      | testCaseId  |
      | TC_SRCH_023 |
      | TC_SRCH_024 |

  @positive @TS_03 @TC_SRCH_028
  Scenario: Suggestions close when focus moves outside the search input
    When the user types the base keyword and clicks outside the search area
    Then the autosuggestion dropdown should close

  @negative @TS_03 @TC_SRCH_029
  Scenario: Unmatched suggestion query handles empty suggestions gracefully
    When the user types the no-match keyword from Excel negative case "TC_SRCH_029"
    Then the interface should remain responsive and stable
    But no matching autosuggestion items should be displayed
