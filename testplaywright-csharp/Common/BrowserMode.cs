using NUnit.Framework;

/// <summary>
/// The browser is visible unless <c>HEADLESS=true</c>. Microsoft.Playwright.NUnit is headless unless
/// <c>HEADED=1</c>, so it is set here, once, for the whole assembly (no namespace on purpose).
/// </summary>
[SetUpFixture]
public sealed class BrowserMode
{
    [OneTimeSetUp]
    public void Apply()
    {
        var headless = string.Equals(Environment.GetEnvironmentVariable("HEADLESS"), "true", StringComparison.OrdinalIgnoreCase);
        Environment.SetEnvironmentVariable("HEADED", headless ? "0" : "1");
    }
}
