// Rating modal (opened from the history page): which score combinations can be submitted.
// Base-Choice scenarios: BASE, S2-S14.
// Same three tests as the Selenium, Playwright and Puppeteer suites (TestRatingView).
import { useTestUser } from "../../support/commands/users";
import { api } from "../../support/commands/api";
import { PLACES } from "../../support/data/places";
import HistoryPage from "../../support/pages/HistoryPage";
import { TID } from "../../support/testids";

describe("Rating", () => {
  const user = useTestUser("rate");
  const page = new HistoryPage();
  const MAX = { quality: 5, price: 5, hygiene: 5, service: 5 };

  /** No rating yet and a history entry to rate, then the history page with the rating modal open. */
  function openRatingModalOnFreshState() {
    cy.apiLoginAs(user);
    api.ratings.remove(PLACES.A);
    api.history.add(PLACES.A);
    page.visit().openRatingModal();
  }

  beforeEach(() => {
    cy.apiLoginAs(user);
    cy.loginAs(user);
  });

  function expectSubmitted() {
    page.submitRating();
    cy.tid(TID.shared.toastSuccess).should("be.visible");
  }

  it("RT-01 Save a rating with all aspects at maximum and a comment (BASE)", () => {
    openRatingModalOnFreshState();
    page.fillRating(MAX, "Excelente servicio y comida deliciosa").expectRatingSubmitEnabled();
    expectSubmitted();
  });

  it("RT-02 Submit is disabled with 0 stars in any aspect (S2, S5, S8, S11) and an empty comment is accepted (S14)", () => {
    // S2: quality = 0
    openRatingModalOnFreshState();
    page.fillRating({ ...MAX, quality: 0 }, "Comentario").expectRatingSubmitDisabled();

    // S5: price = 0
    openRatingModalOnFreshState();
    page.fillRating({ ...MAX, price: 0 }, "Comentario").expectRatingSubmitDisabled();

    // S8: hygiene = 0
    openRatingModalOnFreshState();
    page.fillRating({ ...MAX, hygiene: 0 }, "Comentario").expectRatingSubmitDisabled();

    // S11: service = 0
    openRatingModalOnFreshState();
    page.fillRating({ ...MAX, service: 0 }, "Comentario").expectRatingSubmitDisabled();

    // S14: empty comment is accepted
    openRatingModalOnFreshState();
    page.fillRating(MAX, "").expectRatingSubmitEnabled();
    expectSubmitted();
  });

  it("RT-03 Save ratings with varying quality, price, hygiene and service (S3, S4, S6, S7, S9, S10, S12, S13)", () => {
    // S3 and S7: quality = 1, price = 3 (rest at base = 5)
    openRatingModalOnFreshState();
    page.fillRating({ ...MAX, quality: 1, price: 3 }, "Comentario").expectRatingSubmitEnabled();
    expectSubmitted();

    // S4 and S6: quality = 3, price = 1
    openRatingModalOnFreshState();
    page.fillRating({ ...MAX, quality: 3, price: 1 }, "Comentario").expectRatingSubmitEnabled();
    expectSubmitted();

    // S9 and S13: hygiene = 1, service = 3
    openRatingModalOnFreshState();
    page.fillRating({ ...MAX, hygiene: 1, service: 3 }, "Comentario").expectRatingSubmitEnabled();
    expectSubmitted();

    // S10 and S12: hygiene = 3, service = 1
    openRatingModalOnFreshState();
    page.fillRating({ ...MAX, hygiene: 3, service: 1 }, "Comentario").expectRatingSubmitEnabled();
    expectSubmitted();
  });
});
