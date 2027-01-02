import BasePage from "./BasePage";
import { TID, TestId } from "../testids";
import { Click } from "../utils/Click";
import { Waiter } from "../utils/Waiter";

const P = TID.profile;
const TOAST_SUCCESS = TestId.of(TID.shared.toastSuccess);
const TOAST_ERROR = TestId.of(TID.shared.toastError);

// Each profile section is a card with its own edit / submit / cancel buttons.
class ProfilePage extends BasePage {
  constructor() {
    super();
    Waiter.waitForProfilePage();
  }

  /** Text of a card: personal, location, email, security or danger. */
  getCardText(card) {
    return this.textOf(TestId.of(`profile-card-${card}`));
  }

  #clickId(id) {
    this.click(TestId.of(id));
    return this;
  }

  #fillId(id, value) {
    this.fill(TestId.of(id), value);
    return this;
  }

  // Personal info
  editPersonalInfo() {
    return this.#clickId(P.personalEdit);
  }

  savePersonalInfo() {
    return this.#clickId(P.personalSave);
  }

  cancelPersonalInfo() {
    return this.#clickId(P.personalCancel);
  }

  fillFirstName(value) {
    return this.#fillId(P.personalFirstName, value);
  }

  fillLastName(value) {
    return this.#fillId(P.personalLastName, value);
  }

  // Location
  editLocation() {
    return this.#clickId(P.locationEdit);
  }

  saveLocation() {
    return this.#clickId(P.locationSave);
  }

  fillLocation(value) {
    return this.#fillId(P.locationInput, value);
  }

  // Email change
  openEmailChange() {
    return this.#clickId(P.emailEdit);
  }

  fillNewEmail(email) {
    return this.#fillId(P.emailInput, email);
  }

  fillEmailPassword(password) {
    return this.#fillId(P.emailPassword, password);
  }

  submitEmailChange() {
    return this.#clickId(P.emailSubmit);
  }

  newEmailInput() {
    return cy.get(TestId.of(P.emailInput));
  }

  emailPasswordInput() {
    return cy.get(TestId.of(P.emailPassword));
  }

  // Password change
  openPasswordChange() {
    return this.#clickId(P.securityEdit);
  }

  submitPasswordChange() {
    return this.#clickId(P.securitySubmit);
  }

  currentPasswordInput() {
    return cy.get(TestId.of(P.securityCurrent));
  }

  newPasswordInput() {
    return cy.get(TestId.of(P.securityNew));
  }

  fillPasswordChange(current, newPassword, confirm) {
    this.#fillId(P.securityCurrent, current);
    this.#fillId(P.securityNew, newPassword);
    return this.#fillId(P.securityConfirm, confirm);
  }

  // Account deletion
  openDeleteAccount() {
    return this.#clickId(P.dangerOpen);
  }

  fillDeleteConfirm(text) {
    return this.#fillId(P.dangerConfirmInput, text);
  }

  submitDeleteAccount() {
    return this.#clickId(P.dangerSubmit);
  }

  isDeleteButtonEnabled() {
    return cy.isEnabled(TestId.of(P.dangerSubmit));
  }

  // Toasts
  hasSuccessToast() {
    return this.isVisible(TOAST_SUCCESS);
  }

  getSuccessToastText() {
    return cy.lastTextOf(TOAST_SUCCESS);
  }

  hasErrorToast() {
    return this.isVisible(TOAST_ERROR);
  }

  getErrorToastText() {
    return cy.lastTextOf(TOAST_ERROR);
  }

  /** Returns once the toast is gone. */
  dismissSuccessToast() {
    return this.#dismissLast(TOAST_SUCCESS);
  }

  dismissErrorToast() {
    return this.#dismissLast(TOAST_ERROR);
  }

  #dismissLast(selector) {
    cy.countOf(selector).then((count) => {
      if (count > 0) Click.element(cy.get(selector).last());
    });
    // The click alone does not close the toast: wait until it expires
    Waiter.waitUntil((doc) => Cypress.$(doc).find(selector).length === 0, "Toast did not disappear");
    return this;
  }
}

export default ProfilePage;
