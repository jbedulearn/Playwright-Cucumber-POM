Feature: Valid Product Search on FirstCry

  Background:
    Given the user loads Excel test data from "data/testData.xlsx"
    And the user is on the FirstCry homepage

  @positive @TS_02 @TC_SRCH_011
  Scenario: Search returns relevant results for static valid product keyword
    When the user searches for a valid product keyword "baby diapers"
    Then valid product search results should be displayed for "baby diapers"

  @positive @TS_02 @TC_SRCH_012_JSON
  Scenario: Search returns relevant results for data-driven JSON queries
    When the user searches valid product queries from JSON test data
    Then every JSON valid search query should navigate to a valid results page

  @positive @TS_02 @TC_SRCH_013_TO_019
  Scenario Outline: Search returns relevant results for valid Excel keyword "<testCaseId>"
    When the user searches using Excel valid test case "<testCaseId>"
    Then relevant search results should be displayed for "<testCaseId>"

    Examples:
      | testCaseId  |
      | TC_SRCH_013 |
      | TC_SRCH_014 |
      | TC_SRCH_019 |

  @negative @TS_02 @TC_SRCH_02_NEG
  Scenario: Invalid product search does not return matching brand results
    When the user searches using Excel negative test case "TC_SRCH_02_NEG"
    Then the application should display the unmatched query heading safely for "TC_SRCH_02_NEG"
    But no matching products for the invalid keyword should break the page
