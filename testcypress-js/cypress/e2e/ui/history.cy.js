// History page: month grouping, card counts and search, with a stubbed history response.
// Base-Choice scenarios: BASE, S2, S3, S5, S6.
// Same three tests as the Selenium, Playwright and Puppeteer suites (TestHistoryView).
import { useTestUser } from "../../support/commands/users";
import HistoryPage from "../../support/pages/HistoryPage";
import { historyStub, pageStub } from "../../support/factories";

describe("History", () => {
  const user = useTestUser("hist");
  const page = new HistoryPage();
  const MAY = "2026-05-15T12:00:00Z";
  const JUNE = "2026-06-15T12:00:00Z";

  // Starts every scenario from a clean session, like the other suites do.
  function openHistory(history) {
    cy.clearAppSession();
    cy.intercept("GET", "**/api/v1/history?*", pageStub(history)).as("getHistory");
    cy.loginAs(user);
    page.openFromMenu();
    cy.wait("@getHistory");
  }

  it("HV-01 BASE - history page shows several month groups and multiple restaurant cards", () => {
    openHistory(historyStub(MAY, JUNE));
    page.expectGroupCount(2);
    page.toggleGroup("JUNIO 2026").expectCardCount(2); // only the first group starts expanded
  });

  it("HV-02 Empty history (S2), 1 restaurant (S5) and 1 month with several (S3)", () => {
    // S2: empty history
    openHistory([]);
    page.expectGroupCount(0).expectCardCount(0);

    // S5: exactly 1 restaurant
    openHistory(historyStub(MAY, MAY).slice(0, 1));
    page.expectGroupCount(1).expectCardCount(1);

    // S3: 1 month with several restaurants
    openHistory(historyStub(MAY, "2026-05-20T12:00:00Z"));
    page.expectGroupCount(1).expectCardCount(2);
  });

  it("HV-03 S6 - searching in history filters cards; a non-matching term shows 0 cards", () => {
    openHistory(historyStub(MAY, JUNE));
    page.toggleGroup("JUNIO 2026").expectCardCount(2);
    page.search("Uno");
    page.expectGroupCount(1).expectCardCount(1).expectCardName(0, "Restaurante Uno");
    page.search("zzz_no_match");
    page.expectGroupCount(0).expectCardCount(0);
  });
});
