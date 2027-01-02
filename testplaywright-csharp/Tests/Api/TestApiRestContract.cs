using System.Text.Json.Nodes;
using DevorApp.E2ETests.Common;
using NUnit.Framework;

namespace DevorApp.E2ETests.Tests.Api;

/// <summary>
/// API tests for the REST contract under /api/v1: Location headers, 409/422
/// status codes, idempotent rating upsert, paginated envelopes, nested
/// favorites and idempotent likes.
/// </summary>
[TestFixture]
public class TestApiRestContract : BaseApiClass
{
    private const string Password = "Test1234!";
    private const string PlaceA = "MOCK_PLACE_101";

    [OneTimeSetUp]
    public async Task AuthSetup()
    {
        var ts = Unique();
        await RegisterAndLoginAsync(UniqueUsername(ts), UniqueEmail(ts), Password);
    }

    [OneTimeTearDown]
    public async Task AuthTeardown() => await DeleteTestUserAsync();


    [Test]
    [Description("REST1 — POST /favorites/lists returns 201 with Location /api/v1/favorites/lists/{id}")]
    public async Task TestCreateListLocation()
    {
        var result = await SendAsync(HttpMethod.Post, FavoritesUrl("/lists"), ListPayload($"Loc{Unique()}"));
        var id = result.Json()["id"]!.GetValue<int>();

        Assert.That(result.Status, Is.EqualTo(201), "Creating a list must return HTTP 201");
        Assert.That(result.Location, Does.EndWith($"/api/v1/favorites/lists/{id}"), "Location must address the new list");
    }

    [Test]
    [Description("REST2 — POST /favorites/lists with a duplicate name returns 409 and an empty name returns 422")]
    public async Task TestListDuplicateAndInvalid()
    {
        var name = $"Dup{Unique()}";
        var first = await SendAsync(HttpMethod.Post, FavoritesUrl("/lists"), ListPayload(name));
        Assert.That(first.Status, Is.EqualTo(201), "First creation must return HTTP 201");

        var duplicate = await SendAsync(HttpMethod.Post, FavoritesUrl("/lists"), ListPayload(name));
        Assert.That(duplicate.Status, Is.EqualTo(409), "Duplicate list name must return HTTP 409");

        var invalid = await SendAsync(HttpMethod.Post, FavoritesUrl("/lists"), ListPayload(""));
        Assert.That(invalid.Status, Is.EqualTo(422), "Empty list name must return HTTP 422");
    }

    [Test]
    [Description("REST3 — favorites live under their list: 201 + Location, duplicate 409, DELETE 204 then 404")]
    public async Task TestFavoriteUnderList()
    {
        var listId = await CreateListAsync($"Fav{Unique()}");
        var url = FavoritesUrl($"/lists/{listId}/restaurants");

        var added = await SendAsync(HttpMethod.Post, url, PlacePayload(PlaceA));
        var favId = added.Json()["id"]!.GetValue<int>();
        Assert.That(added.Status, Is.EqualTo(201), "Adding a favorite must return HTTP 201");
        Assert.That(added.Location, Does.EndWith($"/api/v1/favorites/lists/{listId}/restaurants/{favId}"),
            "Location must address the new favorite under its list");

        var again = await SendAsync(HttpMethod.Post, url, PlacePayload(PlaceA));
        Assert.That(again.Status, Is.EqualTo(409), "Adding the same restaurant twice must return HTTP 409");

        Assert.That(await DeleteAsync($"{url}/{favId}"), Is.EqualTo(204), "DELETE favorite must return HTTP 204");
        Assert.That(await DeleteAsync($"{url}/{favId}"), Is.EqualTo(404), "Deleting it again must return HTTP 404");
    }


    [Test]
    [Description("REST4 — POST /history returns 201 with Location and GET /history/{id} returns the entry")]
    public async Task TestHistoryLocationAndGetOne()
    {
        var result = await SendAsync(HttpMethod.Post, HistoryUrl(""), PlacePayload(PlaceA));
        var id = result.Json()["id"]!.GetValue<int>();

        Assert.That(result.Status, Is.EqualTo(201), "Adding a history entry must return HTTP 201");
        Assert.That(result.Location, Does.EndWith($"/api/v1/history/{id}"), "Location must address the new entry");

        var entry = await SendAsync(HttpMethod.Get, HistoryUrl($"/{id}"));
        Assert.That(entry.Status, Is.EqualTo(200), "GET /history/{id} must return HTTP 200");
        Assert.That(entry.Json()["place_id"]!.GetValue<string>(), Is.EqualTo(PlaceA), "place_id must match");
    }

