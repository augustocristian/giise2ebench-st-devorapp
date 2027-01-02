"""Mirrors ``Click.java`` (testselenium-java), without its JavaScript-click fallback."""
from src.browser import Locator
from src.utils.waiter import Waiter


class Click:
    @staticmethod
    async def element(waiter: Waiter, element: Locator) -> None:
        """Waits until the element is visible and enabled, then clicks it."""
        async def clickable() -> bool:
            return await element.is_visible() and await element.is_enabled()

        await waiter.wait_until(clickable, f"Element not clickable: {element}")
        await element.click()
