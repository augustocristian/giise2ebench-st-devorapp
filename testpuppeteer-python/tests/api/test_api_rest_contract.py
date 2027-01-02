"""API tests for the REST contract under /api/v1.

Covers Location headers, 409/422 status codes, the idempotent rating upsert,
paginated envelopes, nested favorites and idempotent likes.
"""
import json

from src.common.base_api_class import BaseApiClass

PASSWORD = "Test1234!"
PLACE_A = "MOCK_PLACE_101"
PLACE_B = "MOCK_PLACE_102"
PLACE_C = "MOCK_PLACE_103"


class TestApiRestContract(BaseApiClass):
    @classmethod
    def setup_class(cls) -> None:
        super().setup_class()
        ts = cls.unique()
        cls.register_and_login(cls.unique_username(ts), cls.unique_email(ts), PASSWORD)

    @classmethod
    def teardown_class(cls) -> None:
        cls.delete_test_user()
        super().teardown_class()

    # Favorites

    def test_create_list_location(self):
        """REST1 — POST /favorites/lists returns 201 with Location /api/v1/favorites/lists/{id}."""
        result = self.post(self.favorites_url("/lists"), self.list_payload(f"Loc{self.unique()}"))

        assert result.status == 201, "Creating a list must return HTTP 201"
        assert result.location.endswith(f"/api/v1/favorites/lists/{result.json()['id']}"), (
            "Location must address the new list"
        )

    def test_list_duplicate_and_invalid(self):
        """REST2 — POST /favorites/lists with a duplicate name returns 409 and an empty name returns 422."""
        name = f"Dup{self.unique()}"
        first = self.post(self.favorites_url("/lists"), self.list_payload(name))
        assert first.status == 201, "First creation must return HTTP 201"

        duplicate = self.post(self.favorites_url("/lists"), self.list_payload(name))
        assert duplicate.status == 409, "Duplicate list name must return HTTP 409"

        invalid = self.post(self.favorites_url("/lists"), self.list_payload(""))
        assert invalid.status == 422, "Empty list name must return HTTP 422"

    def test_favorite_under_list(self):
        """REST3 — favorites live under their list: 201 + Location, duplicate 409, DELETE 204 then 404."""
        list_id = self.create_list(f"Fav{self.unique()}")
        url = self.favorites_url(f"/lists/{list_id}/restaurants")

        added = self.post(url, self.place_payload(PLACE_A))
        fav_id = added.json()["id"]
        assert added.status == 201, "Adding a favorite must return HTTP 201"
        assert added.location.endswith(f"/api/v1/favorites/lists/{list_id}/restaurants/{fav_id}"), (
            "Location must address the new favorite under its list"
        )

        again = self.post(url, self.place_payload(PLACE_A))
        assert again.status == 409, "Adding the same restaurant twice must return HTTP 409"

        assert self.delete(f"{url}/{fav_id}") == 204, "DELETE favorite must return HTTP 204"
        assert self.delete(f"{url}/{fav_id}") == 404, "Deleting it again must return HTTP 404"

    # History

    def test_history_location_and_get_one(self):
        """REST4 — POST /history returns 201 with Location and GET /history/{id} returns the entry."""
        result = self.post(self.history_url(""), self.place_payload(PLACE_A))
        entry_id = result.json()["id"]

        assert result.status == 201, "Adding a history entry must return HTTP 201"
        assert result.location.endswith(f"/api/v1/history/{entry_id}"), "Location must address the new entry"

        entry = self.send("GET", self.history_url(f"/{entry_id}"))
        assert entry.status == 200, "GET /history/{id} must return HTTP 200"
        assert entry.json()["place_id"] == PLACE_A, "place_id must match"

    def test_history_unknown_id(self):
        """REST5 — GET /history/{id} with an unknown id returns 404."""
        assert self.get_status(self.history_url("/999999999")) == 404, "Unknown history entry must return HTTP 404"

    def test_history_pagination(self):
        """REST11 — GET /history returns the envelope and honors limit and offset."""
        self.add_history(PLACE_A)
        self.add_history(PLACE_B)
        self.add_history(PLACE_C)

        page = self.get_json_object(self.history_url("?limit=2&offset=1"))
        assert {"items", "total", "limit", "offset"} <= page.keys(), "Envelope must have items/total/limit/offset"
        assert page["limit"] == 2, "limit must be echoed"
        assert page["offset"] == 1, "offset must be echoed"
        assert len(page["items"]) == 2, "Page must hold 2 items"
        assert page["total"] >= 3, "total must count all entries"

    def test_history_limit_out_of_range(self):
        """REST12 — GET /history with limit or offset out of range returns 422."""
        for query in ("limit=0", "limit=101", "offset=-1"):
            assert self.get_status(self.history_url(f"?{query}")) == 422, f"{query} must return HTTP 422"

    def test_popular_is_array(self):
        """REST13 — GET /history/popular returns a JSON array."""
        result = self.send("GET", self.history_url("/popular?limit=3"))

        assert result.status == 200, "GET /history/popular must return HTTP 200"
        assert isinstance(json.loads(result.body), list), "Popular must be a plain array"

    # Saved for later

    def test_saved_duplicate(self):
        """REST10 — saving the same place twice returns 201 + Location then 200 with already_saved true."""
        place_id = f"test_place_{self.unique()}"

        first = self.post(self.saved_url(""), self.place_payload(place_id))
        assert first.status == 201, "First save must return HTTP 201"
        assert first.location is not None, "First save must have a Location header"

        second = self.post(self.saved_url(""), self.place_payload(place_id))
        assert second.status == 200, "Saving again must return HTTP 200"
        assert second.json()["already_saved"], "already_saved must be true"

    # Ratings

    def test_rating_upsert(self):
        """REST8 — PUT rating returns 201 + Location when created, 200 when replaced; GET returns own rating."""
        place_id = f"bc_put_{self.unique()}"

        created = self.put_rating(place_id, 4, 3, 5, 4, "first")
        assert created.status == 201, "First PUT must return HTTP 201"
        assert created.location.endswith(f"/api/v1/restaurants/{place_id}/rating"), "Location must address the rating"

        replaced = self.put_rating(place_id, 2, 2, 2, 2, "second")
        assert replaced.status == 200, "Second PUT must return HTTP 200"

        own = self.get_json_object(self.restaurant_url(f"/{place_id}/rating"))
        assert own["quality"] == 2, "GET must return the replaced rating"
        assert own["comment"] == "second", "comment must be the replaced one"

    def test_rating_none(self):
        """REST9 — GET own rating returns an empty object when none exists."""
        result = self.send("GET", self.restaurant_url(f"/bc_none_{self.unique()}/rating"))

        assert result.status == 200, "GET own rating must return HTTP 200"
        assert result.json() == {}, "Body must be an empty object when there is no rating"

    def test_likes_idempotent(self):
        """REST14 — liking a rating twice is idempotent and DELETE removes the like."""
        place_id = f"bc_like_{self.unique()}"
        self.create_rating(place_id, 5, 5, 5, 5, "Likeable")
        ratings_of_place = self.restaurant_url(f"/{place_id}/ratings")
        rating_id = self.get_items(ratings_of_place)[0]["id"]

        ts = self.unique() + 1
        with self.new_client(self.unique_username(ts), self.unique_email(ts), PASSWORD) as other:
            url = self.ratings_url(f"/{rating_id}/likes")
            try:
                assert other.post(url).status_code == 200, "First like must return 200"
                second = other.post(url)
                assert second.status_code == 200, "Repeated like must return 200"
                assert other.get(ratings_of_place).json()["items"][0]["likes"] == 1, "Likes must count once"

                assert other.delete(url).status_code == 204, "Unlike must return 204"
                assert other.delete(url).status_code == 204, "Repeated unlike must return 204"
            finally:
                self.delete_client_user(other, PASSWORD)

    # Registration

    def test_register_duplicate_username(self):
        """REST6 — registering a duplicate username returns 409."""
        ts = self.unique() + 2
        username = self.unique_username(ts)
        first = self.post(self.auth_url("/users"),
                          self.register_payload(username, self.unique_email(ts), PASSWORD, "Ana", "Perez", ""))
        assert first.status == 201, "First registration must return HTTP 201"

        second = self.post(self.auth_url("/users"),
                           self.register_payload(username, self.unique_email(ts + 1), PASSWORD, "Ana", "Perez", ""))
        assert second.status == 409, "Duplicate username must return HTTP 409"

        # Remove the extra account
        with self.new_client(username, self.unique_email(ts), PASSWORD) as cleanup:
            self.delete_client_user(cleanup, PASSWORD)

    def test_register_validation(self):
        """REST7 — registering with an invalid email or a weak password returns 422."""
        ts = self.unique() + 3
        bad_email = self.post(self.auth_url("/users"), self.register_payload(
            self.unique_username(ts), "not-an-email", PASSWORD, "Ana", "Perez", ""))
        assert bad_email.status == 422, "Invalid email format must return HTTP 422"

        weak = self.post(self.auth_url("/users"), self.register_payload(
            self.unique_username(ts), self.unique_email(ts), "weak", "Ana", "Perez", ""))
        assert weak.status == 422, "Weak password must return HTTP 422"
