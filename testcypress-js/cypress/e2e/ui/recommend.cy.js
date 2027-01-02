// Recommendation search page: filter combinations against the real backend; S10/S11 stub the response.
// Base-Choice scenarios: BASE, S2-S11.
// Same three tests as the Selenium, Playwright and Puppeteer suites (TestRecommendView).
import { useTestUser } from "../../support/commands/users";
import RecommendPage from "../../support/pages/RecommendPage";
import { installGoogleAutocompleteMock } from "../../support/commands/mocks";
import { restaurantStub, searchResponseStub } from "../../support/factories";
import { Waiter } from "../../support/utils/Waiter";

describe("TestRecommendView", () => {
  const user = useTestUser("rec");
  const MEXICAN = ["Mexicano", "mexican_restaurant"];
  const ITALIAN = ["Italiano", "italian_restaurant"];

  /** Loads the search page (already logged in) to start a scenario from a clean form. */
  function openRecommend(options) {
    cy.visit("/recommend-restaurants", options);
    return new RecommendPage();
  }

  function loginAndGoToRecommend(options) {
    cy.loginAs(user);
    return openRecommend(options);
  }

  /**
   * One-shot stub for the next search. Register it AFTER addCategory: picking a tag already
   * searches, and a stub registered earlier would swallow that request and leave the filter
   * panel collapsed with the search form gone.
   */
  function mockSearchResults(results) {
    cy.intercept({ method: "POST", url: "**/api/v1/recommendations/search", times: 1 }, searchResponseStub(results));
  }

  it("BASE and S8 - search with base filters, preferred and alternative location", () => {
    // BASE: preferred location + several categories + several prices
    let page = loginAndGoToRecommend();
    page.addCategory(...MEXICAN).addCategory(...ITALIAN);
    page.clickPrice(1).clickPrice(2).setIncludeNoPrice(true).setOpenNow(true);
    page.selectPreferredLocation().search().hasErrorMessage().should("be.false");

    // S8: alternative location (needs the autocomplete mock)
    page = loginAndGoToRecommend({ onBeforeLoad: installGoogleAutocompleteMock });
    page
      .addCategory(...MEXICAN)
      .addCategory(...ITALIAN)
      .clickPrice(1)
      .clickPrice(2);
    page.selectOtherLocation("Barcelona, España");
    cy.triggerAutocompletePlaceChanged();
    page.search().hasErrorMessage().should("be.false");
  });

  it("S2, S3, S4, S5, S6, S7 - optional filters: no categories/prices, one category, one price, booleans off", () => {
    // S2 + S4: no categories, no prices
    let page = loginAndGoToRecommend();
    page.selectPreferredLocation().search().hasErrorMessage().should("be.false");

    // S6 + S7: uncheck "no price" and "open now"
    page = openRecommend();
    page
      .addCategory(...ITALIAN)
      .setIncludeNoPrice(false)
      .setOpenNow(false);
    page.selectPreferredLocation().search().hasErrorMessage().should("be.false");

    // S3: 1 category, several prices
    page = openRecommend();
    page
      .addCategory(...MEXICAN)
      .clickPrice(1)
      .clickPrice(2);
    page.selectPreferredLocation().search().hasErrorMessage().should("be.false");

    // S5: several categories, 1 price
    page = openRecommend();
    page
      .addCategory(...MEXICAN)
      .addCategory(...ITALIAN)
      .clickPrice(1);
    page.selectPreferredLocation().search().hasErrorMessage().should("be.false");
  });

  it("S9, S10, S11 - empty other-location validation (S9), 0 results (S10) and 1 result (S11)", () => {
    // S9: empty alternative location
    let page = loginAndGoToRecommend();
    page.addCategory(...MEXICAN).selectOtherLocation("");
    page.search().hasErrorMessage().should("be.true");
    page.getErrorMessage().should("match", /ubicación|localiz/i);

    const waitForResultCount = (count) =>
      Waiter.waitUntil(
        (doc) => Cypress.$(doc).find("[data-testid='recommend-result-card']").length === count,
        `Expected ${count} results`,
        5000,
      );

    // S10: 0 results (response stub)
    page = openRecommend();
    page.addCategory(...MEXICAN);
    mockSearchResults([]);
    page.selectPreferredLocation().search();
    waitForResultCount(0);
    page.getResultCount().should("eq", 0);

    // S11: 1 result (response stub)
    page = openRecommend();
    page.addCategory(...MEXICAN);
    mockSearchResults([restaurantStub({ id: "test_place_11", name: "Restaurante S11" })]);
    page.selectPreferredLocation().search();
    waitForResultCount(1);
    page.getResultCount().should("eq", 1);
  });
});
