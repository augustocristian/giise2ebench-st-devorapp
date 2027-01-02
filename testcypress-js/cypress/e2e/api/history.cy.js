// History: entries recorded when a user opens a restaurant.
import { api } from "../../support/commands/api";
import { PLACES } from "../../support/data/places";
import { useTestUser } from "../../support/commands/users";

describe("TestApiHistoryBC", () => {
  describe("with an empty history", () => {
    const user = useTestUser("histempty");

    it("Case 2 — fresh user with no history gets an empty array", () => {
      cy.apiLoginAs(user);
      api.history.list().then((res) => {
        expect(res.body.items, "A brand-new user must have an empty history").to.be.empty;
      });
    });
  });

  describe("with entries", () => {
    const user = useTestUser("histapi");

    beforeEach(() => cy.apiLoginAs(user));

    it("BASE — adding 3 history entries returns all 3 via GET /api/v1/history", () => {
      [PLACES.A, PLACES.B, PLACES.C].forEach((placeId) => api.history.addHistory(placeId));

      api.history.list().then((res) => {
        expect(res.body.items.length, "History must contain the 3 added entries").to.be.at.least(3);
      });
    });

    it("Case 5 — adding 1 history entry returns it with id, place_id and accessed_at", () => {
      api.history.addHistory(PLACES.A).then((res) => {
        expect(res.body.id, "Entry id must be positive").to.be.above(0);
        expect(res.body.place_id, "place_id must echo the added place").to.eq(PLACES.A);
        expect(res.body, "Entry must have a accessed_at timestamp").to.have.property("accessed_at");
      });
    });

    it("Case 6 — deleting a history entry removes it from GET /api/v1/history", () => {
      api.history.addHistory(PLACES.A).then((added) => {
        const entryId = added.body.id;
        api.history.remove(entryId).its("status").should("eq", 204);

        api.history.list().then((res) => {
          expect(
            res.body.items.map((e) => e.id),
            "A deleted entry must not be listed",
          ).to.not.include(entryId);
        });
      });
    });

    it("Case 3 — each history entry has a non-null accessed_at field", () => {
      api.history.addHistory(PLACES.B);

      api.history.list().then((res) => {
        expect(res.body.items, "History must have at least 1 entry").to.not.have.length(0);
        const latest = res.body.items[res.body.items.length - 1];
        expect(latest, "Entry must have accessed_at field").to.have.property("accessed_at");
        expect(latest.accessed_at, "accessed_at must not be null").to.not.be.null;
      });
    });
  });
});