    [Test]
    [Description("REST5 — GET /history/{id} with an unknown id returns 404")]
    public async Task TestHistoryUnknownId()
    {
        var status = await GetStatusAsync(HistoryUrl("/999999999"));
        Assert.That(status, Is.EqualTo(404), "Unknown history entry must return HTTP 404");
    }

    [Test]
    [Description("REST11 — GET /history returns the envelope and honors limit and offset")]
    public async Task TestHistoryPagination()
    {
        await AddHistoryAsync(PlaceA);
        await AddHistoryAsync("MOCK_PLACE_102");
        await AddHistoryAsync("MOCK_PLACE_103");

        var page = await GetJsonObjectAsync(HistoryUrl("?limit=2&offset=1"));
        Assert.That(page.ContainsKey("items") && page.ContainsKey("total")
            && page.ContainsKey("limit") && page.ContainsKey("offset"), Is.True,
            "Envelope must have items/total/limit/offset");
        Assert.That(page["limit"]!.GetValue<int>(), Is.EqualTo(2), "limit must be echoed");
        Assert.That(page["offset"]!.GetValue<int>(), Is.EqualTo(1), "offset must be echoed");
        Assert.That(page["items"]!.AsArray().Count, Is.EqualTo(2), "Page must hold 2 items");
        Assert.That(page["total"]!.GetValue<int>(), Is.GreaterThanOrEqualTo(3), "total must count all entries");
    }

    [Test]
    [Description("REST12 — GET /history with limit or offset out of range returns 422")]
    public async Task TestHistoryLimitOutOfRange()
    {
        Assert.That(await GetStatusAsync(HistoryUrl("?limit=0")), Is.EqualTo(422), "limit=0 must return HTTP 422");
        Assert.That(await GetStatusAsync(HistoryUrl("?limit=101")), Is.EqualTo(422), "limit=101 must return HTTP 422");
        Assert.That(await GetStatusAsync(HistoryUrl("?offset=-1")), Is.EqualTo(422), "offset=-1 must return HTTP 422");
    }

    [Test]
    [Description("REST13 — GET /history/popular returns a JSON array")]
    public async Task TestPopularIsArray()
    {
        var result = await SendAsync(HttpMethod.Get, HistoryUrl("/popular?limit=3"));
        Assert.That(result.Status, Is.EqualTo(200), "GET /history/popular must return HTTP 200");
        Assert.That(JsonNode.Parse(result.Body), Is.InstanceOf<JsonArray>(), "Popular must be a plain array");
    }


    [Test]
    [Description("REST10 — saving the same place twice returns 201 + Location then 200 with already_saved true")]
    public async Task TestSavedDuplicate()
    {
        var placeId = $"test_place_{Unique()}";

        var first = await SendAsync(HttpMethod.Post, SavedUrl(""), PlacePayload(placeId));
        Assert.That(first.Status, Is.EqualTo(201), "First save must return HTTP 201");
        Assert.That(first.Location, Is.Not.Null, "First save must have a Location header");

        var second = await SendAsync(HttpMethod.Post, SavedUrl(""), PlacePayload(placeId));
        Assert.That(second.Status, Is.EqualTo(200), "Saving again must return HTTP 200");
        Assert.That(second.Json()["already_saved"]!.GetValue<bool>(), Is.True, "already_saved must be true");
    }


    [Test]
    [Description("REST8 — PUT rating returns 201 + Location when created, 200 when replaced; GET returns own rating")]
    public async Task TestRatingUpsert()
    {
        var placeId = $"bc_put_{Unique()}";

        var created = await PutRatingAsync(placeId, 4, 3, 5, 4, "first");
        Assert.That(created.Status, Is.EqualTo(201), "First PUT must return HTTP 201");
        Assert.That(created.Location, Does.EndWith($"/api/v1/restaurants/{placeId}/rating"), "Location must address the rating");

        var replaced = await PutRatingAsync(placeId, 2, 2, 2, 2, "second");
        Assert.That(replaced.Status, Is.EqualTo(200), "Second PUT must return HTTP 200");

        var own = await GetJsonObjectAsync(RestaurantUrl($"/{placeId}/rating"));
        Assert.That(own["quality"]!.GetValue<int>(), Is.EqualTo(2), "GET must return the replaced rating");
        Assert.That(own["comment"]!.GetValue<string>(), Is.EqualTo("second"), "comment must be the replaced one");
    }

