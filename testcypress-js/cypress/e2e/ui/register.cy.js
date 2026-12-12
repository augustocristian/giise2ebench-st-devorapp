// Registration flow: step 1 validation, step 2 location and backend password policy.
// Same three tests as the Selenium, Playwright and Puppeteer suites (TestRegisterView).
import RegisterPage from "../../support/pages/RegisterPage";
import { newUser } from "../../support/data/users";
import { useTestUser } from "../../support/commands/users";

describe("Register", () => {
  const existing = useTestUser("regdup");

  // A valid candidate; each scenario overrides only the field under test.
  const fresh = (overrides) => newUser("reg", overrides);

  function goToStep2(user, options) {
    return new RegisterPage().visit(options).fillStep1(user).continueToStep2().expectOnStep(2);
  }

  // Step 1 scenario: the user stays on step 1 and an error is shown.
  function expectStep1Error(overrides, message) {
    new RegisterPage().visit().fillStep1(fresh(overrides)).continueToStep2().expectOnStep(1).expectStepError(message);
  }

  it("RG-01 Registers with valid data and shows the verify-email screen (BASE)", () => {
    const user = fresh({ password: "Segura123" });
    goToStep2(user, { withAutocompleteMock: true }).selectLocation("Madrid, España").submit().expectVerifyEmailShown();
    cy.deleteUser(user);
  });

  it("RG-02 Validates all required fields in step 1 (S2-S10)", () => {
    // S4: empty email
    expectStep1Error({ email: "" }, "El email es obligatorio");

    // S2: invalid email
    expectStep1Error({ email: "correosinformato" }, "email válido");

    // S3: email already in use
    new RegisterPage()
      .visit()
      .fillStep1(fresh({ email: existing.email }))
      .continueToStep2()
      .expectEmailError("registrado");

    // S5: empty username
    expectStep1Error({ username: "" }, "nombre de usuario es obligatorio");

    // S6: username already in use
    new RegisterPage()
      .visit()
      .fillStep1(fresh({ username: existing.username }))
      .continueToStep2()
      .expectUsernameError("uso");

    // S7: empty first name
    expectStep1Error({ first_name: "" }, "nombre es obligatorio");

    // S8: empty last name
    expectStep1Error({ last_name: "" }, "apellidos son obligatorios");

    // S9: empty password
    expectStep1Error({ password: "" }, "contraseña es obligatoria");

    // S10: short password (6 chars)
    expectStep1Error({ password: "Seg123" }, "al menos 8 caracteres");
  });

  it("RG-03 Validates location (S15, S16), backend password policy (S12, S13) and registers with a long password (S11)", () => {
    // S16: empty location
    goToStep2(fresh())
      .submit()
      .expectOnStep(2)
      .expectMessageError(/ubicación/i);

    // S15: manually typed location, not picked from the list
    goToStep2(fresh())
      .typeLocation("Ubicación No Válida")
      .submit()
      .expectOnStep(2)
      .expectMessageError(/ubicación/i);

    // S13: password without letters (backend error)
    goToStep2(fresh({ password: "12345678" }), { withAutocompleteMock: true })
      .selectLocation("Gijón, España")
      .submit()
      .expectMessageError(/contraseña/i);

    // S12: password without numbers (backend error)
    goToStep2(fresh({ password: "PasswordNoNum" }), { withAutocompleteMock: true })
      .selectLocation("Gijón, España")
      .submit()
      .expectMessageError(/contraseña/i);

    // S11: successful registration with a long password (16 chars)
    const user = fresh({ password: "Segura1234567890" });
    goToStep2(user, { withAutocompleteMock: true }).selectLocation("Madrid, España").submit().expectVerifyEmailShown();
    cy.deleteUser(user);
  });
});
