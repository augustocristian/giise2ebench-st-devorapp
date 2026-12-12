// REST contract of the v1 API: Location headers, 409/422 status codes, upserts, pagination and likes.
// One test per scenario REST1-REST14 of testselenium-java's TestApiRestContract.
import { api } from "../../support/commands/api";
import { PLACES } from "../../support/data/places";
import { newUser } from "../../support/data/users";
import { useTestUser } from "../../support/commands/users";

describe("API - REST contract", () => {
  describe("favorites", () => {
    const user = useTestUser("favrest");

    beforeEach(() => cy.apiLoginAs(user));

    it("AC-01 REST1 - POST /favorites/lists returns 201 with a Location header of the new list", () => {
      api.favorites.createList(`Loc${Date.now()}`).then((res) => {
        expect(res.status, "Creating a list must return 201").to.eq(201);
        expect(res.headers.location, "Location must point to the new list").to.include(
          `/api/v1/favorites/lists/${res.body.id}`,
        );
      });
    });

    it("AC-02 REST2 - creating a list with a duplicate name returns 409 and with an empty name returns 422", () => {
      const name = `Dup${Date.now()}`;
      api.favorites.createList(name);
      api.favorites.createList(name).its("status").should("eq", 409);
      api.favorites.createList("").its("status").should("eq", 422);
    });

    it("AC-03 REST3 - favorites live under their list: 201 + Location, duplicate 409, DELETE under another list 404", () => {
      api.favorites.createList(`Fav${Date.now()}`).then((list) => {
        api.favorites.addRestaurant(list.body.id, PLACES.A).then((res) => {
          expect(res.status, "Adding a restaurant must return 201").to.eq(201);
          expect(res.headers.location, "Location must point under the list").to.include(
            `/api/v1/favorites/lists/${list.body.id}/restaurants/${res.body.id}`,
          );
          api.favorites.createList(`FavB${Date.now()}`).then((other) => {
            api.favorites.removeRestaurant(other.body.id, res.body.id).its("status").should("eq", 404);
          });
        });
        api.favorites.addRestaurant(list.body.id, PLACES.A).its("status").should("eq", 409);
      });
    });
  });

  describe("history", () => {
    const user = useTestUser("histrest");

    beforeEach(() => cy.apiLoginAs(user));

    it("AC-04 REST4 - POST /history returns 201 with a Location header, and GET /history/{id} returns the entry", () => {
      api.history.add(PLACES.A).then((res) => {
        expect(res.status, "Adding a history entry must return 201").to.eq(201);
        expect(res.headers.location, "Location must point to the new entry").to.include(
          `/api/v1/history/${res.body.id}`,
        );
        api.history.get(res.body.id).then((got) => {
          expect(got.status, "GET by id must return 200").to.eq(200);
          expect(got.body.id, "GET by id must return the same entry").to.eq(res.body.id);
        });
      });
    });

    it("AC-05 REST5 - GET /history/{id} of an unknown id returns 404", () => {
      api.history.get(999999999).its("status").should("eq", 404);
    });

    it("AC-11 REST11 - GET /history returns the pagination envelope and honors limit and offset", () => {
      api.history.add(PLACES.A);
      api.history.add(PLACES.B);
      api.history.list().then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.items, "items must be an array").to.be.an("array");
        expect(res.body.total, "total must count the entries").to.be.at.least(2);
        expect(res.body).to.include({ limit: 50, offset: 0 });
      });
      api.history.list({ limit: 1, offset: 1 }).then((res) => {
        expect(res.body.items.length, "limit=1 must return one item").to.eq(1);
        expect(res.body).to.include({ limit: 1, offset: 1 });
        expect(res.body.total, "total must not depend on the page").to.be.at.least(2);
      });
    });

    it("AC-12 REST12 - GET /history with limit or offset out of range returns 422", () => {
      api.history.list({ limit: 0 }).its("status").should("eq", 422);
      api.history.list({ limit: 101 }).its("status").should("eq", 422);
      api.history.list({ offset: -1 }).its("status").should("eq", 422);
    });

    it("AC-13 REST13 - GET /history/popular returns a plain array", () => {
      api.history.popular({ limit: 5 }).then((res) => {
        expect(res.status, "Popular must return 200").to.eq(200);
        expect(res.body, "Popular must be a plain array").to.be.an("array");
      });
    });
  });

  describe("registration", () => {
    it("AC-06 REST6 - registering a duplicate username returns 409", () => {
      const user = newUser("regconf");
      cy.createUser(user);
      api.auth
        .register(newUser("regconf2", { username: user.username }))
        .its("status")
        .should("eq", 409);
      cy.deleteUser(user);
    });

    it("AC-07 REST7 - registering with an invalid email or a weak password returns 422", () => {
      api.auth
        .register(newUser("reginv", { email: "not-an-email" }))
        .its("status")
        .should("eq", 422);
      api.auth
        .register(newUser("regweak", { password: "abc" }))
        .its("status")
        .should("eq", 422);
    });
  });

  describe("saved for later", () => {
    const user = useTestUser("savrest");

    beforeEach(() => cy.apiLoginAs(user));

    it("AC-10 REST10 - saving the same place twice returns 201 + Location then 200 with already_saved and no Location", () => {
      const placeId = `sv_${Date.now()}`;
      api.savedForLater.add(placeId).then((res) => {
        expect(res.status).to.eq(201);
        expect(res.headers.location, "Location must point to the new entry").to.include(
          `/api/v1/saved-for-later/${res.body.id}`,
        );
        api.savedForLater.get(res.body.id).its("status").should("eq", 200);
      });
      api.savedForLater.add(placeId).then((res) => {
        expect(res.status, "Duplicate save must return 200").to.eq(200);
        expect(res.body.already_saved).to.eq(true);
        expect(res.headers, "No Location when nothing was created").to.not.have.property("location");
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

    it("AC-08 REST8 - PUT rating returns 201 + Location when created, 200 when replaced; GET returns own rating", () => {
      api.ratings.create(placeId, MAX, "first").then((res) => {
        expect(res.status, "First PUT must create").to.eq(201);
        expect(res.headers.location, "Location must point to the rating").to.include(
          `/api/v1/restaurants/${placeId}/rating`,
        );
      });
      api.ratings.create(placeId, { ...MAX, quality: 2 }, "second").then((res) => {
        expect(res.status, "Second PUT must replace").to.eq(200);
        expect(res.body.quality).to.eq(2);
      });
      api.ratings.get(placeId).then((res) => {
        expect(res.body).to.include({ ...MAX, quality: 2, comment: "second" });
      });
      api.ratings.byRestaurant(placeId).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.items.length, "One public rating").to.eq(1);
        expect(res.body).to.include({ total: 1, limit: 50, offset: 0 });
      });
      api.ratings.remove(placeId);
    });

    it("AC-09 REST9 - GET own rating returns an empty object when none exists", () => {
      api.ratings.get(placeId).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body, "No rating yet").to.deep.eq({});
      });
      api.ratings.remove(placeId).its("status").should("eq", 404);
    });

    it("AC-14 REST14 - liking a rating twice is idempotent and DELETE removes the like", () => {
      api.ratings.create(placeId, MAX, "likeable").then((created) => {
        const ratingId = created.body.id;
        cy.apiLoginAs(liker);
        api.ratings.like(ratingId).then((res) => {
          expect(res.status, "First like").to.eq(200);
          expect(res.body.liked_by_me).to.eq(true);
        });
        api.ratings.like(ratingId).then((res) => {
          expect(res.status, "Second like is idempotent").to.eq(200);
          expect(res.body.likes, "Likes must not be counted twice").to.eq(1);
        });
        api.ratings.unlike(ratingId).its("status").should("eq", 204);
        api.ratings.unlike(ratingId).its("status").should("eq", 204);
        cy.apiLoginAs(owner);
        api.ratings.remove(placeId);
      });
    });
  });
});
