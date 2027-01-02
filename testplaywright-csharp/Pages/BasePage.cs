using Microsoft.Playwright;
using DevorApp.E2ETests.Common;
using DevorApp.E2ETests.Utils;

namespace DevorApp.E2ETests.Pages;

/// <summary>
/// Base class for the page objects. Locator actions already auto-wait, so pages call them directly.
/// </summary>
public abstract class BasePage
{
    protected readonly IPage Page;

    protected readonly Waiter Waiter;

    protected BasePage(IPage page)
    {
        Page = page;
        Waiter = new Waiter(page);
    }

    /// <summary>Page-specific readiness wait. Constructors cannot be async, so each page exposes a
    /// <c>CreateAsync</c> factory that calls <see cref="InitAsync{T}"/>.</summary>
    protected virtual Task WaitReadyAsync() => Task.CompletedTask;

    protected static async Task<T> InitAsync<T>(T instance) where T : BasePage
    {
        await instance.WaitReadyAsync();
        return instance;
    }

    /// <summary>Locator for a <c>data-testid</c> value.</summary>
    protected ILocator ByTestId(string id) => Page.Locator(TestId.Of(id));

    protected static Task FillAsync(ILocator locator, string text) => locator.FillAsync(text);

    protected Task ClickAsync(ILocator locator) => Click.ElementAsync(Waiter, locator);

    protected static Task<bool> IsVisibleAsync(ILocator locator) => locator.First.IsVisibleAsync();

    /// <summary>Text of the first match, or "" when there is none.</summary>
    protected static async Task<string> TextOfAsync(ILocator locator) =>
        await locator.CountAsync() == 0 ? "" : (await locator.First.TextContentAsync() ?? "");

    protected Task WaitHiddenAsync(ILocator locator, string errorMessage) =>
        Waiter.WaitUntilAsync(async () => !await IsVisibleAsync(locator), errorMessage);
}
