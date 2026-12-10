@TS_19
Feature: Contact Us Mandatory Field Validations

  @TC_181 @positive
  Scenario: Verify placeholders and mandatory validation on empty form submit
    Given user is on the Edureka Contact Us page
    Then all mandatory fields should show proper placeholder text
    When user clicks Send Message without entering any details
    Then mandatory validation messages should appear for all required fields
    But the enquiry form should not be submitted

  @TC_182 @TC_183 @TC_184 @TC_185 @TC_186 @TC_187 @positive @excel
  Scenario: Verify validation errors disappear after entering valid Excel data
    Given user is on the Edureka Contact Us page
    When user clicks Send Message without entering any details
    Then mandatory validation messages should appear for all required fields
    When user fills and submits the form using Excel data for "TS19_Valid"
    Then no field validation errors should be shown
    And the enquiry confirmation message should be displayed

  @TC_188 @TC_189 @TC_190 @negative @excel
  Scenario Outline: Verify validation error when <testCaseId> is left empty using Excel data
    Given user is on the Edureka Contact Us page
    When user fills and submits invalid Excel data for "<testCaseId>"
    Then expected validation error from Excel for "<testCaseId>" should appear
    But the enquiry form should not be submitted

    Examples:
      | testCaseId    |
      | TC_188_Name   |
      | TC_189_Email  |
      | TC_184_Mobile |
      | TC_190_Query  |
