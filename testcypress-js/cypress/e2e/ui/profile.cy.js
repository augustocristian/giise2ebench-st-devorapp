// Profile page: personal info, location, email change, password change and account deletion (BASE, S2-S17).
// Same three tests as the Selenium, Playwright and Puppeteer suites (TestProfileView).
import ProfilePage from "../../support/pages/ProfilePage";
import { TID } from "../../support/testids";
import { newUser } from "../../support/data/users";
import { useTestUser } from "../../support/commands/users";

const P = TID.profile;

describe("Profile", () => {
  // An account that already exists, used as the "email already in use" case (S6).
  const other = useTestUser("profother");

  // The account of the test, created before and deleted after every test because each one changes it.
  const user = {};
  // A second account for the password section of the second test.
  let passUser;
  let profile;

  beforeEach(() => {
    Object.assign(user, newUser("prof"));
    cy.createUser(user);
  });

  afterEach(() => {
    cy.deleteUser(user);
    if (passUser) {
      cy.deleteUser(passUser);
      passUser = undefined;
    }
  });

  it("PF-01 BASE, S2, S3, S4 - profile loads and personal info and location can be managed", () => {
    cy.loginAs(user);
    profile = new ProfilePage().visit({ withAutocompleteMock: true });

    // BASE: data is present
    profile
      .expectCardText(P.cardPersonal, user.first_name)
      .expectCardText(P.cardPersonal, user.last_name)
      .expectCardText(P.cardLocation, user.location);

    // Cancelling the edit restores the original values
    profile.editPersonalInfo().fillPersonalInfo("JuanModificado", "PérezModificado").cancelPersonalInfo();
    profile.expectCardText(P.cardPersonal, user.first_name).expectCardNotText(P.cardPersonal, "JuanModificado");

    // S2 and S3: save updated first and last name
    profile.editPersonalInfo().fillPersonalInfo("Juan", "Pérez").savePersonalInfo();
    profile.expectToast("success").dismissToast("success");
    profile.expectCardText(P.cardPersonal, "Juan").expectCardText(P.cardPersonal, "Pérez");

    // BASE: manually typed location (not picked from autocomplete) -> inline error
    profile.editLocation().typeLocation("aifgauif").saveLocation();
    profile.expectCardText(P.cardLocation, "Debes seleccionar una ubicación válida");

    // S4: location picked from autocomplete
    profile.typeLocation("Barcelona, España");
    cy.triggerAutocompletePlaceChanged();
    profile.saveLocation();
    profile.expectToast("success");
    profile.expectCardText(P.cardLocation, "Barcelona, España");
  });

  it("PF-02 S5 to S16 - email and password change validation and happy paths", () => {
    // Email section
    cy.loginAs(user);
    profile = new ProfilePage().visit().openEmailChange();

    // S7 and S9: required attributes
    cy.tid(P.emailInput).should("have.attr", "required");
    cy.tid(P.emailPassword).should("have.attr", "required");

    // S5: invalid email format (HTML5 validation)
    profile.changeEmail("invalidemail", user.password);
    cy.tid(P.emailInput).then(($input) => expect($input[0].checkValidity()).to.be.false);

    // S8: wrong password
    profile.changeEmail(newUser("newmail").email, "WrongPassword!").expectToast("error").dismissToast("error");

    // S6: email already in use
    profile.changeEmail(other.email, user.password).expectToast("error").dismissToast("error");

    // Happy path: successful email change asks for confirmation and keeps the current email
    profile.changeEmail(newUser("newmail").email, user.password).expectToast("success", "confirmación");
    profile.expectCardText(P.cardEmail, user.email);

    // Password section (second account)
    passUser = newUser("profpass");
    cy.createUser(passUser);
    cy.clearAppSession();
    cy.loginAs(passUser);
    profile = new ProfilePage().visit().openPasswordChange();

    // S11 and S12: required attributes
    cy.tid(P.securityCurrent).should("have.attr", "required");
    cy.tid(P.securityNew).should("have.attr", "required");

    // S13: password too short (7 chars)
    profile.changePassword(passUser.password, "Short1!").expectToast("error", "8 caracteres").dismissToast("error");

    // S15: no numbers in the new password
    profile.changePassword(passUser.password, "OnlyLettersPassword").expectToast("error").dismissToast("error");

    // S16: no letters in the new password
    profile.changePassword(passUser.password, "1234567890").expectToast("error").dismissToast("error");

    // S10: wrong old password
    profile.changePassword("WrongPassword!", "NewPassword123!").expectToast("error").dismissToast("error");

    // S14: successful password change (17-char new password)
    const newPassword = "NewPassword12345!";
    profile.changePassword(passUser.password, newPassword).expectToast("success");
    // Deferred: the cleanup needs the new password only after the change.
    cy.then(() => {
      passUser.password = newPassword;
    });
  });

  it("PF-03 S17 - account deletion after the confirmation check", () => {
    cy.loginAs(user);
    profile = new ProfilePage().visit().openDeleteAccount();

    profile.expectDeleteEnabled(false);
    profile.fillDeleteConfirm("NO_CONFIRMAR").expectDeleteEnabled(false);
    profile.fillDeleteConfirm("CONFIRMAR").expectDeleteEnabled(true);

    profile.submitDeleteAccount().expectToast("success");
    cy.url().should("include", "/login");
  });
});