    [Test]
    [Description("REST9 — GET own rating returns an empty object when none exists")]
    public async Task TestRatingNone()
    {
        var response = await SendAsync(HttpMethod.Get, RestaurantUrl($"/bc_none_{Unique()}/rating"));
        Assert.That(response.Status, Is.EqualTo(200), "GET own rating must return 200");
        Assert.That(response.Json(), Is.Empty, "Body must be {} when there is no rating");
    }

    [Test]
    [Description("REST14 — liking a rating twice is idempotent and DELETE removes the like")]
    public async Task TestLikesIdempotent()
    {
        var placeId = $"bc_like_{Unique()}";
        await CreateRatingAsync(placeId, 5, 5, 5, 5, "Likeable");
        var ratings = (await GetJsonObjectAsync(RestaurantUrl($"/{placeId}/ratings")))["items"]!.AsArray();
        var ratingId = ratings[0]!["id"]!.GetValue<int>();

        var ts = Unique() + 1;
        var email = UniqueEmail(ts);
        using var other = new HttpClient();
        await other.PostAsync(AuthUrl("/users"), Body(RegisterPayload(UniqueUsername(ts), email, Password, "Other", "User", "")));
        await other.PostAsync(AuthUrl("/sessions"), Body(LoginPayload(email, Password)));
        try
        {
            var url = RatingsUrl($"/{ratingId}/likes");
            Assert.That((int)(await other.PostAsync(url, null)).StatusCode, Is.EqualTo(200), "First like must return 200");
            var second = await other.PostAsync(url, null);
            Assert.That((int)second.StatusCode, Is.EqualTo(200), "Repeated like must return 200");
            var list = await other.GetStringAsync(RestaurantUrl($"/{placeId}/ratings"));
            var liked = JsonNode.Parse(list)!["items"]![0]!;
            Assert.That(liked["likes"]!.GetValue<int>(), Is.EqualTo(1), "Likes must count once");

            Assert.That((int)(await other.DeleteAsync(url)).StatusCode, Is.EqualTo(204), "Unlike must return 204");
            Assert.That((int)(await other.DeleteAsync(url)).StatusCode, Is.EqualTo(204), "Repeated unlike must return 204");
        }
        finally
        {
            await other.DeleteAsync(AuthUrl($"/profile?password={Uri.EscapeDataString(Password)}"));
        }
    }


    [Test]
    [Description("REST6 — registering a duplicate username returns 409")]
    public async Task TestRegisterDuplicateUsername()
    {
        var ts = Unique() + 2;
        var username = UniqueUsername(ts);
        var first = await SendAsync(HttpMethod.Post, AuthUrl("/users"),
            RegisterPayload(username, UniqueEmail(ts), Password, "Ana", "Perez", ""));
        Assert.That(first.Status, Is.EqualTo(201), "First registration must return HTTP 201");

        var second = await SendAsync(HttpMethod.Post, AuthUrl("/users"),
            RegisterPayload(username, UniqueEmail(ts + 1), Password, "Ana", "Perez", ""));
        Assert.That(second.Status, Is.EqualTo(409), "Duplicate username must return HTTP 409");

        // Clean up the extra account
        using var cleanup = new HttpClient();
        await cleanup.PostAsync(AuthUrl("/sessions"), Body(LoginPayload(UniqueEmail(ts), Password)));
        await cleanup.DeleteAsync(AuthUrl($"/profile?password={Uri.EscapeDataString(Password)}"));
    }

    [Test]
    [Description("REST7 — registering with an invalid email or a weak password returns 422")]
    public async Task TestRegisterValidation()
    {
        var ts = Unique() + 3;
        var badEmail = await SendAsync(HttpMethod.Post, AuthUrl("/users"),
            RegisterPayload(UniqueUsername(ts), "not-an-email", Password, "Ana", "Perez", ""));
        Assert.That(badEmail.Status, Is.EqualTo(422), "Invalid email format must return HTTP 422");

        var weak = await SendAsync(HttpMethod.Post, AuthUrl("/users"),
            RegisterPayload(UniqueUsername(ts), UniqueEmail(ts), "weak", "Ana", "Perez", ""));
        Assert.That(weak.Status, Is.EqualTo(422), "Weak password must return HTTP 422");
    }

    private static StringContent Body(JsonNode payload) =>
        new(payload.ToJsonString(), System.Text.Encoding.UTF8, "application/json");
}
