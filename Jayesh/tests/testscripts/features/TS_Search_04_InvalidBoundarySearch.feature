Feature: Invalid, Empty and Boundary Search Handling on FirstCry

  Background:
    Given the user loads Excel test data from "data/testData.xlsx"
    And the user is on the FirstCry homepage

  @negative @TS_04 @TC_SRCH_031
  Scenario: Submitting an empty search query keeps the user on the homepage
    When the user submits an empty search query
    Then the user should remain on the FirstCry homepage
    But the browser should not navigate to malformed search results

  @negative @TS_04 @TC_SRCH_031_JSON
  Scenario: Application handles data-driven negative queries from JSON safely
    When the user submits data-driven negative queries from JSON test data
    Then every JSON negative query should be handled without application crash
    But no script dialog or invalid search submission failure should occur

  @negative @TS_04 @TC_SRCH_033_038_039
  Scenario Outline: Application handles invalid or boundary search safely for "<testCaseId>"
    When the user submits negative search input from Excel test case "<testCaseId>"
    Then the application should handle "<testCaseId>" safely and remain responsive
    But no unsafe script execution or unhandled application failure should occur for "<testCaseId>"

    Examples:
      | testCaseId  |
      | TC_SRCH_033 |
      | TC_SRCH_038 |
      | TC_SRCH_039 |

  @positive @TS_04 @TC_SRCH_037
  Scenario: Query with leading and trailing spaces recovers to valid results
    When the user submits negative search input from Excel test case "TC_SRCH_037"
    Then the trimmed query should return valid diaper search results
