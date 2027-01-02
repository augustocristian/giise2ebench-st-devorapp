// REST contract of the v1 API: Location headers, 409/422 status codes, upserts, pagination and likes.
// One test per scenario REST1-REST14 of testselenium-java's TestApiRestContract.
import { api } from "../../support/commands/api";
import { PLACES } from "../../support/data/places";
import { newUser } from "../../support/data/users";
import { useTestUser } from "../../support/commands/users";

describe("TestApiRestContract", () => {
  describe("favorites", () => {
    const user = useTestUser("favrest");

    beforeEach(() => cy.apiLoginAs(user));

    it("REST1 — POST /favorites/lists returns 201 with Location /api/v1/favorites/lists/{id}", () => {
      api.favorites.createList(`Loc${Date.now()}`).then((res) => {
        expect(res.status, "Creating a list must return 201").to.eq(201);
        expect(res.headers.location, "Location must point to the new list").to.match(
          new RegExp(`/api/v1/favorites/lists/${res.body.id}$`),
        );
      });
    });

    it("REST2 — POST /favorites/lists with a duplicate name returns 409 and an empty name returns 422", () => {
      const name = `Dup${Date.now()}`;
      api.favorites.createList(name).its("status").should("eq", 201);
      api.favorites.createList(name).its("status").should("eq", 409);
      api.favorites.createList("").its("status").should("eq", 422);
    });

    it("REST3 — favorites live under their list: 201 + Location, duplicate 409, DELETE 204 then 404", () => {
      api.favorites.createList(`Fav${Date.now()}`).then((list) => {
        api.favorites.addFavorite(list.body.id, PLACES.A).then((res) => {
          expect(res.status, "Adding a restaurant must return 201").to.eq(201);
          expect(res.headers.location, "Location must point under the list").to.match(
            new RegExp(`/api/v1/favorites/lists/${list.body.id}/restaurants/${res.body.id}$`),
          );
          api.favorites.addFavorite(list.body.id, PLACES.A).its("status").should("eq", 409);
          api.favorites.deleteFavorite(list.body.id, res.body.id).its("status").should("eq", 204);
          api.favorites.deleteFavorite(list.body.id, res.body.id).its("status").should("eq", 404);
        });
      });
    });
  });

  describe("history", () => {
    const user = useTestUser("histrest");

    beforeEach(() => cy.apiLoginAs(user));

    it("REST4 — POST /history returns 201 with Location and GET /history/{id} returns the entry", () => {
      api.history.addHistory(PLACES.A).then((res) => {
        expect(res.status, "Adding a history entry must return 201").to.eq(201);
        expect(res.headers.location, "Location must point to the new entry").to.match(
          new RegExp(`/api/v1/history/${res.body.id}$`),
        );
        api.history.get(res.body.id).then((got) => {
          expect(got.status, "GET by id must return 200").to.eq(200);
          expect(got.body.place_id, "place_id must match").to.eq(PLACES.A);
        });
      });
    });

    it("REST5 — GET /history/{id} with an unknown id returns 404", () => {
      api.history.get(999999999).its("status").should("eq", 404);
    });

    it("REST11 — GET /history returns the envelope and honors limit and offset", () => {
      api.history.addHistory(PLACES.A);
      api.history.addHistory(PLACES.B);
      api.history.addHistory(PLACES.C);
      api.history.list({ limit: 2, offset: 1 }).then((res) => {
        expect(res.body, "Envelope fields").to.include.keys("items", "total", "limit", "offset");
        expect(res.body).to.include({ limit: 2, offset: 1 });
        expect(res.body.items.length, "Page must hold 2 items").to.eq(2);
        expect(res.body.total, "total must count all entries").to.be.at.least(3);
      });
    });

    it("REST12 — GET /history with limit or offset out of range returns 422", () => {
      api.history.list({ limit: 0 }).its("status").should("eq", 422);
      api.history.list({ limit: 101 }).its("status").should("eq", 422);
      api.history.list({ offset: -1 }).its("status").should("eq", 422);
    });

    it("REST13 — GET /history/popular returns a JSON array", () => {
      api.history.popular({ limit: 3 }).then((res) => {
        expect(res.status, "Popular must return 200").to.eq(200);
        expect(res.body, "Popular must be a plain array").to.be.an("array");
      });
    });
  });

  describe("registration", () => {
    it("REST6 — registering a duplicate username returns 409", () => {
      const user = newUser("regconf");
      api.auth.register(user).its("status").should("eq", 201);
      api.auth
        .register(newUser("regconf2", { username: user.username }))
        .its("status")
        .should("eq", 409);
      cy.deleteUser(user);
    });

    it("REST7 — registering with an invalid email or a weak password returns 422", () => {
      api.auth
        .register(newUser("reginv", { email: "not-an-email" }))
        .its("status")
        .should("eq", 422);
      api.auth
        .register(newUser("regweak", { password: "weak" }))
        .its("status")
        .should("eq", 422);
    });
  });

  describe("saved for later", () => {
    const user = useTestUser("savrest");

    beforeEach(() => cy.apiLoginAs(user));

    it("REST10 — saving the same place twice returns 201 + Location then 200 with already_saved true", () => {
      const placeId = `sv_${Date.now()}`;
      api.savedForLater.addSaved(placeId).then((res) => {
        expect(res.status).to.eq(201);
        expect(res.headers, "First save must have a Location header").to.have.property("location");
      });
      api.savedForLater.addSaved(placeId).then((res) => {
        expect(res.status, "Duplicate save must return 200").to.eq(200);
        expect(res.body.already_saved).to.eq(true);
      });
    });
  });

  describe("ratings", () => {
    const owner = useTestUser("ratown");
    const liker = useTestUser("ratlike");
    const MAX = { quality: 5, price: 5, hygiene: 5, service: 5 };
    let placeId;

    beforeEach(() => {
      placeId = `rt_${Date.now()}`;
      cy.apiLoginAs(owner);
    });

    it("REST8 — PUT rating returns 201 + Location when created, 200 when replaced; GET returns own rating", () => {
      api.ratings.createRating(placeId, { quality: 4, price: 3, hygiene: 5, service: 4 }, "first").then((res) => {
        expect(res.status, "First PUT must create").to.eq(201);
        expect(res.headers.location, "Location must point to the rating").to.match(
          new RegExp(`/api/v1/restaurants/${placeId}/rating$`),
        );
      });
      api.ratings.createRating(placeId, { quality: 2, price: 2, hygiene: 2, service: 2 }, "second").then((res) => {
        expect(res.status, "Second PUT must replace").to.eq(200);
        expect(res.body.quality).to.eq(2);
      });
      api.ratings.get(placeId).then((res) => {
        expect(res.body).to.include({ quality: 2, price: 2, hygiene: 2, service: 2, comment: "second" });
      });
      api.ratings.remove(placeId);
    });

    it("REST9 — GET own rating returns an empty object when none exists", () => {
      api.ratings.get(placeId).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body, "No rating yet").to.deep.eq({});
      });
    });

    it("REST14 — liking a rating twice is idempotent and DELETE removes the like", () => {
      api.ratings.createRating(placeId, MAX, "Likeable");
      api.ratings.byRestaurant(placeId).then((ratings) => {
        const ratingId = ratings.body.items[0].id;
        cy.apiLoginAs(liker);
        api.ratings.like(ratingId).its("status").should("eq", 200);
        api.ratings.like(ratingId).its("status").should("eq", 200);
        api.ratings.byRestaurant(placeId).then((res) => {
          expect(res.body.items[0].likes, "Likes must count once").to.eq(1);
        });
        api.ratings.unlike(ratingId).its("status").should("eq", 204);
        api.ratings.unlike(ratingId).its("status").should("eq", 204);
        cy.apiLoginAs(owner);
        api.ratings.remove(placeId);
      });
    });
  });
});
