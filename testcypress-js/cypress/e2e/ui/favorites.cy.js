// Favorites page: list overview, empty states and in-list search, with stubbed API responses.
// Base-Choice scenarios: BASE, S2-S6.
// Same three tests as the Selenium, Playwright and Puppeteer suites (TestFavoritesView).
import { useTestUser } from "../../support/commands/users";
import FavoritesPage from "../../support/pages/FavoritesPage";
import SideMenuPage from "../../support/pages/SideMenuPage";
import { favoritesDetailStub, favoritesListsStub } from "../../support/factories";

describe("TestFavoritesView", () => {
  const user = useTestUser("fav");
  /** Stubs the favorites API, logs in (from a clean session) and opens the favorites page. */
  function openFavorites({ lists, restaurantCount }) {
    cy.intercept("GET", "**/api/v1/favorites/lists/*", favoritesDetailStub(restaurantCount));
    cy.intercept("GET", "**/api/v1/favorites/lists", lists);
    cy.loginAs(user);
    new SideMenuPage().open().goTo("favorites");
    return new FavoritesPage();
  }

  it("BASE - several lists, 0 restaurants, with search", () => {
    const page = openFavorites({ lists: favoritesListsStub(2), restaurantCount: 0 });
    page.getListCount().should("eq", 2);
    page.openListByName("Lista 1").getRestaurantCount().should("eq", 0);
    page.searchWithin("pizza").getRestaurantCount().should("eq", 0);
  });

  it("S2, S3, S6 - empty states and search", () => {
    // S2: 0 lists -> empty state
    let page = openFavorites({ lists: [], restaurantCount: 0 });
    page.getListCount().should("eq", 0);
    page.isEmptyStateVisible().should("be.true");

    // S3: 1 list, 0 restaurants, with search
    page = openFavorites({ lists: favoritesListsStub(1), restaurantCount: 0 });
    page.getListCount().should("eq", 1);
    page.openListByName("Lista 1").searchWithin("pizza").getRestaurantCount().should("eq", 0);

    // S6: several lists, 0 restaurants, no search
    page = openFavorites({ lists: favoritesListsStub(2), restaurantCount: 0 });
    page.getListCount().should("eq", 2);
    page.openListByName("Lista 1").isDetailEmptyStateVisible().should("be.true");
    page.getRestaurantCount().should("eq", 0);
  });

  it("S4, S5 - lists with restaurants and searches", () => {
    // S4: several lists, 1 restaurant, with search
    let page = openFavorites({ lists: favoritesListsStub(2), restaurantCount: 1 });
    page.openListByName("Lista 1").getRestaurantCount().should("eq", 1);
    page.searchWithin("Uno").getRestaurantCount().should("eq", 1);
    page.searchWithin("zzz_no_match").getRestaurantCount().should("eq", 0);

    // S5: several lists, several restaurants, with search
    page = openFavorites({ lists: favoritesListsStub(2), restaurantCount: 2 });
    page.openListByName("Lista 1").getRestaurantCount().should("eq", 2);
    page.searchWithin("Dos").getRestaurantCount().should("eq", 1);
    page.searchWithin("zzz_no_match").getRestaurantCount().should("eq", 0);
  });
});
