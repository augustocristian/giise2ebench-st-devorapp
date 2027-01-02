using Microsoft.Playwright;
using DevorApp.E2ETests.Common;

namespace DevorApp.E2ETests.Pages;

/// <summary>
/// Page object for /history. Visited restaurants are grouped by month; each group header expands or
/// collapses its cards (only the most recent group starts expanded).
/// </summary>
public class HistoryPage : BasePage
{
    private ILocator GroupTitles => ByTestId("history-group-title");
    private ILocator GroupHeaders => ByTestId("history-group-header");
    private ILocator Cards => ByTestId("restaurant-card");
    private ILocator SearchInput => ByTestId("history-search");
    private ILocator Loading => ByTestId("history-loading");

    private HistoryPage(IPage page) : base(page)
    {
    }

    public static Task<HistoryPage> CreateAsync(IPage page) => InitAsync(new HistoryPage(page));

    protected override async Task WaitReadyAsync()
    {
        await Waiter.WaitForHistoryPageAsync();
        await WaitHiddenAsync(Loading, "History loading spinner did not disappear");
    }

    public Task<int> GetGroupCountAsync() => GroupTitles.CountAsync();

    public async Task<string> GetGroupTitleAtAsync(int index)
    {
        var count = await GroupTitles.CountAsync();
        return index < count ? (await GroupTitles.Nth(index).TextContentAsync() ?? "") : "";
    }

    public async Task<bool> IsGroupVisibleAsync(string text) =>
        await GroupTitles.Filter(new LocatorFilterOptions { HasText = text }).CountAsync() > 0;

    /// <summary>Expands or collapses the group whose header contains <paramref name="monthText"/>
    /// (e.g. "MAYO 2026").</summary>
    public async Task<HistoryPage> ToggleGroupAsync(string monthText)
    {
        var header = GroupHeaders.Filter(new LocatorFilterOptions { HasText = monthText });
        await Waiter.WaitUntilAsync(async () => await header.CountAsync() > 0, $"Group header not found: {monthText}");
        await ClickAsync(header.First);
        return this;
    }

    public Task<int> GetCardCountAsync() => Cards.CountAsync();

    public async Task<string> GetCardNameAtAsync(int index)
    {
        var count = await Cards.CountAsync();
        if (index >= count) return "";
        return await TextOfAsync(Cards.Nth(index).Locator(TestId.Of("restaurant-card-name")));
    }

    /// <summary>Opens the three-dot menu of the card at <paramref name="index"/>.</summary>
    public async Task<HistoryPage> OpenCardMenuAsync(int index)
    {
        var count = await Cards.CountAsync();
        if (index >= count) throw new ElementNotFoundException($"Card at index {index} not found");
        await ClickAsync(Cards.Nth(index).Locator(TestId.Of("history-card-menu")));
        return this;
    }

    /// <summary>Clicks an entry of the open card menu: details, rechoose, favorite, rate or delete.</summary>
    public async Task<HistoryPage> ChooseMenuActionAsync(string action)
    {
        await ClickAsync(ByTestId($"history-menu-{action}"));
        return this;
    }

    public async Task<HistoryPage> SearchAsync(string query)
    {
        await FillAsync(SearchInput, query);
        return this;
    }
}
