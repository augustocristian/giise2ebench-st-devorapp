namespace DevorApp.E2ETests.Common;

/// <summary>
/// Selector factory for the frontend <c>data-testid</c> contract (see testcypress-js/TESTIDS.md).
/// Page objects locate elements only through these selectors or element ids.
/// </summary>
public static class TestId
{
    /// <summary>Selector for a plain test id, e.g. <c>login-submit</c>.</summary>
    public static string Of(string id) => $"[data-testid='{id}']";

    /// <summary>Selector for ids built from a prefix and a number, e.g. <c>price-2</c>.</summary>
    public static string OfIndexed(string prefix, int n) => Of($"{prefix}-{n}");
}
