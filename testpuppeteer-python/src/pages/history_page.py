"""Page object for /history. Visited restaurants are grouped by month; each
group header expands or collapses its cards (only the most recent group starts
expanded)."""
from typing import Self

from src.browser import TestId
from src.common.exceptions import ElementNotFoundException
from src.pages.base_page import BasePage
from src.utils.click import Click


class HistoryPage(BasePage):
    GROUP_TITLES = TestId.of("history-group-title")
    GROUP_HEADERS = TestId.of("history-group-header")
    CARDS = TestId.of("restaurant-card")
    CARD_NAME = TestId.of("restaurant-card-name")
    CARD_MENU = TestId.of("history-card-menu")
    SEARCH_INPUT = TestId.of("history-search")
    LOADING = TestId.of("history-loading")

    async def _wait_ready(self) -> None:
        await self.waiter.wait_for_history_page()
        await self.wait_hidden(self.LOADING, "History loading spinner did not disappear")

    async def get_group_count(self) -> int:
        return await self.locator(self.GROUP_TITLES).count()

    async def get_group_title_at(self, index: int) -> str:
        titles = self.locator(self.GROUP_TITLES)
        if index >= await titles.count():
            return ""
        return await titles.nth(index).text()

    async def is_group_visible(self, text: str) -> bool:
        titles = self.locator(self.GROUP_TITLES)
        return any([text in await titles.nth(i).text() for i in range(await titles.count())])

    async def toggle_group(self, month_text: str) -> Self:
        """Expands or collapses the group whose header contains ``month_text`` (e.g. "MAYO 2026")."""
        headers = self.locator(self.GROUP_HEADERS)

        async def header_found() -> bool:
            return any([month_text in await headers.nth(i).text() for i in range(await headers.count())])

        await self.waiter.wait_until(header_found, f"Group header not found: {month_text}")
        for index in range(await headers.count()):
            header = headers.nth(index)
            if month_text in await header.text():
                await Click.element(self.waiter, header)
                return self
        raise ElementNotFoundException(f"History group header not found with text: {month_text}")

    async def get_card_count(self) -> int:
        return await self.locator(self.CARDS).count()

    async def get_card_name_at(self, index: int) -> str:
        cards = self.locator(self.CARDS)
        if index >= await cards.count():
            return ""
        name = cards.nth(index).within(self.CARD_NAME)
        return "" if await name.count() == 0 else await name.first().text()

    async def open_card_menu(self, index: int) -> Self:
        """Opens the three-dot menu of the card at ``index``."""
        cards = self.locator(self.CARDS)
        if index >= await cards.count():
            raise ElementNotFoundException(f"Card at index {index} not found")
        await Click.element(self.waiter, cards.nth(index).within(self.CARD_MENU))
        return self

    async def choose_menu_action(self, action: str) -> Self:
        """Clicks an entry of the open card menu: details, rechoose, favorite, rate or delete."""
        await self.click(TestId.of(f"history-menu-{action}"))
        return self

    async def search(self, query: str) -> Self:
        await self.fill(self.SEARCH_INPUT, query)
        return self
