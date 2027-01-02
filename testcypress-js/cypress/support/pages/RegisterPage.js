import BasePage from "./BasePage";
import { TID, TestId } from "../testids";
import { Waiter } from "../utils/Waiter";

const R = TID.register;
const STEP1 = TestId.of(R.step1);
const STEP_LABEL = TestId.of(R.stepLabel);
const EMAIL = TestId.of(R.email);
const USERNAME = TestId.of(R.username);
const PASSWORD = TestId.of(R.password);
const FIRST_NAME = TestId.of(R.firstName);
const LAST_NAME = TestId.of(R.lastName);
const CONTINUE_BTN = TestId.of(R.continue);
const GPS_BTN = TestId.of(R.gps);
const LOCATION = TestId.of(R.location);
const SUBMIT_BTN = TestId.of(R.submit);
const BACK_BTN = TestId.of(R.back);
const ERROR_MSG = TestId.of(R.messageError);
const STEP_ERROR = TestId.of(R.stepError);
const EMAIL_ERROR = TestId.of(R.emailError);
const USER_ERROR = TestId.of(R.usernameError);
const VERIFY_MSG = TestId.of(R.verifyTitle);
const LOC_NAME = TestId.of(R.locationName);

// Both steps: 1 = credentials and name, 2 = preferred location + submit.
class RegisterPage extends BasePage {
  constructor() {
    super();
    Waiter.waitForRegisterPage();
  }

  enterEmail(email) {
    this.fill(EMAIL, email);
    return this;
  }

  enterUsername(username) {
    this.fill(USERNAME, username);
    return this;
  }

  enterPassword(password) {
    this.fill(PASSWORD, password);
    return this;
  }

  enterFirstName(firstName) {
    this.fill(FIRST_NAME, firstName);
    return this;
  }

  enterLastName(lastName) {
    this.fill(LAST_NAME, lastName);
    return this;
  }

  clickContinue() {
    this.click(CONTINUE_BTN);
    return this;
  }

  clickUseGps() {
    this.click(GPS_BTN);
    return this;
  }

  /** Types a location without picking it from the autocomplete dropdown. */
  enterLocation(location) {
    this.fill(LOCATION, location);
    return this;
  }

  clickSubmit() {
    this.click(SUBMIT_BTN);
    return this;
  }

  clickBack() {
    this.click(BACK_BTN);
    return this;
  }

  waitForStep2() {
    Waiter.waitUntil(
      (doc) => Cypress.$(doc).find(STEP_LABEL).text().includes("Paso 2 de 2"),
      "Register page did not advance to step 2",
    );
    return this;
  }

  /** Step 1 validation banner, or the API / step 2 error message. */
  getErrorMessage() {
    return this.textOf(`${STEP_ERROR}, ${ERROR_MSG}`);
  }

  getEmailError() {
    return this.textOf(EMAIL_ERROR);
  }

  getUsernameError() {
    return this.textOf(USER_ERROR);
  }

  isOnStep1() {
    return cy.hasText(STEP_LABEL, "Paso 1 de 2");
  }

  isOnStep2() {
    return cy.hasText(STEP_LABEL, "Paso 2 de 2");
  }

  isVerifyEmailVisible() {
    return this.isVisible(VERIFY_MSG);
  }

  getDetectedLocationText() {
    return this.textOf(LOC_NAME);
  }

  isLoaded() {
    return this.isVisible(STEP1);
  }
}

export default RegisterPage;
