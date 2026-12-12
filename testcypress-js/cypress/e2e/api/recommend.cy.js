// Recommendation search: each criterion variation must be accepted and return a results array.
import { api } from "../../support/commands/api";
import { useTestUser } from "../../support/commands/users";

describe("API - Recommend - Base-Choice", () => {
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

  it("AR-01 BASE - categories, prices and location returns 200 with a results array", () => {
    assertAccepted({ categories: BOTH_CATEGORIES, prices: BOTH_PRICES });
  });

  it("AR-02 S2 - empty categories returns 200 with a results array", () => {
    assertAccepted({ categories: [] });
  });

  it("AR-03 S4 - empty prices returns 200 with a results array", () => {
    assertAccepted({ prices: [] });
  });

  it("AR-04 S6 - include_unconfirmed_price=false returns 200 with a results array", () => {
    assertAccepted({ categories: BOTH_CATEGORIES, prices: BOTH_PRICES, include_unconfirmed_price: false });
  });

  it("AR-05 S7 - open_now=false returns 200 with a results array", () => {
    assertAccepted({ open_now: false });
  });

  it("AR-06 S8 - alternative location returns 200 with a results array", () => {
    assertAccepted({ categories: BOTH_CATEGORIES, prices: BOTH_PRICES, location: "Barcelona, España" });
  });

  it("AR-07 S10 - a search matching nothing is not a server error (200, or 422 for an unknown location)", () => {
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
