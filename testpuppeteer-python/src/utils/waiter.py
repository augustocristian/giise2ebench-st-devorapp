"""Explicit waits, mirroring ``Waiter.java`` (testselenium-java): same names, conditions, timeout and polling."""
import asyncio
import time
from collections.abc import Awaitable, Callable

from src.browser import ElementTimeoutError, Page, TestId

WAIT_SECONDS = 20.0
POLL_SECONDS = 0.5


class Waiter:
    """Each ``wait_for_*`` is the readiness condition of one page object."""

    def __init__(self, page: Page) -> None:
        self.page = page

    async def wait_until(self, condition: Callable[[], Awaitable[bool]], error_message: str,
                         timeout_s: float = WAIT_SECONDS) -> None:
        """Waits for the condition; on timeout raises ElementTimeoutError carrying ``error_message``."""
        deadline = time.monotonic() + timeout_s
        while not await condition():
            if time.monotonic() > deadline:
                raise ElementTimeoutError(f"{error_message} (timed out after {timeout_s}s)")
            await asyncio.sleep(POLL_SECONDS)

    async def wait_for_visible(self, selector: str, error_message: str, timeout_s: float = WAIT_SECONDS) -> None:
        await self.wait_until(self.page.locator(selector).is_visible, error_message, timeout_s)

    async def wait_for_login_page(self) -> None:
        await self.wait_for_visible(TestId.of("login-form"), "Login page did not load")

    async def wait_for_home_page(self) -> None:
        async def on_home() -> bool:
            return "/home" in await self.page.url()

        await self.wait_until(on_home, "Home page did not load after login")

    async def wait_for_register_page(self) -> None:
        await self.wait_for_visible(TestId.of("register-email"), "Register page did not load")

    async def wait_for_login_error(self) -> None:
        await self.wait_for_visible(TestId.of("login-message-error"), "Login error message did not appear")

    async def wait_for_top_bar(self) -> None:
        await self.wait_for_visible(TestId.of("topbar"), "Top navigation bar did not appear")

    async def wait_for_favorites_page(self) -> None:
        await self.wait_for_visible(f"{TestId.of('favorites-list-card')}, {TestId.of('favorites-empty')}",
                                    "Favorites page did not load")

    async def wait_for_history_page(self) -> None:
        await self.wait_for_visible(f"{TestId.of('history-group-title')}, {TestId.of('history-search')}",
                                    "History page did not load")

    async def wait_for_recommend_page(self) -> None:
        await self.wait_for_visible(TestId.of("recommend-submit"), "Recommend page did not load")
        preferred_name = TestId.of("recommend-preferred-location-name")
        await self.wait_for_visible(preferred_name, "Preferred location label did not appear")

        async def location_loaded() -> bool:
            return "Desconocida" not in await self.page.locator(preferred_name).text()

        await self.wait_until(location_loaded, "Preferred location did not load in time (remained 'Desconocida')")

    async def wait_for_profile_page(self) -> None:
        await self.wait_for_visible(TestId.of("profile-card-personal"), "Profile page did not load")

    async def wait_for_side_menu_drawer(self) -> None:
        await self.wait_for_visible(TestId.of("side-menu-drawer"), "Side menu drawer did not open")

    async def wait_for_toast(self, toast_type: str) -> None:
        """``toast_type``: "success", "error", "info" or "warning"."""
        await self.wait_for_visible(TestId.of(f"toast-{toast_type}"), f"Toast of type '{toast_type}' did not appear")
