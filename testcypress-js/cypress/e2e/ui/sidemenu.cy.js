// Side menu drawer: theme and font-size toggles (BASE, S2-S4).
// Same two tests as the Selenium, Playwright and Puppeteer suites (TestSideMenu).
import { useTestUser } from "../../support/commands/users";
import SideMenuPage from "../../support/pages/SideMenuPage";

describe("TestSideMenu", () => {
  const user = useTestUser("sidemenu");
  function loginAndOpenMenu() {
    cy.loginAs(user);
    return new SideMenuPage().open();
  }

  it("BASE and S2 - light theme sets data-theme='light', dark theme removes it; font M active by default", () => {
    // BASE: light theme, default font M
    const menu = loginAndOpenMenu().clickTheme("light");
    menu.isThemeActive("light").should("be.true");
    menu.isThemeActive("dark").should("be.false");
    menu.getHtmlDataTheme().should("eq", "light");
    menu.isFontSizeActive("M").should("be.true");

    // S2: dark theme
    menu.clickTheme("dark");
    menu.isThemeActive("dark").should("be.true");
    menu.isThemeActive("light").should("be.false");
    menu.getHtmlDataTheme().should("eq", "");
  });

  it("S3 and S4 - font sizes S and L are applied with the light theme", () => {
    const menu = loginAndOpenMenu().clickTheme("light");

    // S3: font S
    menu.clickFontSize("S");
    menu.getHtmlDataTheme().should("eq", "light");
    menu.isFontSizeActive("S").should("be.true");
    menu.isFontSizeActive("M").should("be.false");
    menu.getHtmlDataFontSize().should("eq", "S");

    // S4: font L
    menu.clickFontSize("L");
    menu.getHtmlDataTheme().should("eq", "light");
    menu.isFontSizeActive("L").should("be.true");
    menu.isFontSizeActive("M").should("be.false");
    menu.getHtmlDataFontSize().should("eq", "L");
  });
});
