Feature: Hire from Edureka Recruitment Enquiry Form

  @TC_252 @parameterized
  Scenario Outline: Verify Hire from Edureka form validation
    Given user is on the Edureka homepage
    When user navigates to the Work With Us section
    And user clicks on "Hire from Edureka"
    Then the Hire from Edureka form should be displayed
    When user fills the recruitment form with "<jobDetails>", "<salaryDetails>", "<locationDetails>", "<contactDetails>"
    And user checks client-side recruitment form validation
    Then recruitment form validation should be "<expectedResult>"

    Examples:
      | jobDetails        | salaryDetails  | locationDetails | contactDetails | expectedResult                      |
      | Valid job details | Valid salary   | Valid location  | Valid contact  | Client-side valid                   |
      | Valid job details | Valid salary   | Valid location  | Valid contact  | Client-side valid                   |
      | Empty job details | Valid salary   | Valid location  | Valid contact  | Client-side required-field error    |
      | Valid job details | Invalid salary | Valid location  | Valid contact  | No client-side salary validation   |
      | Valid job details | Valid salary   | Empty location  | Valid contact  | Client-side required-field error    |
