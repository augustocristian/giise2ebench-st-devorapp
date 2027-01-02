"""Page object for /register, both steps: step 1 (email, username, password,
first and last name) and step 2 (location and final submit). Ready once the
email field is visible."""
from typing import Self

from src.browser import TestId
from src.pages.base_page import BasePage


class RegisterPage(BasePage):
    EMAIL = TestId.of("register-email")
    USERNAME = TestId.of("register-username")
    PASSWORD = TestId.of("register-password")
    FIRST_NAME = TestId.of("register-first-name")
    LAST_NAME = TestId.of("register-last-name")
    CONTINUE_BTN = TestId.of("register-continue")

    GPS_BTN = TestId.of("register-gps")
    LOCATION = TestId.of("register-location")
    SUBMIT_BTN = TestId.of("register-submit")
    BACK_BTN = TestId.of("register-back")

    STEP1 = TestId.of("register-step1")
    STEP_LABEL = TestId.of("register-step-label")
    STEP_ERROR = TestId.of("register-step-error")
    ERROR_MSG = TestId.of("register-message-error")
    EMAIL_ERROR = TestId.of("register-email-error")
    USER_ERROR = TestId.of("register-username-error")
    VERIFY_MSG = TestId.of("register-verify-title")
    LOC_NAME = TestId.of("register-location-name")

    async def _wait_ready(self) -> None:
        await self.waiter.wait_for_register_page()

    async def enter_email(self, email: str) -> Self:
        await self.fill(self.EMAIL, email)
        return self

    async def enter_username(self, username: str) -> Self:
        await self.fill(self.USERNAME, username)
        return self

    async def enter_password(self, password: str) -> Self:
        await self.fill(self.PASSWORD, password)
        return self

    async def enter_first_name(self, first_name: str) -> Self:
        await self.fill(self.FIRST_NAME, first_name)
        return self

    async def enter_last_name(self, last_name: str) -> Self:
        await self.fill(self.LAST_NAME, last_name)
        return self

    async def click_continue(self) -> Self:
        await self.click(self.CONTINUE_BTN)
        return self

    async def click_use_gps(self) -> Self:
        await self.click(self.GPS_BTN)
        return self

    async def enter_location(self, location: str) -> Self:
        """Types a location without picking it from the autocomplete dropdown."""
        await self.fill(self.LOCATION, location)
        return self

    async def click_submit(self) -> Self:
        await self.click(self.SUBMIT_BTN)
        return self

    async def click_back(self) -> Self:
        await self.click(self.BACK_BTN)
        return self

    async def wait_for_step2(self) -> Self:
        async def on_step2() -> bool:
            return await self.is_on_step2()

        await self.waiter.wait_until(on_step2, "Register page did not advance to step 2")
        return self

    async def get_error_message(self) -> str:
        """Step 1 validation banner, or the API/step 2 error message."""
        step = await self.text_of(self.STEP_ERROR)
        return step or await self.text_of(self.ERROR_MSG)

    async def get_email_error(self) -> str:
        return await self.text_of(self.EMAIL_ERROR)

    async def get_username_error(self) -> str:
        return await self.text_of(self.USER_ERROR)

    async def is_on_step1(self) -> bool:
        return "Paso 1 de 2" in await self.text_of(self.STEP_LABEL)

    async def is_on_step2(self) -> bool:
        return "Paso 2 de 2" in await self.text_of(self.STEP_LABEL)

    async def is_verify_email_visible(self) -> bool:
        return await self.is_visible(self.VERIFY_MSG)

    async def get_detected_location_text(self) -> str:
        return await self.text_of(self.LOC_NAME)

    async def is_loaded(self) -> bool:
        return await self.is_visible(self.STEP1)
