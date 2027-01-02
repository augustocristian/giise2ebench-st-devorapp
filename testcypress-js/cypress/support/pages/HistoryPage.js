import BasePage from "./BasePage";
import { TID, TestId } from "../testids";
import { Click } from "../utils/Click";
import { Waiter } from "../utils/Waiter";

const H = TID.history;
const GROUP_TITLES = TestId.of(H.groupTitle);
const GROUP_HEADERS = TestId.of(H.groupHeader);
const CARDS = TestId.of(TID.shared.restaurantCard);
const CARD_NAME = TestId.of(TID.shared.restaurantCardName);
const CARD_MENU = TestId.of(H.cardMenu);
const SEARCH_INPUT = TestId.of(H.search);
const LOADING = TestId.of(H.loading);

// Entries are grouped by month; only the most recent group starts expanded.
class HistoryPage extends BasePage {
  constructor() {
    super();
    Waiter.waitForHistoryPage();
    cy.get(LOADING).should("not.exist");
  }

  getGroupCount() {
    return cy.countOf(GROUP_TITLES);
  }

  getGroupTitleAt(index) {
    return cy.get(GROUP_TITLES).eq(index).invoke("text");
  }

  isGroupVisible(text) {
    return cy.isPresent(`${GROUP_TITLES}:contains("${text}")`);
  }

  /** Expands/collapses the group whose header contains `monthText` (e.g. "JUNIO 2026"). */
  toggleGroup(monthText) {
    Click.element(cy.contains(GROUP_HEADERS, monthText));
    return this;
  }

  getCardCount() {
    return cy.countOf(CARDS);
  }

  getCardNameAt(index) {
    return cy.get(CARDS).eq(index).find(CARD_NAME).invoke("text");
  }

  openCardMenu(index) {
    Click.element(cy.get(CARDS).eq(index).find(CARD_MENU));
    return this;
  }

  /** `action`: details, rechoose, favorite, rate or delete. */
  chooseMenuAction(action) {
    this.click(TestId.of(`history-menu-${action}`));
    return this;
  }

  search(query) {
    this.fill(SEARCH_INPUT, query);
    return this;
  }
}

export default HistoryPage;
