import BasePage from "./BasePage";
import { TID, TestId } from "../testids";
import { Waiter } from "../utils/Waiter";

const TOP_BAR = TestId.of(TID.shared.topbar);

class HomePage extends BasePage {
  constructor() {
    super();
    Waiter.waitForHomePage();
    Waiter.waitForTopBar();
  }

  isTopBarVisible() {
    return this.isVisible(TOP_BAR);
  }

  getCurrentUrl() {
    return cy.url();
  }
}

export default HomePage;
