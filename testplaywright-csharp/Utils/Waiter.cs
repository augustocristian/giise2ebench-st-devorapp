using System.Diagnostics;
using DevorApp.E2ETests.Common;
using Microsoft.Playwright;

namespace DevorApp.E2ETests.Utils;

/// <summary>
/// Explicit waits, mirroring <c>Waiter.java</c> (testselenium-java): same names, conditions, timeout
/// and polling. Each <c>WaitFor*</c> is the readiness condition of one page object.
/// </summary>
public class Waiter
{
    private const int WaitSeconds = 20;
    private const int PollMilliseconds = 500;

    private readonly IPage _page;

    public Waiter(IPage page)
    {
        _page = page;
    }

    /// <summary>Waits for the condition; on timeout throws a TimeoutException carrying
    /// <paramref name="errorMessage"/>.</summary>
    [System.Diagnostics.CodeAnalysis.SuppressMessage("Performance", "CA1822",
        Justification = "Instance method, as in the Waiter of the Java suite")]
    public async Task WaitUntilAsync(Func<Task<bool>> condition, string errorMessage, int seconds = WaitSeconds)
    {
        var clock = Stopwatch.StartNew();
        while (!await condition())
        {
            if (clock.Elapsed > TimeSpan.FromSeconds(seconds))
                throw new TimeoutException($"{errorMessage} (timed out after {seconds}s)");
            await Task.Delay(PollMilliseconds);
        }
    }

    public Task WaitForVisibleAsync(string selector, string errorMessage, int seconds = WaitSeconds) =>
        WaitUntilAsync(() => _page.Locator(selector).First.IsVisibleAsync(), errorMessage, seconds);

    public Task WaitForLoginPageAsync() =>
        WaitForVisibleAsync(TestId.Of("login-form"), "Login page did not load");

    public Task WaitForHomePageAsync() =>
        WaitUntilAsync(() => Task.FromResult(_page.Url.Contains("/home")), "Home page did not load after login");

    public Task WaitForRegisterPageAsync() =>
        WaitForVisibleAsync(TestId.Of("register-email"), "Register page did not load");

    public Task WaitForLoginErrorAsync() =>
        WaitForVisibleAsync(TestId.Of("login-message-error"), "Login error message did not appear");

    public Task WaitForTopBarAsync() =>
        WaitForVisibleAsync(TestId.Of("topbar"), "Top navigation bar did not appear");

    public Task WaitForFavoritesPageAsync() =>
        WaitForVisibleAsync($"{TestId.Of("favorites-list-card")}, {TestId.Of("favorites-empty")}",
            "Favorites page did not load");

    public Task WaitForHistoryPageAsync() =>
        WaitForVisibleAsync($"{TestId.Of("history-group-title")}, {TestId.Of("history-search")}",
            "History page did not load");

    public async Task WaitForRecommendPageAsync()
    {
        await WaitForVisibleAsync(TestId.Of("recommend-submit"), "Recommend page did not load");
        var preferredName = TestId.Of("recommend-preferred-location-name");
        await WaitForVisibleAsync(preferredName, "Preferred location label did not appear");
        await WaitUntilAsync(
            async () => !(await _page.Locator(preferredName).TextContentAsync() ?? "").Contains("Desconocida"),
            "Preferred location did not load in time (remained 'Desconocida')");
    }

    public Task WaitForProfilePageAsync() =>
        WaitForVisibleAsync(TestId.Of("profile-card-personal"), "Profile page did not load");

    public Task WaitForSideMenuDrawerAsync() =>
        WaitForVisibleAsync(TestId.Of("side-menu-drawer"), "Side menu drawer did not open");

    /// <param name="type">success, error, info or warning.</param>
    public Task WaitForToastAsync(string type) =>
        WaitForVisibleAsync(TestId.Of($"toast-{type}"), $"Toast of type '{type}' did not appear");
}
