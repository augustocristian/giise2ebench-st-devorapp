"""Selector builders for the frontend ``data-testid`` contract.

Mirrors ``TestId.java`` (testselenium-java) and ``TestId.cs`` (testplaywright-csharp).
The full id list lives in testcypress-js/TESTIDS.md.
"""


class TestId:
    __test__ = False  # not a pytest test class despite the name

    @staticmethod
    def of(test_id: str) -> str:
        """Selector for a plain test id, e.g. ``login-submit``."""
        return f"[data-testid='{test_id}']"

    @staticmethod
    def of_indexed(prefix: str, n: int) -> str:
        """Selector for ids such as ``price-2``, from a prefix and a numeric suffix."""
        return TestId.of(f"{prefix}-{n}")
