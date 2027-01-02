// Profile page: personal info, location, email change, password change and account deletion (BASE, S2-S17).
// Same three tests as the Selenium, Playwright and Puppeteer suites (TestProfileView).
import ProfilePage from "../../support/pages/ProfilePage";
import { Waiter } from "../../support/utils/Waiter";
import { installGoogleAutocompleteMock } from "../../support/commands/mocks";
import { newUser } from "../../support/data/users";
import { useTestUser } from "../../support/commands/users";

describe("TestProfileView", () => {
  // An account that already exists, used as the "email already in use" case (S6).
  const other = useTestUser("profother");

  // The account of the test, created before and deleted after every test because each one changes it.
  const user = {};
  // A second account for the password section of the second test.
  let passUser;

  beforeEach(() => {
    Object.assign(user, newUser("prof", { first_name: "UITester", last_name: "Test" }));
    cy.createUser(user);
  });

  afterEach(() => {
    cy.deleteUser(user);
    if (passUser) {
      cy.deleteUser(passUser);
      passUser = undefined;
    }
  });

  /** Logs in and opens /profile; the autocomplete mock is only needed by the location card. */
  function loginAndGoToProfile(account, options) {
    cy.loginAs(account);
    cy.visit("/profile", options);
    const page = new ProfilePage();
    page.getCardText("personal").should("contain", "UITester");
    return page;
  }

  it("BASE, S2, S3, S4 - profile loads and personal info and location can be managed", () => {
    const page = loginAndGoToProfile(user, { onBeforeLoad: installGoogleAutocompleteMock });

    // BASE: data is present
    page.getCardText("personal").should("contain", user.first_name).and("contain", user.last_name);
    page.getCardText("location").should("contain", user.location);

    // Cancelling the edit restores the original values
    page.editPersonalInfo().fillFirstName("JuanModificado").fillLastName("PérezModificado").cancelPersonalInfo();
    page.getCardText("personal").should("contain", user.first_name).and("not.contain", "JuanModificado");

    // S2 and S3: save updated first and last name
    page.editPersonalInfo().fillFirstName("Juan").fillLastName("Pérez").savePersonalInfo();
    Waiter.waitForToast("success");
    page.hasSuccessToast().should("be.true");
    page.dismissSuccessToast();
    page.getCardText("personal").should("contain", "Juan").and("contain", "Pérez");

    // BASE: manually typed location (not picked from autocomplete) -> inline error
    page.editLocation().fillLocation("aifgauif").saveLocation();
    page.getCardText("location").should("contain", "Debes seleccionar una ubicación válida");

    // S4: location picked from autocomplete
    page.fillLocation("Barcelona, España");
    cy.triggerAutocompletePlaceChanged();
    page.saveLocation();
    Waiter.waitForToast("success");
    page.hasSuccessToast().should("be.true");
    Waiter.waitUntil(
      (doc) => Cypress.$(doc).find("[data-testid='profile-card-location']").text().includes("Barcelona, España"),
      "New location not shown",
      10000,
    );
  });

  it("S5 to S16 - email and password change validation and happy paths", () => {
    // Email section
    let page = loginAndGoToProfile(user);
    page.openEmailChange();

    // S7 and S9: required attributes
    page.newEmailInput().should("have.attr", "required");
    page.emailPasswordInput().should("have.attr", "required");

    const changeEmail = (email, password) => page.fillNewEmail(email).fillEmailPassword(password).submitEmailChange();
    const expectErrorToast = (message) => {
      Waiter.waitForToast("error");
      page.hasErrorToast().should((visible) => expect(visible, message).to.be.true);
      page.dismissErrorToast();
    };

    // S5: invalid email format (HTML5 validation)
    changeEmail("invalidemail", user.password);
    page.newEmailInput().then(($input) => expect($input[0].checkValidity()).to.be.false);

    // S8: wrong password
    changeEmail(`nuevo${Date.now()}@correo.com`, "WrongPassword!");
    expectErrorToast("S8: wrong password");

    // S6: email already in use
    changeEmail(other.email, user.password);
    expectErrorToast("S6: email in use");

    // Happy path: successful email change asks for confirmation and keeps the current email
    changeEmail(newUser("newmail").email, user.password);
    Waiter.waitForToast("success");
    page.getSuccessToastText().should("contain", "confirmación");
    page.getCardText("email").should("contain", user.email);

    // Password section (second account)
    passUser = newUser("profpass", { first_name: "UITester", last_name: "Test" });
    cy.createUser(passUser);
    page = loginAndGoToProfile(passUser);
    page.openPasswordChange();

    // S11 and S12: required attributes
    page.currentPasswordInput().should("have.attr", "required");
    page.newPasswordInput().should("have.attr", "required");

    const changePassword = (current, next) => page.fillPasswordChange(current, next, next).submitPasswordChange();

    // S13: password too short (7 chars)
    changePassword(passUser.password, "Short1!");
    Waiter.waitForToast("error");
    page.getErrorToastText().should("contain", "8 caracteres");
    page.dismissErrorToast();

    // S15: no numbers in the new password
    changePassword(passUser.password, "OnlyLettersPassword");
    expectErrorToast("S15: no numbers");

    // S16: no letters in the new password
    changePassword(passUser.password, "1234567890");
    expectErrorToast("S16: no letters");

    // S10: wrong old password
    changePassword("WrongPassword!", "NewPassword123!");
    expectErrorToast("S10: wrong old password");

    // S14: successful password change (17-char new password)
    const newPassword = "NewPassword12345!";
    changePassword(passUser.password, newPassword);
    Waiter.waitForToast("success");
    page.hasSuccessToast().should("be.true");
    // Deferred: the cleanup needs the new password only after the change.
    cy.then(() => {
      passUser.password = newPassword;
    });
  });

  it("S17 - account deletion after the confirmation check", () => {
    const page = loginAndGoToProfile(user);
    page.openDeleteAccount();

    page.isDeleteButtonEnabled().should("be.false");
    page.fillDeleteConfirm("NO_CONFIRMAR").isDeleteButtonEnabled().should("be.false");
    page.fillDeleteConfirm("CONFIRMAR").isDeleteButtonEnabled().should("be.true");

    page.submitDeleteAccount();
    Waiter.waitForToast("success");
    page.hasSuccessToast().should("be.true");
    cy.url({ timeout: 5000 }).should("include", "/login");
  });
});
