"""Page object for /home: ready once the URL contains /home and the top bar is visible."""
from src.browser import TestId
from src.pages.base_page import BasePage


class HomePage(BasePage):
    TOP_BAR = TestId.of("topbar")

    async def _wait_ready(self) -> None:
        await self.waiter.wait_for_home_page()
        await self.waiter.wait_for_top_bar()

    async def is_top_bar_visible(self) -> bool:
        return await self.is_visible(self.TOP_BAR)

    async def get_current_url(self) -> str:
        return await self.page.url()
