// Rating modal (opened from the history page): which score combinations can be submitted.
// Base-Choice scenarios: BASE, S2-S14.
// Same three tests as the Selenium, Playwright and Puppeteer suites (TestRatingView).
import { useTestUser } from "../../support/commands/users";
import { api } from "../../support/commands/api";
import { PLACES } from "../../support/data/places";
import HistoryPage from "../../support/pages/HistoryPage";
import { TID, TestId } from "../../support/testids";
import { Waiter } from "../../support/utils/Waiter";

describe("TestRatingView", () => {
  const user = useTestUser("rate");
  const MAX = { quality: 5, price: 5, hygiene: 5, service: 5 };
  const MODAL = TestId.of(TID.rating.modal);
  const SUBMIT = TestId.of(TID.rating.submit);

  /** No rating yet and a history entry to rate. */
  function ensureHistoryEntry() {
    cy.apiLoginAs(user);
    api.ratings.remove(PLACES.A);
    api.history.addHistory(PLACES.A);
  }

  function reloadHistory() {
    cy.visit("/history");
    return new HistoryPage();
  }

  function loginAndGoToHistory() {
    cy.loginAs(user);
    return reloadHistory();
  }

  function openRatingModal(page) {
    page.openCardMenu(0).chooseMenuAction("rate");
    Waiter.waitForVisible(MODAL, "Rating modal did not open", 10000);
    return page;
  }

  function selectStars(aspect, stars) {
    if (stars > 0) cy.get(TestId.of(TID.rating.star(aspect, stars))).click();
  }

  const isSubmitEnabled = () => cy.isEnabled(SUBMIT);

  function fillRatings({ quality, price, hygiene, service }, comment) {
    selectStars("quality", quality);
    selectStars("price", price);
    selectStars("hygiene", hygiene);
    selectStars("service", service);
    cy.get(TestId.of(TID.rating.comment)).fill(comment);
  }

  function submitRatingAndVerifySuccess() {
    cy.get(SUBMIT).click();
    cy.get(MODAL, { timeout: 10000 }).should("not.exist");
    Waiter.waitForToast("success");
  }

  beforeEach(ensureHistoryEntry);

  it("Save a rating with all aspects at maximum and a comment (BASE)", () => {
    openRatingModal(loginAndGoToHistory());
    fillRatings(MAX, "Excelente servicio y comida deliciosa");
    isSubmitEnabled().should("be.true");
    submitRatingAndVerifySuccess();
  });

  it("Submit is disabled with 0 stars in any aspect (S2, S5, S8, S11) and an empty comment is accepted (S14)", () => {
    // S2: quality = 0
    openRatingModal(loginAndGoToHistory());
    fillRatings({ ...MAX, quality: 0 }, "Comentario");
    isSubmitEnabled().should("be.false");

    // S5: price = 0
    openRatingModal(reloadHistory());
    fillRatings({ ...MAX, price: 0 }, "Comentario");
    isSubmitEnabled().should("be.false");

    // S8: hygiene = 0
    openRatingModal(reloadHistory());
    fillRatings({ ...MAX, hygiene: 0 }, "Comentario");
    isSubmitEnabled().should("be.false");

    // S11: service = 0
    openRatingModal(reloadHistory());
    fillRatings({ ...MAX, service: 0 }, "Comentario");
    isSubmitEnabled().should("be.false");

    // S14: empty comment is accepted
    openRatingModal(reloadHistory());
    fillRatings(MAX, "");
    isSubmitEnabled().should("be.true");
    submitRatingAndVerifySuccess();
  });

  it("Save ratings with varying quality, price, hygiene and service (S3, S4, S6, S7, S9, S10, S12, S13)", () => {
    // S3 and S7: quality = 1, price = 3 (rest at base = 5)
    openRatingModal(loginAndGoToHistory());
    fillRatings({ ...MAX, quality: 1, price: 3 }, "Comentario");
    isSubmitEnabled().should("be.true");
    submitRatingAndVerifySuccess();

    // S4 and S6: quality = 3, price = 1
    ensureHistoryEntry();
    openRatingModal(reloadHistory());
    fillRatings({ ...MAX, quality: 3, price: 1 }, "Comentario");
    isSubmitEnabled().should("be.true");
    submitRatingAndVerifySuccess();

    // S9 and S13: hygiene = 1, service = 3
    ensureHistoryEntry();
    openRatingModal(reloadHistory());
    fillRatings({ ...MAX, hygiene: 1, service: 3 }, "Comentario");
    isSubmitEnabled().should("be.true");
    submitRatingAndVerifySuccess();

    // S10 and S12: hygiene = 3, service = 1
    ensureHistoryEntry();
    openRatingModal(reloadHistory());
    fillRatings({ ...MAX, hygiene: 3, service: 1 }, "Comentario");
    isSubmitEnabled().should("be.true");
    submitRatingAndVerifySuccess();
  });
});
