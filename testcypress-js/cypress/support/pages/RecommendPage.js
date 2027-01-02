import BasePage from "./BasePage";
import { TID, TestId } from "../testids";
import { Waiter } from "../utils/Waiter";

const R = TID.recommend;
const CATEGORY_INPUT = TestId.of(R.cuisineInput);
const SEARCH_BTN = TestId.of(R.submit);
const LOC_PREF_RADIO = TestId.of(R.locationPreferred);
const LOC_OTHER_RADIO = TestId.of(R.locationCustom);
const LOC_OTHER_INPUT = TestId.of(R.locationInput);
const NO_PRICE_CHECK = TestId.of(R.includeNoPrice);
const OPEN_NOW_CHECK = TestId.of(R.openNow);
const RESULT_CARDS = TestId.of(R.resultCard);
const RESULTS_TITLE = TestId.of(R.resultsTitle);
const ERROR_MSG = TestId.of(R.error);
// A finished search either collapses the form (no submit button left) or shows an error.
const SEARCH_SETTLED = `${TestId.of(R.form)}:not(:has(${SEARCH_BTN})), ${ERROR_MSG}`;

class RecommendPage extends BasePage {
  constructor() {
    super();
    Waiter.waitForRecommendPage();
  }

  /**
   * Types `query` in the cuisine input and picks the option of `tagId`. Unlike a real click, the one of
   * Cypress also submits the form, so this waits for that search and reopens the collapsed filters.
   */
  addCategory(query, tagId) {
    const option = TestId.of(R.cuisineOption(tagId));
    this.click(CATEGORY_INPUT);
    this.fill(CATEGORY_INPUT, query);
    Waiter.waitForVisible(option, `Cuisine option '${tagId}' did not appear`);
    this.click(option);
    this.#waitForSearchSettled();
    this.click(TestId.of(R.editFilters));
    return this;
  }

  /** `level`: 1 (cheapest) to 4. */
  clickPrice(level) {
    this.click(TestId.ofIndexed("price", level));
    return this;
  }

  setIncludeNoPrice(checked) {
    return this.#setCheckbox(NO_PRICE_CHECK, checked);
  }

  setOpenNow(checked) {
    return this.#setCheckbox(OPEN_NOW_CHECK, checked);
  }

  #setCheckbox(selector, checked) {
    cy.get(selector).then(($box) => {
      if ($box.is(":checked") !== checked) cy.wrap($box).click();
    });
    return this;
  }

  selectPreferredLocation() {
    this.click(LOC_PREF_RADIO);
    return this;
  }

  selectOtherLocation(location) {
    this.click(LOC_OTHER_RADIO);
    this.fill(LOC_OTHER_INPUT, location);
    return this;
  }

  /** Submits and waits until the search has finished, with results or with an error. */
  search() {
    this.click(SEARCH_BTN);
    this.#waitForSearchSettled();
    return this;
  }

  #waitForSearchSettled() {
    Waiter.waitUntil((doc) => Cypress.$(doc).find(SEARCH_SETTLED).length > 0, "Search did not finish");
  }

  getResultCount() {
    return cy.countOf(RESULT_CARDS);
  }

  isResultsTitleVisible() {
    return this.isVisible(RESULTS_TITLE);
  }

  getErrorMessage() {
    return this.textOf(ERROR_MSG);
  }

  hasErrorMessage() {
    return this.isVisible(ERROR_MSG);
  }
}

export default RecommendPage;
