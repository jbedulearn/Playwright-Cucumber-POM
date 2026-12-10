@TS_18
Feature: Contact Us Form Fields

  @TC_171 @TC_177 @positive
  Scenario: Verify Contact Us form fields and submit button are visible
    Given user navigates from Edureka homepage to the Contact Us page
    Then all Contact Us form fields should be visible on the page
    And the Send Message button should be visible and enabled

  @TC_172 @TC_173 @TC_174 @TC_175 @TC_176 @positive @excel
  Scenario: Submit Contact Us enquiry using Excel test data
    Given user is on the Edureka Contact Us page
    When user fills and submits the form using Excel data for "TS18_Valid"
    Then no field validation errors should be shown
    And the enquiry confirmation message should be displayed

  @TC_172 @TC_173 @TC_174 @TC_176 @positive @json
  Scenario: Submit Contact Us enquiry using JSON test data
    Given user is on the Edureka Contact Us page
    When user fills and submits the form using JSON test data
    Then the enquiry confirmation message should be displayed

  @TC_179 @TC_180 @negative @excel
  Scenario Outline: Verify error message for invalid <testCaseId> input from Excel
    Given user is on the Edureka Contact Us page
    When user fills and submits invalid Excel data for "<testCaseId>"
    Then expected validation error from Excel for "<testCaseId>" should appear
    But the enquiry form should not be submitted

    Examples:
      | testCaseId |
      | TC_179     |
      | TC_180_len |
      | TC_180_alp |
