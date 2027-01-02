// History page: month grouping, card counts and search, with a stubbed history response.
// Base-Choice scenarios: BASE, S2, S3, S5, S6.
// Same three tests as the Selenium, Playwright and Puppeteer suites (TestHistoryView).
import { useTestUser } from "../../support/commands/users";
import HistoryPage from "../../support/pages/HistoryPage";
import SideMenuPage from "../../support/pages/SideMenuPage";
import { historyStub, pageStub } from "../../support/factories";

describe("TestHistoryView", () => {
  const user = useTestUser("hist");
  const MAY = "2026-05-15T12:00:00Z";
  const JUNE = "2026-06-15T12:00:00Z";

  /** Stubs the history API, logs in (from a clean session) and opens the history page. */
  function loginGoToHistoryWithMock(history) {
    cy.intercept("GET", "**/api/v1/history?*", pageStub(history));
    cy.loginAs(user);
    new SideMenuPage().open().goTo("history");
    return new HistoryPage();
  }

  it("BASE - history page shows several month groups and multiple restaurant cards", () => {
    const page = loginGoToHistoryWithMock(historyStub(MAY, JUNE));
    page.getGroupCount().should("eq", 2);
    page.toggleGroup("JUNIO 2026").getCardCount().should("eq", 2); // only the first group starts expanded
  });

  it("Empty history (S2), 1 restaurant (S5) and 1 month with several (S3)", () => {
    // S2: empty history
    let page = loginGoToHistoryWithMock([]);
    page.getGroupCount().should("eq", 0);
    page.getCardCount().should("eq", 0);

    // S5: exactly 1 restaurant
    page = loginGoToHistoryWithMock(historyStub(MAY, MAY).slice(0, 1));
    page.getGroupCount().should("eq", 1);
    page.getCardCount().should("eq", 1);

    // S3: 1 month with several restaurants
    page = loginGoToHistoryWithMock(historyStub(MAY, "2026-05-20T12:00:00Z"));
    page.getGroupCount().should("eq", 1);
    page.getCardCount().should("eq", 2);
  });

  it("S6 - searching in history filters cards; a non-matching term shows 0 cards", () => {
    const page = loginGoToHistoryWithMock(historyStub(MAY, JUNE));
    page.toggleGroup("JUNIO 2026").getCardCount().should("eq", 2);
    page.search("Uno");
    page.getGroupCount().should("eq", 1);
    page.getCardCount().should("eq", 1);
    page.getCardNameAt(0).should("eq", "Restaurante Uno");
    page.search("zzz_nada_xyzzy_no_match");
    page.getGroupCount().should("eq", 0);
    page.getCardCount().should("eq", 0);
  });
});
