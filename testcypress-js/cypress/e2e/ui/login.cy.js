// Login page: happy path and validation of empty or wrong credentials.
// Same two tests as the Selenium, Playwright and Puppeteer suites (TestLogin).
import LoginPage from "../../support/pages/LoginPage";
import { useTestUser } from "../../support/commands/users";

describe("TestLogin", () => {
  const user = useTestUser("login");

  function failLogin(identifier, password, message) {
    cy.clearSessionAndLogin();
    const page = new LoginPage().enterIdentifier(identifier).enterPassword(password).submitLoginExpectingFailure();
    page.hasErrorMessage().should((visible) => expect(visible, message).to.be.true);
    return page;
  }

  it("Valid credentials redirect the user to the home page (S7)", () => {
    cy.clearSessionAndLogin();
    new LoginPage()
      .enterIdentifier(user.email)
      .enterPassword(user.password)
      .submitLogin()
      .getCurrentUrl()
      .should("include", "/home");
  });

  it("Empty fields (BASE, S3-S6) and wrong password (S8) trigger validation errors", () => {
    failLogin(user.email, "", "BASE: existing email, empty password");
    failLogin("nonexistent@devorapp.test", "", "S3: unknown email, empty password");
    failLogin(user.username, "", "S4: existing username, empty password");
    failLogin("nonexistentuser", "", "S5: unknown username, empty password");
    failLogin("", "", "S6: both fields empty");
    failLogin(user.email, "WrongPassword99!", "S8: existing email, wrong password");
    cy.url().should("include", "/login");
  });
});
