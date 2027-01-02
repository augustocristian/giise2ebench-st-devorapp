import { Click } from "../utils/Click";

/** Base class of the page objects, mirroring BasePage.java. Arguments are CSS selectors. */
class BasePage {
  fill(selector, text) {
    cy.get(selector).fill(text);
  }

  click(selector) {
    Click.element(cy.get(selector));
  }

  isVisible(selector) {
    return cy.isPresent(selector);
  }

  textOf(selector) {
    return cy.textOf(selector);
  }
}

export default BasePage;
