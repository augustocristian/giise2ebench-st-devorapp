// Favorites page: list overview, empty states and in-list search, with stubbed API responses.
// Base-Choice scenarios: BASE, S2-S6.
// Same three tests as the Selenium, Playwright and Puppeteer suites (TestFavoritesView).
import { useTestUser } from "../../support/commands/users";
import FavoritesPage from "../../support/pages/FavoritesPage";
import { favoritesDetailStub, favoritesListsStub } from "../../support/factories";

describe("Favorites", () => {
  const user = useTestUser("fav");
  const page = new FavoritesPage();

  /** Stubs the favorites API, logs in (from a clean session) and opens the favorites page. */
  function openFavorites({ lists, restaurantCount }) {
    cy.clearAppSession();
    cy.intercept("GET", "**/api/v1/favorites/lists/*", favoritesDetailStub(restaurantCount)).as("getDetail");
    cy.intercept("GET", "**/api/v1/favorites/lists", lists).as("getLists");
    cy.loginAs(user);
    page.openFromMenu();
    cy.wait("@getLists");
  }

  it("FV-01 BASE - several lists, 0 restaurants, with search", () => {
    openFavorites({ lists: favoritesListsStub(2), restaurantCount: 0 });
    page.expectListCount(2);
    page.openList("List 1").expectRestaurantCount(0);
    page.searchWithin("pizza");
    page.expectRestaurantCount(0);
  });

  it("FV-02 S2, S3, S6 - empty states and search", () => {
    // S2: 0 lists -> empty state
    openFavorites({ lists: [], restaurantCount: 0 });
    page.expectListCount(0).expectEmptyState();

    // S3: 1 list, 0 restaurants, with search
    openFavorites({ lists: favoritesListsStub(1), restaurantCount: 0 });
    page.expectListCount(1);
    page.openList("List 1").searchWithin("pizza");
    page.expectRestaurantCount(0);

    // S6: several lists, 0 restaurants, no search
    openFavorites({ lists: favoritesListsStub(2), restaurantCount: 0 });
    page.expectListCount(2);
    page.openList("List 1").expectDetailEmpty().expectRestaurantCount(0);
  });

  it("FV-03 S4, S5 - lists with restaurants and searches", () => {
    // S4: several lists, 1 restaurant, with search
    openFavorites({ lists: favoritesListsStub(2), restaurantCount: 1 });
    page.openList("List 1").expectRestaurantCount(1);
    page.searchWithin("Uno").expectRestaurantCount(1);
    page.searchWithin("zzz_no_match").expectRestaurantCount(0);

    // S5: several lists, several restaurants, with search
    openFavorites({ lists: favoritesListsStub(2), restaurantCount: 2 });
    page.openList("List 1").expectRestaurantCount(2);
    page.searchWithin("Dos").expectRestaurantCount(1);
    page.searchWithin("zzz_no_match").expectRestaurantCount(0);
  });
});
