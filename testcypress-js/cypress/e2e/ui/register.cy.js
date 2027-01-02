// Registration flow: step 1 validation, step 2 location and backend password policy.
// Same three tests as the Selenium, Playwright and Puppeteer suites (TestRegisterView).
import RegisterPage from "../../support/pages/RegisterPage";
import { newUser } from "../../support/data/users";
import { useTestUser } from "../../support/commands/users";
import { installGoogleAutocompleteMock } from "../../support/commands/mocks";
import { Waiter } from "../../support/utils/Waiter";

describe("TestRegisterView", () => {
  const existing = useTestUser("regdup");

  // A valid candidate; each scenario overrides only the field under test.
  const fresh = (overrides) =>
    newUser("reg", { password: "Segura123", first_name: "Ana", last_name: "García", ...overrides });

  // Accounts registered through the form: deleted after the test, even if it fails.
  const registered = [];
  afterEach(() => registered.splice(0).forEach((user) => cy.deleteUser(user)));

  /** Condition: some of the elements with these test ids has text. */
  const hasText =
    (...ids) =>
    (doc) =>
      ids.some((id) => Cypress.$(doc).find(`[data-testid='${id}']`).text() !== "");

  function openRegister(options) {
    cy.visit("/register", options);
    return new RegisterPage();
  }

  function fillStep1(reg, { email, username, password, first_name: firstName, last_name: lastName }) {
    reg.enterEmail(email).enterUsername(username).enterPassword(password);
    return reg.enterFirstName(firstName).enterLastName(lastName);
  }

  function goToStep2(user, options) {
    return fillStep1(openRegister(options), user).clickContinue().waitForStep2();
  }

  function getErrorMessageWithWait(reg) {
    Waiter.waitUntil(hasText("register-step-error", "register-message-error"), "No error message", 5000);
    return reg.getErrorMessage();
  }

  // Step 1 scenario: the user stays on step 1 and an error is shown.
  function expectStep1Error(overrides, message) {
    const reg = fillStep1(openRegister(), fresh(overrides)).clickContinue();
    reg.isOnStep1().should("be.true");
    getErrorMessageWithWait(reg).should("contain", message);
  }

  function selectLocation(reg, location) {
    reg.enterLocation(location);
    cy.triggerAutocompletePlaceChanged();
    return reg;
  }

  function expectVerifyEmailShown(reg) {
    Waiter.waitForVisible("[data-testid='register-verify-title']", "Verification screen not shown", 10000);
    reg.isVerifyEmailVisible().should("be.true");
  }

  it("Registers with valid data and shows the verify-email screen (BASE)", () => {
    const user = fresh();
    registered.push(user);
    const reg = goToStep2(user, { onBeforeLoad: installGoogleAutocompleteMock });
    reg.isOnStep2().should("be.true");
    selectLocation(reg, "Madrid, España").clickSubmit();
    expectVerifyEmailShown(reg);
  });

  it("Validates all required fields in step 1 (S2-S10)", () => {
    // S4: empty email
    expectStep1Error({ email: "" }, "El email es obligatorio");

    // S2: invalid email
    expectStep1Error({ email: "correosinformato" }, "email válido");

    // S3: email already in use
    let reg = fillStep1(openRegister(), fresh({ email: existing.email })).clickContinue();
    Waiter.waitUntil(hasText("register-email-error"), "No email error", 5000);
    reg.getEmailError().should("contain", "registrado");

    // S5: empty username
    expectStep1Error({ username: "" }, "nombre de usuario es obligatorio");

    // S6: username already in use
    reg = fillStep1(openRegister(), fresh({ username: existing.username })).clickContinue();
    Waiter.waitUntil(hasText("register-username-error"), "No username error", 5000);
    reg.getUsernameError().should("contain", "uso");

    // S7: empty first name
    expectStep1Error({ first_name: "" }, "nombre es obligatorio");

    // S8: empty last name
    expectStep1Error({ last_name: "" }, "apellidos son obligatorios");

    // S9: empty password
    expectStep1Error({ password: "" }, "contraseña es obligatoria");

    // S10: short password (6 chars)
    expectStep1Error({ password: "Seg123" }, "al menos 8 caracteres");
  });

  it("Validates location (S15, S16), backend password policy (S12, S13) and registers with a long password (S11)", () => {
    const expectError = (reg, pattern) => getErrorMessageWithWait(reg).should("match", pattern);

    // S16: empty location
    let reg = goToStep2(fresh({ password: "12345678" })).clickSubmit();
    reg.isOnStep2().should("be.true");
    expectError(reg, /ubicación/i);

    // S15: manually typed location, not picked from the list
    reg = goToStep2(fresh({ password: "12345678" }))
      .enterLocation("Ubicación No Válida")
      .clickSubmit();
    reg.isOnStep2().should("be.true");
    expectError(reg, /ubicación/i);

    // S13: password without letters (backend error)
    reg = goToStep2(fresh({ password: "12345678" }), { onBeforeLoad: installGoogleAutocompleteMock });
    selectLocation(reg, "Gijón, España").clickSubmit();
    expectError(reg, /contraseña/i);

    // S12: password without numbers (backend error)
    reg = goToStep2(fresh({ password: "PasswordNoNum" }), { onBeforeLoad: installGoogleAutocompleteMock });
    selectLocation(reg, "Gijón, España").clickSubmit();
    expectError(reg, /contraseña/i);

    // S11: successful registration with a long password (16 chars)
    const user = fresh({ password: "Segura1234567890" });
    registered.push(user);
    reg = goToStep2(user, { onBeforeLoad: installGoogleAutocompleteMock });
    reg.isOnStep2().should("be.true");
    selectLocation(reg, "Madrid, España").clickSubmit();
    expectVerifyEmailShown(reg);
  });
});
