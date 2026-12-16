Feature: Search Result Filters on FirstCry

  Background:
    Given the user loads Excel test data from "data/testData.xlsx"
    And the user is on the FirstCry homepage

  @positive @TS_05 @TC_SRCH_041
  Scenario: Apply a static brand filter to search results
    When the user searches "diapers" and selects the "Pampers" brand filter
    Then the displayed products should include the selected brand "Pampers"

  @positive @TS_05 @TC_SRCH_043_JSON
  Scenario: Apply a data-driven category filter from JSON filter data
    When the user applies the category filter defined in JSON filter data
    Then the displayed product count should be consistent with the category filter count

  @positive @TS_05 @TC_SRCH_046
  Scenario: Clear all applied filters to restore unfiltered search results
    When the user applies brand and price filters for "TC_SRCH_046" and clears all filters
    Then all active filters should be removed from the search results

  @positive @TS_05 @TC_SRCH_044_050
  Scenario Outline: Apply brand and price filter combinations from Excel "<testCaseId>"
    When the user searches and applies both brand and price filters for "<testCaseId>"
    Then the displayed results should satisfy both filters for "<testCaseId>"

    Examples:
      | testCaseId  |
      | TC_SRCH_044 |
      | TC_SRCH_050 |

  @negative @TS_05 @TC_SRCH_047
  Scenario: Unavailable brand filter search reports no matching brands
    When the user searches in the brand filter for Excel negative case "TC_SRCH_047"
    Then the brand filter no-match message from Excel UI spec "TC_SRCH_047" should appear
    But the unavailable brand filter cannot be applied
