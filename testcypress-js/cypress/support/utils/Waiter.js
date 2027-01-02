// Explicit waits, mirroring Waiter.java (testselenium-java): same names, conditions and timeout.
// Cypress retries `should` on its own interval, so the 500 ms polling of the other suites does not apply.
import { TID, TestId } from "../testids";

const WAIT = 20000;

export const Waiter = {
  /** Retries `condition(document)` until it is true. */
  waitUntil(condition, errorMessage, timeout = WAIT) {
    cy.document({ timeout, log: false }).should((doc) => expect(condition(doc), errorMessage).to.be.true);
  },

  waitForVisible(selector, errorMessage, timeout = WAIT) {
    this.waitUntil(
      (doc) => {
        const element = Cypress.$(doc).find(selector)[0];
        // Scrolled into view first: Cypress treats content clipped by a scroll container as hidden.
        element?.scrollIntoView({ block: "nearest" });
        return Boolean(element) && Cypress.dom.isVisible(element);
      },
      errorMessage,
      timeout,
    );
  },

  waitForLoginPage() {
    this.waitForVisible(TestId.of(TID.login.form), "Login page did not load");
  },

  waitForHomePage() {
    cy.url({ timeout: WAIT }).should("include", "/home");
  },

  waitForRegisterPage() {
    this.waitForVisible(TestId.of(TID.register.email), "Register page did not load");
  },

  waitForLoginError() {
    this.waitForVisible(TestId.of(TID.login.messageError), "Login error message did not appear");
  },

  waitForTopBar() {
    this.waitForVisible(TestId.of(TID.shared.topbar), "Top navigation bar did not appear");
  },

  waitForFavoritesPage() {
    const F = TID.favorites;
    this.waitForVisible(`${TestId.of(F.listCard)}, ${TestId.of(F.empty)}`, "Favorites page did not load");
  },

  waitForHistoryPage() {
    const H = TID.history;
    this.waitForVisible(`${TestId.of(H.groupTitle)}, ${TestId.of(H.search)}`, "History page did not load");
  },

  waitForRecommendPage() {
    const preferredName = TestId.of(TID.recommend.preferredLocationName);
    this.waitForVisible(TestId.of(TID.recommend.submit), "Recommend page did not load");
    this.waitForVisible(preferredName, "Preferred location label did not appear");
    this.waitUntil(
      (doc) => !Cypress.$(doc).find(preferredName).text().includes("Desconocida"),
      "Preferred location did not load in time (remained 'Desconocida')",
    );
  },

  waitForProfilePage() {
    this.waitForVisible(TestId.of(TID.profile.cardPersonal), "Profile page did not load");
  },

  waitForSideMenuDrawer() {
    this.waitForVisible(TestId.of(TID.sideMenu.drawer), "Side menu drawer did not open");
  },

  /** `type`: success, error, info or warning. */
  waitForToast(type) {
    this.waitForVisible(TestId.of(TID.shared.toast(type)), `Toast of type '${type}' did not appear`);
  },
};
