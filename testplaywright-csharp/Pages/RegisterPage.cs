using Microsoft.Playwright;

namespace DevorApp.E2ETests.Pages;

/// <summary>
/// Page object for /register, covering both steps: step 1 (email, username, password, first and last
/// name) and step 2 (location and final submit). Ready once the email field is visible.
/// </summary>
public class RegisterPage : BasePage
{
    private ILocator Email => ByTestId("register-email");
    private ILocator Username => ByTestId("register-username");
    private ILocator Password => ByTestId("register-password");
    private ILocator FirstName => ByTestId("register-first-name");
    private ILocator LastName => ByTestId("register-last-name");
    private ILocator ContinueBtn => ByTestId("register-continue");

    private ILocator GpsBtn => ByTestId("register-gps");
    private ILocator Location => ByTestId("register-location");
    private ILocator SubmitBtn => ByTestId("register-submit");
    private ILocator BackBtn => ByTestId("register-back");

    private ILocator Step1 => ByTestId("register-step1");
    private ILocator StepLabel => ByTestId("register-step-label");
    private ILocator StepError => ByTestId("register-step-error");
    private ILocator ErrorMsg => ByTestId("register-message-error");
    private ILocator EmailError => ByTestId("register-email-error");
    private ILocator UserError => ByTestId("register-username-error");
    private ILocator VerifyMsg => ByTestId("register-verify-title");
    private ILocator LocName => ByTestId("register-location-name");

    private RegisterPage(IPage page) : base(page)
    {
    }

    public static Task<RegisterPage> CreateAsync(IPage page) => InitAsync(new RegisterPage(page));

    protected override Task WaitReadyAsync() => Waiter.WaitForRegisterPageAsync();

    public async Task<RegisterPage> EnterEmailAsync(string email)
    {
        await FillAsync(Email, email);
        return this;
    }

    public async Task<RegisterPage> EnterUsernameAsync(string username)
    {
        await FillAsync(Username, username);
        return this;
    }

    public async Task<RegisterPage> EnterPasswordAsync(string password)
    {
        await FillAsync(Password, password);
        return this;
    }

    public async Task<RegisterPage> EnterFirstNameAsync(string firstName)
    {
        await FillAsync(FirstName, firstName);
        return this;
    }

    public async Task<RegisterPage> EnterLastNameAsync(string lastName)
    {
        await FillAsync(LastName, lastName);
        return this;
    }

    public async Task<RegisterPage> ClickContinueAsync()
    {
        await ClickAsync(ContinueBtn);
        return this;
    }

    public async Task<RegisterPage> ClickUseGpsAsync()
    {
        await ClickAsync(GpsBtn);
        return this;
    }

    /// <summary>Types a location without picking it from the autocomplete dropdown.</summary>
    public async Task<RegisterPage> EnterLocationAsync(string location)
    {
        await FillAsync(Location, location);
        return this;
    }

    public async Task<RegisterPage> ClickSubmitAsync()
    {
        await ClickAsync(SubmitBtn);
        return this;
    }

    public async Task<RegisterPage> ClickBackAsync()
    {
        await ClickAsync(BackBtn);
        return this;
    }

    public async Task<RegisterPage> WaitForStep2Async()
    {
        await Waiter.WaitUntilAsync(IsOnStep2Async, "Register page did not advance to step 2");
        return this;
    }

    /// <summary>Step 1 validation banner, or else the API / step 2 error message.</summary>
    public async Task<string> GetErrorMessageAsync()
    {
        var step = await TextOfAsync(StepError);
        return step.Length == 0 ? await TextOfAsync(ErrorMsg) : step;
    }

    public Task<string> GetEmailErrorAsync() => TextOfAsync(EmailError);
    public Task<string> GetUsernameErrorAsync() => TextOfAsync(UserError);
    public async Task<bool> IsOnStep1Async() => (await TextOfAsync(StepLabel)).Contains("Paso 1 de 2");
    public async Task<bool> IsOnStep2Async() => (await TextOfAsync(StepLabel)).Contains("Paso 2 de 2");
    public Task<bool> IsVerifyEmailVisibleAsync() => IsVisibleAsync(VerifyMsg);
    public Task<string> GetDetectedLocationTextAsync() => TextOfAsync(LocName);
    public Task<bool> IsLoadedAsync() => IsVisibleAsync(Step1);
}
