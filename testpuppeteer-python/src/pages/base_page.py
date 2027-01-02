"""Base class of the page objects, mirroring ``BasePage.java``.

Concrete pages locate elements only through ``TestId`` selectors. ``__init__``
cannot be a coroutine, so every page is built with the async ``create`` factory,
which does the waits of the Java constructor.
"""
from typing import Self

from src.browser import Locator, Page
from src.utils.click import Click
from src.utils.waiter import Waiter


class BasePage:
    def __init__(self, page: Page) -> None:
        self.page = page
        self.waiter = Waiter(page)

    @classmethod
    async def create(cls, page: Page) -> Self:
        """Builds the page object, then waits until it is ready."""
        instance = cls(page)
        await instance._wait_ready()
        return instance

    async def _wait_ready(self) -> None:
        """Page-specific readiness wait; none by default."""

    # Shared low-level helpers

    def locator(self, selector: str) -> Locator:
        return self.page.locator(selector)

    async def fill(self, selector: str, text: str) -> None:
        await self.locator(selector).fill(text)

    async def click(self, selector: str) -> None:
        await Click.element(self.waiter, self.locator(selector))

    async def is_visible(self, selector: str) -> bool:
        return await self.locator(selector).is_visible()

    async def text_of(self, selector: str) -> str:
        """Text of the first match, or an empty string when there is none."""
        locator = self.locator(selector)
        if await locator.count() == 0:
            return ""
        return await locator.first().text()

    async def wait_hidden(self, selector: str, error_message: str) -> None:
        async def hidden() -> bool:
            return not await self.locator(selector).is_visible()

        await self.waiter.wait_until(hidden, error_message)
