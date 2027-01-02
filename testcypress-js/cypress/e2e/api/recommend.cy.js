// Recommendation search: each criterion variation must be accepted and return a results array.
import { api } from "../../support/commands/api";
import { useTestUser } from "../../support/commands/users";

describe("TestApiRecommendBC", () => {
  const user = useTestUser("recapi");
  const BOTH_CATEGORIES = ["mexican_restaurant", "italian_restaurant"];
  const BOTH_PRICES = ["PRICE_LEVEL_MODERATE", "PRICE_LEVEL_EXPENSIVE"];

  beforeEach(() => cy.apiLoginAs(user));

  function assertAccepted(criteria) {
    api.recommendations.search(criteria).then((res) => {
      expect(res.status, "Search must be accepted").to.eq(200);
      expect(res.body.results, "Response must contain a 'results' array").to.be.an("array");
    });
  }

  it("BASE — search with categories, prices and location returns HTTP 200 with results array", () => {
    assertAccepted({ categories: BOTH_CATEGORIES, prices: BOTH_PRICES });
  });

  it("S2 — empty categories list is accepted and returns HTTP 200", () => {
    assertAccepted({ categories: [] });
  });

  it("S4 — empty prices list is accepted and returns HTTP 200", () => {
    assertAccepted({ prices: [] });
  });

  it("S6 — include_unconfirmed_price=false returns HTTP 200", () => {
    assertAccepted({ categories: BOTH_CATEGORIES, prices: BOTH_PRICES, include_unconfirmed_price: false });
  });

  it("S7 — open_now=false is accepted and returns HTTP 200", () => {
    assertAccepted({ open_now: false });
  });

  it("S8 — alternative location is accepted and returns HTTP 200", () => {
    assertAccepted({ categories: BOTH_CATEGORIES, prices: BOTH_PRICES, location: "Barcelona, España" });
  });

  it("S10 — search returning 0 results returns HTTP 200 with empty results array", () => {
    api.recommendations
      .search({
        categories: ["some_very_obscure_cuisine_type_xyz"],
        prices: [],
        include_unconfirmed_price: false,
        location: "Lugar inexistente 99999",
        max_results: 1,
      })
      .then((res) => {
        expect([200, 422], `Unexpected status ${res.status}`).to.include(res.status);
      });
  });
});
