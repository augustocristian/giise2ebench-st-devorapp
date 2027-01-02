// Mirrors Click.java (testselenium-java), without its JavaScript-click fallback.
export const Click = {
  /** Waits until the element (a Cypress query chain) is visible and enabled, then clicks it. */
  element(chain) {
    chain
      .should(($element) => {
        // Scrolled here, inside the retried assertion: a command in between would stop the chain from requerying.
        $element[0]?.scrollIntoView({ block: "nearest" });
        expect(Cypress.dom.isVisible($element), "element visible").to.be.true;
        expect($element.is(":disabled"), "element disabled").to.be.false;
      })
      .click();
  },
};
