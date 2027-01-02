// Ratings: scores and comment are stored as sent; ratings can be deleted.
import { api } from "../../support/commands/api";
import { useTestUser } from "../../support/commands/users";

describe("TestApiRatingsBC", () => {
  const user = useTestUser("valapi");
  let placeId;

  beforeEach(() => {
    cy.apiLoginAs(user);
    placeId = `bc_${Date.now()}`;
  });

  const MAX = { quality: 5, price: 5, hygiene: 5, service: 5 };

  function assertStoredAsSent(scores, comment) {
    api.ratings.createRating(placeId, scores, comment).then((res) => {
      expect(res.body.id, "Rating id must be positive").to.be.above(0);
      expect(res.body, "Stored scores and comment").to.include({ ...scores, comment });
    });
  }

  it("BASE — full rating with all aspects at max stored and retrieved correctly", () => {
    assertStoredAsSent(MAX, "Excelente servicio y comida deliciosa");
  });

  it("S3 — quality=1, price=3, hygiene=5, service=5 stored correctly", () => {
    assertStoredAsSent({ ...MAX, quality: 1, price: 3 }, "OK");
  });

  it("S4 — quality=3, price=1, hygiene=5, service=5 stored correctly", () => {
    assertStoredAsSent({ ...MAX, quality: 3, price: 1 }, "OK");
  });

  it("S9 — quality=5, price=5, hygiene=1, service=3 stored correctly", () => {
    assertStoredAsSent({ ...MAX, hygiene: 1, service: 3 }, "Regular hygiene");
  });

  it("S10 — quality=5, price=5, hygiene=3, service=1 stored correctly", () => {
    assertStoredAsSent({ ...MAX, hygiene: 3, service: 1 }, "Trato mejorable");
  });

  it("S14 — rating with empty comment is accepted (HTTP 201)", () => {
    api.ratings.createRating(placeId, MAX, "").its("status").should("eq", 201);
  });

  it("Deleting a rating removes it from GET /api/v1/ratings", () => {
    api.ratings.createRating(placeId, { quality: 4, price: 3, hygiene: 5, service: 4 }, "A delete test");

    api.ratings.remove(placeId).its("status").should("eq", 204);

    api.ratings.list().then((res) => {
      expect(
        res.body.items.map((v) => v.place_id),
        "A deleted rating must not be listed",
      ).to.not.include(placeId);
    });
  });
});
