import BasePage from "./BasePage";
import HomePage from "./HomePage";
import RegisterPage from "./RegisterPage";
import { TID, TestId } from "../testids";
import { Waiter } from "../utils/Waiter";

const IDENTIFIER = TestId.of(TID.login.identifier);
const PASSWORD = TestId.of(TID.login.password);
const SUBMIT = TestId.of(TID.login.submit);
const GOOGLE_BTN = TestId.of(TID.login.google);
const REGISTER_LINK = TestId.of(TID.login.registerLink);
const ERROR_MSG = TestId.of(TID.login.messageError);

class LoginPage extends BasePage {
  constructor() {
    super();
    Waiter.waitForLoginPage();
  }

  enterIdentifier(identifier) {
    this.fill(IDENTIFIER, identifier);
    return this;
  }

  enterPassword(password) {
    this.fill(PASSWORD, password);
    return this;
  }

  /** Submits the form and waits for the home page. */
  submitLogin() {
    this.click(SUBMIT);
    return new HomePage();
  }

  /** Submits the form expecting a failure and waits for the error message. */
  submitLoginExpectingFailure() {
    this.click(SUBMIT);
    Waiter.waitForLoginError();
    return this;
  }

  goToRegister() {
    this.click(REGISTER_LINK);
    return new RegisterPage();
  }

  clickGoogleLogin() {
    this.click(GOOGLE_BTN);
    return new HomePage();
  }

  hasErrorMessage() {
    return this.isVisible(ERROR_MSG);
  }
}

export default LoginPage;
