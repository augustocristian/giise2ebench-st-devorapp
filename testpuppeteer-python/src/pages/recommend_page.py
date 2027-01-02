"""Page object for /recommend-restaurants: the search form (cuisines, price
levels, toggles, location) and the results panel. Ready once the preferred
location name has loaded."""
from typing import Self

from src.browser import TestId
from src.pages.base_page import BasePage


class RecommendPage(BasePage):
    CATEGORY_INPUT = TestId.of("recommend-cuisine-input")
    SEARCH_BTN = TestId.of("recommend-submit")
    LOC_PREF_RADIO = TestId.of("recommend-location-preferred")
    LOC_OTHER_RADIO = TestId.of("recommend-location-custom")
    LOC_OTHER_INPUT = TestId.of("recommend-location-input")
    NO_PRICE_CHECK = TestId.of("recommend-include-no-price")
    OPEN_NOW_CHECK = TestId.of("recommend-open-now")

    RESULT_CARDS = TestId.of("recommend-result-card")
    RESULTS_TITLE = TestId.of("recommend-results-title")
    ERROR_MSG = TestId.of("recommend-error")
    # A finished search either collapses the form (no submit button left) or shows an error
    SEARCH_SETTLED = (
        "[data-testid='recommend-form']:not(:has([data-testid='recommend-submit'])), "
        "[data-testid='recommend-error']"
    )

    async def _wait_ready(self) -> None:
        await self.waiter.wait_for_recommend_page()

    async def add_category(self, query: str, tag_id: str) -> Self:
        """Types ``query`` in the cuisine input and picks the dropdown option for
        ``tag_id`` (id from the frontend tags.json, e.g. mexican_restaurant)."""
        await self.click(self.CATEGORY_INPUT)
        await self.fill(self.CATEGORY_INPUT, query)
        option = TestId.of(f"cuisine-option-{tag_id}")
        await self.waiter.wait_for_visible(option, f"Cuisine option '{tag_id}' did not appear")
        await self.click(option)
        return self

    async def click_price(self, level: int) -> Self:
        """Clicks a price level, 1 (cheapest) to 4."""
        await self.click(TestId.of_indexed("price", level))
        return self

    async def set_include_no_price(self, checked: bool) -> Self:
        await self._set_checked(self.NO_PRICE_CHECK, checked)
        return self

    async def set_open_now(self, checked: bool) -> Self:
        await self._set_checked(self.OPEN_NOW_CHECK, checked)
        return self

    async def _set_checked(self, selector: str, checked: bool) -> None:
        checkbox = self.locator(selector)
        if await checkbox.property("checked") != checked:
            await checkbox.click()

    async def select_preferred_location(self) -> Self:
        await self.click(self.LOC_PREF_RADIO)
        return self

    async def select_other_location(self, location: str) -> Self:
        """Selects the "other location" option and types a location."""
        await self.click(self.LOC_OTHER_RADIO)
        await self.fill(self.LOC_OTHER_INPUT, location)
        return self

    async def search(self) -> Self:
        """Submits and waits until the search has finished, with results or with an error."""
        await self.click(self.SEARCH_BTN)

        async def settled() -> bool:
            return await self.locator(self.SEARCH_SETTLED).count() > 0

        await self.waiter.wait_until(settled, "Search did not finish")
        return self

    async def get_result_count(self) -> int:
        return await self.locator(self.RESULT_CARDS).count()

    async def is_results_title_visible(self) -> bool:
        return await self.is_visible(self.RESULTS_TITLE)

    async def get_error_message(self) -> str:
        return await self.text_of(self.ERROR_MSG)

    async def has_error_message(self) -> bool:
        return await self.is_visible(self.ERROR_MSG)
