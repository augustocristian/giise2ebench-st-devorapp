# Coverage matrix

Which test class covers which requirement (the columns are the top-level requirements RQ1-RQ11 of [`userrequirements_en.md`](userrequirements_en.md)). ● = the class checks the requirement (the number of tests of the class is in brackets). The rows are the classes of the Selenium + Java suite, `tests.api` and `tests.e2e`; the other suites cover the same scenarios. `TestSideMenu` checks a setting that has no requirement.

Requirements: **RQ1** Recommendations by location, price and preferences, **RQ2** Sorting of results, **RQ3** Register, log in and log out, **RQ4** Profile, **RQ5** Favorites lists, **RQ6** Visit history, **RQ7** Save for later, **RQ8** Restaurant data, **RQ9** Rate a recommendation, **RQ10** Suggestions by location, **RQ11** Other users' reviews and likes.

| Case | Title | RQ1 | RQ2 | RQ3 | RQ4 | RQ5 | RQ6 | RQ7 | RQ8 | RQ9 | RQ10 | RQ11 |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| TestApiRecommendBC | API: search with filters and locations (7) | ● |  |  |  |  |  |  |  |  |  |  |
| TestApiRegister | API: registration, availability and login (6) |  |  | ● |  |  |  |  |  |  |  |  |
| TestApiProfileBC | API: profile data, email, password and account deletion (7) |  |  |  | ● |  |  |  |  |  |  |  |
| TestApiFavoritesBC | API: favorites lists and their restaurants (6) |  |  |  |  | ● |  |  |  |  |  |  |
| TestApiHistoryBC | API: visited-restaurant history (5) |  |  |  |  |  | ● |  |  |  |  |  |
| TestApiSavedForLater | API: save for later (4) |  |  |  |  |  |  | ● |  |  |  |  |
| TestApiRatingsBC | API: ratings of the four aspects and comment (7) |  |  |  |  |  |  |  |  | ● |  |  |
| TestApiRestContract | API: REST contract (status codes, Location, pagination) of registration, favorites, history, save for later, ratings, popular and likes (14) |  |  | ● |  | ● | ● | ● |  | ● | ● | ● |
| TestRecommendView | UI: search, filters, preferred and alternative location, empty results (3) | ● |  |  |  |  |  |  |  |  |  |  |
| TestLogin | UI: login and validation errors (2) |  |  | ● |  |  |  |  |  |  |  |  |
| TestRegisterView | UI: registration and field validation (3) |  |  | ● |  |  |  |  |  |  |  |  |
| TestProfileView | UI: profile, email, password and account deletion (3) |  |  |  | ● |  |  |  |  |  |  |  |
| TestFavoritesView | UI: favorites lists, empty states and search (3) |  |  |  |  | ● |  |  |  |  |  |  |
| TestHistoryView | UI: history by month, empty state and search (3) |  |  |  |  |  | ● |  |  |  |  |  |
| TestRatingView | UI: rating form and its validation (3) |  |  |  |  |  |  |  |  | ● |  |  |
| TestSideMenu | UI: theme and font size (no requirement) (2) |  |  |  |  |  |  |  |  |  |  |  |

Requirements without any test: RQ2 and RQ8.
