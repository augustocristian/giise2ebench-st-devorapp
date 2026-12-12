// Side menu drawer: theme and font-size toggles (BASE, S2-S4).
// Same two tests as the Selenium, Playwright and Puppeteer suites (TestSideMenu).
import { useTestUser } from "../../support/commands/users";
import SideMenuPage from "../../support/pages/SideMenuPage";

describe("Side Menu", () => {
  const user = useTestUser("sidemenu");
  let menu;

  beforeEach(() => {
    cy.loginAs(user);
    menu = new SideMenuPage().open();
  });

  it("SM-01 BASE and S2 - light theme sets data-theme='light', dark theme removes it; font M active by default", () => {
    // BASE: light theme, default font M
    menu.selectTheme("light").expectLightTheme();
    menu.expectFontSizeActive("M");

    // S2: dark theme
    menu.selectTheme("dark").expectDarkTheme();
  });

  it("SM-02 S3 and S4 - font sizes S and L are applied with the light theme", () => {
    menu.selectTheme("light");

    // S3: font S
    menu.selectFontSize("S").expectHtmlFontSize("S").expectFontSizeActive("S");

    // S4: font L
    menu.selectFontSize("L").expectHtmlFontSize("L").expectFontSizeActive("L");
  });
});
