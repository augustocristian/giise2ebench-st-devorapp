// Ratings: scores and comment are stored as sent; ratings can be deleted.
import { api } from "../../support/commands/api";
import { useTestUser } from "../../support/commands/users";

describe("API - Ratings - Base-Choice", () => {
  const user = useTestUser("valapi");
  let placeId;

  beforeEach(() => {
    cy.apiLoginAs(user);
    placeId = `bc_${Date.now()}`;
  });

  const MAX = { quality: 5, price: 5, hygiene: 5, service: 5 };

  function assertStoredAsSent(scores, comment) {
    api.ratings.create(placeId, scores, comment).then((res) => {
      expect(res.body.id, "Rating id must be positive").to.be.above(0);
      expect(res.body, "Stored scores and comment").to.include({ ...scores, comment });
    });
  }

  it("AT-01 BASE - full rating with all aspects at max is stored as sent", () => {
    assertStoredAsSent(MAX, "Excelente servicio y comida deliciosa");
  });

  it("AT-02 S3 - quality=1, price=3 is stored as sent", () => {
    assertStoredAsSent({ ...MAX, quality: 1, price: 3 }, "OK");
  });

  it("AT-03 S4 - quality=3, price=1 is stored as sent", () => {
    assertStoredAsSent({ ...MAX, quality: 3, price: 1 }, "OK");
  });

  it("AT-04 S9 - hygiene=1, service=3 is stored as sent", () => {
    assertStoredAsSent({ ...MAX, hygiene: 1, service: 3 }, "Poor hygiene");
  });

  it("AT-05 S10 - hygiene=3, service=1 is stored as sent", () => {
    assertStoredAsSent({ ...MAX, hygiene: 3, service: 1 }, "Service could improve");
  });

  it("AT-06 S14 - a rating with an empty comment is accepted (201)", () => {
    api.ratings.create(placeId, MAX, "").its("status").should("eq", 201);
  });

  it("AT-07 Deleting a rating removes it from the ratings list", () => {
    api.ratings.create(placeId, { quality: 4, price: 3, hygiene: 5, service: 4 }, "A delete test");

    api.ratings.remove(placeId).its("status").should("eq", 204);

    api.ratings.list().then((res) => {
      expect(
        res.body.items.map((v) => v.place_id),
        "A deleted rating must not be listed",
      ).to.not.include(placeId);
    });
  });
});
