// Recommendation search page: filter combinations against the real backend; S10/S11 stub the response.
// Base-Choice scenarios: BASE, S2-S11.
// Same three tests as the Selenium, Playwright and Puppeteer suites (TestRecommendView).
import { useTestUser } from "../../support/commands/users";
import RecommendPage from "../../support/pages/RecommendPage";
import { installGoogleAutocompleteMock } from "../../support/commands/mocks";
import { restaurantStub, searchResponseStub } from "../../support/factories";

describe("Recommend", () => {
  const user = useTestUser("rec");
  const page = new RecommendPage();
  const MEXICAN = ["mexican_restaurant", "Mexicano"];
  const ITALIAN = ["italian_restaurant", "Italiano"];

  /** Logs in and opens the search page: the first scenario of every test. */
  function loginAndOpenRecommend(options) {
    cy.loginAs(user);
    page.visit(options);
  }

  /** Reloads the search page (already logged in) to start the next scenario from a clean form. */
  function reopenRecommend(options) {
    page.visit(options);
  }

  /**
   * One-shot stub for the next search. Register it AFTER addCuisine: picking a tag already
   * searches, and a stub registered earlier would swallow that request and leave the filter
   * panel collapsed with the search form gone.
   */
  function stubNextSearch(results) {
    cy.intercept({ method: "POST", url: "**/api/v1/recommendations/search", times: 1 }, searchResponseStub(results));
  }

  it("RC-01 BASE and S8 - search with base filters, preferred and alternative location", () => {
    // BASE: preferred location + several categories + several prices
    loginAndOpenRecommend();
    page.addCuisine(...MEXICAN).addCuisine(...ITALIAN);
    page.selectPrice(1).selectPrice(2).setIncludeNoPrice(true).setOpenNow(true);
    page.selectPreferredLocation().search().expectNoError();

    // S8: alternative location (needs the autocomplete mock)
    reopenRecommend({ onBeforeLoad: installGoogleAutocompleteMock });
    page
      .addCuisine(...MEXICAN)
      .addCuisine(...ITALIAN)
      .selectPrice(1)
      .selectPrice(2);
    page.selectOtherLocation("Barcelona, España");
    cy.triggerAutocompletePlaceChanged();
    page.search().expectNoError();
  });

  it("RC-02 S2, S3, S4, S5, S6, S7 - optional filters: no categories/prices, one category, one price, booleans off", () => {
    // S2 + S4: no categories, no prices
    loginAndOpenRecommend();
    page.selectPreferredLocation().search().expectNoError();

    // S6 + S7: uncheck "no price" and "open now"
    reopenRecommend();
    page
      .addCuisine(...ITALIAN)
      .setIncludeNoPrice(false)
      .setOpenNow(false);
    page.selectPreferredLocation().search().expectNoError();

    // S3: 1 category, several prices
    reopenRecommend();
    page
      .addCuisine(...MEXICAN)
      .selectPrice(1)
      .selectPrice(2);
    page.selectPreferredLocation().search().expectNoError();

    // S5: several categories, 1 price
    reopenRecommend();
    page
      .addCuisine(...MEXICAN)
      .addCuisine(...ITALIAN)
      .selectPrice(1);
    page.selectPreferredLocation().search().expectNoError();
  });

  it("RC-03 S9, S10, S11 - empty other-location validation (S9), 0 results (S10) and 1 result (S11)", () => {
    // S9: empty alternative location
    loginAndOpenRecommend();
    page.addCuisine(...MEXICAN).selectOtherLocation("");
    page.submitWithoutWaiting().expectError(/ubicaci[oó]n|localiz/i);

    // S10: 0 results (response stub)
    reopenRecommend();
    page.addCuisine(...MEXICAN);
    stubNextSearch([]);
    page.selectPreferredLocation().search().expectResultCount(0);

    // S11: 1 result (response stub)
    reopenRecommend();
    page.addCuisine(...MEXICAN);
    stubNextSearch([restaurantStub({ id: "test_place_11", name: "Restaurante Once" })]);
    page.selectPreferredLocation().search().expectResultCount(1);
  });
});
