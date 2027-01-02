// Retryable reads behind the getters of the page objects, so that specs can assert on them with `should`.
const query = (name, read) => {
  Cypress.Commands.addQuery(name, function (selector, ...args) {
    const get = cy.now("get", selector, { log: false });
    return () => read(get(), ...args);
  });
};

query("countOf", ($el) => $el.length);
query("isPresent", ($el) => $el.length > 0);
query("isEnabled", ($el) => $el.length > 0 && !$el.is(":disabled"));
/** Text of the first match, or "" when there is none. */
query("textOf", ($el) => $el.first().text());
query("lastTextOf", ($el) => $el.last().text());
query("attrOf", ($el, name) => $el.attr(name) ?? "");
query("hasClassOf", ($el, name) => $el.hasClass(name));
query("hasText", ($el, text) => $el.first().text().includes(text));
