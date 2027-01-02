using Microsoft.Playwright;
using DevorApp.E2ETests.Common;

namespace DevorApp.E2ETests.Pages;

/// <summary>
/// Page object for /recommend-restaurants: the search form (cuisines, price levels, toggles,
/// location) and the results panel. Ready once the preferred location name has loaded.
/// </summary>
public class RecommendPage : BasePage
{
    private ILocator CategoryInput => ByTestId("recommend-cuisine-input");
    private ILocator SearchBtn => ByTestId("recommend-submit");
    private ILocator LocPrefRadio => ByTestId("recommend-location-preferred");
    private ILocator LocOtherRadio => ByTestId("recommend-location-custom");
    private ILocator LocOtherInput => ByTestId("recommend-location-input");
    private ILocator NoPriceCheck => ByTestId("recommend-include-no-price");
    private ILocator OpenNowCheck => ByTestId("recommend-open-now");

    private ILocator ResultCards => ByTestId("recommend-result-card");
    private ILocator ResultsTitle => ByTestId("recommend-results-title");
    private ILocator ErrorMsg => ByTestId("recommend-error");

    // A finished search either collapses the form (no submit button left) or shows an error
    private ILocator SearchSettled => Page.Locator(
        "[data-testid='recommend-form']:not(:has([data-testid='recommend-submit'])), [data-testid='recommend-error']");

    private RecommendPage(IPage page) : base(page)
    {
    }

    public static Task<RecommendPage> CreateAsync(IPage page) => InitAsync(new RecommendPage(page));

    protected override Task WaitReadyAsync() => Waiter.WaitForRecommendPageAsync();

    /// <summary>Types <paramref name="query"/> in the cuisine input and picks the dropdown option for
    /// <paramref name="tagId"/> (id from the frontend tags.json, e.g. mexican_restaurant).</summary>
    public async Task<RecommendPage> AddCategoryAsync(string query, string tagId)
    {
        await ClickAsync(CategoryInput);
        await FillAsync(CategoryInput, query);

        var option = TestId.Of($"cuisine-option-{tagId}");
        await Waiter.WaitForVisibleAsync(option, $"Cuisine option '{tagId}' did not appear");
        await ClickAsync(Page.Locator(option));
        return this;
    }

    /// <param name="level">1 (cheapest) to 4.</param>
    public async Task<RecommendPage> ClickPriceAsync(int level)
    {
        await ClickAsync(Page.Locator(TestId.OfIndexed("price", level)));
        return this;
    }

    public async Task<RecommendPage> SetIncludeNoPriceAsync(bool checkedState)
    {
        if (await NoPriceCheck.IsCheckedAsync() != checkedState) await NoPriceCheck.ClickAsync();
        return this;
    }

    public async Task<RecommendPage> SetOpenNowAsync(bool checkedState)
    {
        if (await OpenNowCheck.IsCheckedAsync() != checkedState) await OpenNowCheck.ClickAsync();
        return this;
    }

    public async Task<RecommendPage> SelectPreferredLocationAsync()
    {
        await ClickAsync(LocPrefRadio);
        return this;
    }

    /// <summary>Selects the "other location" option and types a location.</summary>
    public async Task<RecommendPage> SelectOtherLocationAsync(string location)
    {
        await ClickAsync(LocOtherRadio);
        await FillAsync(LocOtherInput, location);
        return this;
    }

    /// <summary>Submits and waits until the search has finished, with results or with an error.</summary>
    public async Task<RecommendPage> SearchAsync()
    {
        await ClickAsync(SearchBtn);
        await Waiter.WaitUntilAsync(async () => await SearchSettled.CountAsync() > 0, "Search did not finish");
        return this;
    }

    public Task<int> GetResultCountAsync() => ResultCards.CountAsync();

    public Task<bool> IsResultsTitleVisibleAsync() => ResultsTitle.IsVisibleAsync();

    public Task<string> GetErrorMessageAsync() => TextOfAsync(ErrorMsg);

    public Task<bool> HasErrorMessageAsync() => ErrorMsg.IsVisibleAsync();
}
