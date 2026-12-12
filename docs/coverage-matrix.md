# Coverage matrix

Which test class covers which requirement (the columns are the top-level requirements RQ1-RQ11 of [`userrequirements_en.md`](userrequirements_en.md)). ● = the class checks the requirement (the number of tests of the class is in brackets). The rows are the classes of the Selenium + Java suite, `tests.api` and `tests.e2e`; the other suites cover the same scenarios. `TestSideMenu` checks a setting that has no requirement.

Requirements: **RQ1** Recommendations by location, price and preferences, **RQ2** Sorting of results, **RQ3** Register, log in and log out, **RQ4** Profile, **RQ5** Favorites lists, **RQ6** Visit history, **RQ7** Save for later, **RQ8** Restaurant data, **RQ9** Rate a recommendation, **RQ10** Suggestions by location, **RQ11** Other users' reviews and likes.

| Case | Title | RQ1 | RQ2 | RQ3 | RQ4 | RQ5 | RQ6 | RQ7 | RQ8 | RQ9 | RQ10 | RQ11 |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| [TestApiRecommendBC](../testselenium-java/src/test/java/epigijon/devorapp/e2e/functional/tests/api/TestApiRecommendBC.java#L18) | API: search with filters and locations (7) | ● |  |  |  |  |  |  |  |  |  |  |
| [TestApiRegister](../testselenium-java/src/test/java/epigijon/devorapp/e2e/functional/tests/api/TestApiRegister.java#L14) | API: registration, availability and login (6) |  |  | ● |  |  |  |  |  |  |  |  |
| [TestApiProfileBC](../testselenium-java/src/test/java/epigijon/devorapp/e2e/functional/tests/api/TestApiProfileBC.java#L26) | API: profile data, email, password and account deletion (7) |  |  |  | ● |  |  |  |  |  |  |  |
| [TestApiFavoritesBC](../testselenium-java/src/test/java/epigijon/devorapp/e2e/functional/tests/api/TestApiFavoritesBC.java#L16) | API: favorites lists and their restaurants (6) |  |  |  |  | ● |  |  |  |  |  |  |
| [TestApiHistoryBC](../testselenium-java/src/test/java/epigijon/devorapp/e2e/functional/tests/api/TestApiHistoryBC.java#L27) | API: visited-restaurant history (5) |  |  |  |  |  | ● |  |  |  |  |  |
| [TestApiSavedForLater](../testselenium-java/src/test/java/epigijon/devorapp/e2e/functional/tests/api/TestApiSavedForLater.java#L16) | API: save for later (4) |  |  |  |  |  |  | ● |  |  |  |  |
| [TestApiRatingsBC](../testselenium-java/src/test/java/epigijon/devorapp/e2e/functional/tests/api/TestApiRatingsBC.java#L15) | API: ratings of the four aspects and comment (7) |  |  |  |  |  |  |  |  | ● |  |  |
| [TestApiRestContract](../testselenium-java/src/test/java/epigijon/devorapp/e2e/functional/tests/api/TestApiRestContract.java#L28) | API: REST contract (status codes, Location, pagination) of registration, favorites, history, save for later, ratings, popular and likes (14) |  |  | ● |  | ● | ● | ● |  | ● | ● | ● |
| [TestRecommendView](../testselenium-java/src/test/java/epigijon/devorapp/e2e/functional/tests/e2e/TestRecommendView.java#L21) | UI: search, filters, preferred and alternative location, empty results (3) | ● |  |  |  |  |  |  |  |  |  |  |
| [TestLogin](../testselenium-java/src/test/java/epigijon/devorapp/e2e/functional/tests/e2e/TestLogin.java#L12) | UI: login and validation errors (2) |  |  | ● |  |  |  |  |  |  |  |  |
| [TestRegisterView](../testselenium-java/src/test/java/epigijon/devorapp/e2e/functional/tests/e2e/TestRegisterView.java#L13) | UI: registration and field validation (3) |  |  | ● |  |  |  |  |  |  |  |  |
| [TestProfileView](../testselenium-java/src/test/java/epigijon/devorapp/e2e/functional/tests/e2e/TestProfileView.java#L20) | UI: profile, email, password and account deletion (3) |  |  |  | ● |  |  |  |  |  |  |  |
| [TestFavoritesView](../testselenium-java/src/test/java/epigijon/devorapp/e2e/functional/tests/e2e/TestFavoritesView.java#L15) | UI: favorites lists, empty states and search (3) |  |  |  |  | ● |  |  |  |  |  |  |
| [TestHistoryView](../testselenium-java/src/test/java/epigijon/devorapp/e2e/functional/tests/e2e/TestHistoryView.java#L15) | UI: history by month, empty state and search (3) |  |  |  |  |  | ● |  |  |  |  |  |
| [TestRatingView](../testselenium-java/src/test/java/epigijon/devorapp/e2e/functional/tests/e2e/TestRatingView.java#L23) | UI: rating form and its validation (3) |  |  |  |  |  |  |  |  | ● |  |  |
| [TestSideMenu](../testselenium-java/src/test/java/epigijon/devorapp/e2e/functional/tests/e2e/TestSideMenu.java#L13) | UI: theme and font size (no requirement) (2) |  |  |  |  |  |  |  |  |  |  |  |

Requirements without any test: RQ2 and RQ8.
