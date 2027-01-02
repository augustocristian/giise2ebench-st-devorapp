import BasePage from "./BasePage";
import { TID, TestId } from "../testids";
import { Waiter } from "../utils/Waiter";

const M = TID.sideMenu;
const HAMBURGER = TestId.of(M.open);
const DRAWER = TestId.of(M.drawer);
const HTML_TAG = "html";

class SideMenuPage extends BasePage {
  open() {
    this.click(HAMBURGER);
    Waiter.waitForSideMenuDrawer();
    return this;
  }

  isOpen() {
    return this.isVisible(DRAWER);
  }

  /** `entry`: home, recommend, favorites, saved, history or ratings. */
  goTo(entry) {
    this.click(TestId.of(M.entry(entry)));
    return this;
  }

  clickTheme(theme) {
    this.click(TestId.of(M.theme(theme)));
    return this;
  }

  isThemeActive(theme) {
    return cy.hasClassOf(TestId.of(M.theme(theme)), "active");
  }

  getHtmlDataTheme() {
    return cy.attrOf(HTML_TAG, "data-theme");
  }

  clickFontSize(size) {
    this.click(TestId.of(M.fontSize(size)));
    return this;
  }

  isFontSizeActive(size) {
    return cy.hasClassOf(TestId.of(M.fontSize(size)), "active");
  }

  getHtmlDataFontSize() {
    return cy.attrOf(HTML_TAG, "data-font-size");
  }
}

export default SideMenuPage;
