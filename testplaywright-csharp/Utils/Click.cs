using Microsoft.Playwright;

namespace DevorApp.E2ETests.Utils;

/// <summary>Mirrors <c>Click.java</c> (testselenium-java), without its JavaScript-click fallback.</summary>
public static class Click
{
    /// <summary>Waits until the element is visible and enabled, then clicks it.</summary>
    public static async Task ElementAsync(Waiter waiter, ILocator element)
    {
        await waiter.WaitUntilAsync(
            async () => await element.IsVisibleAsync() && await element.IsEnabledAsync(),
            $"Element not clickable: {element}");
        await element.ClickAsync();
    }
}
