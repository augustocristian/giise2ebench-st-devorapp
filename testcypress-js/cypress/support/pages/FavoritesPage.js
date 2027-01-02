import BasePage from "./BasePage";
import { TID, TestId } from "../testids";
import { Click } from "../utils/Click";
import { Waiter } from "../utils/Waiter";

const F = TID.favorites;
const LIST_CARDS = TestId.of(F.listCard);
const LIST_NAME = TestId.of(F.listName);
const LIST_OPEN = TestId.of(F.listOpen);
const RESTAURANT_CARDS = TestId.of(TID.shared.restaurantCard);
const EMPTY_LISTS = TestId.of(F.empty);
const EMPTY_DETAIL = TestId.of(F.detailEmpty);
const SEARCH_INPUT = TestId.of(F.search);
const LOADING = TestId.of(F.loading);
const DETAIL_LOADING = TestId.of(F.detailLoading);

class FavoritesPage extends BasePage {
  constructor() {
    super();
    Waiter.waitForFavoritesPage();
    cy.get(LOADING).should("not.exist");
  }

  getListCount() {
    return cy.countOf(LIST_CARDS);
  }

  openListAt(index) {
    return this.#openList(cy.get(LIST_CARDS).eq(index));
  }

  /** Opens the list whose name contains `name` (case-insensitive). */
  openListByName(name) {
    const matches = (i, card) => Cypress.$(card).find(LIST_NAME).text().toLowerCase().includes(name.toLowerCase());
    return this.#openList(cy.get(LIST_CARDS).filter(matches).first());
  }

  #openList(card) {
    Click.element(card.find(LIST_OPEN));
    Waiter.waitForVisible(SEARCH_INPUT, "Search input in list detail did not appear");
    cy.get(DETAIL_LOADING).should("not.exist");
    return this;
  }

  getRestaurantCount() {
    return cy.countOf(RESTAURANT_CARDS);
  }

  isEmptyStateVisible() {
    return this.isVisible(EMPTY_LISTS);
  }

  isDetailEmptyStateVisible() {
    return this.isVisible(EMPTY_DETAIL);
  }

  searchWithin(text) {
    this.fill(SEARCH_INPUT, text);
    return this;
  }
}

export default FavoritesPage;
