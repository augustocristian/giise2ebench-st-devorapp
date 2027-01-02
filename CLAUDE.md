# CLAUDE.md — giise2ebench-st-devorapp

## Project overview

This repository packages **DevorApp** — a restaurant discovery and recommendation app — as a **System Under Test (SUT)** together with two independent, parallel E2E/API test suites written against it. Users browse restaurants, call them, rate them, and receive personalized recommendations from a Keras neural network. The React web frontend is also packaged as an Android APK.

The repo is organized as three top-level, mostly-independent projects sharing one Git history:

```
giise2ebench-st-devorapp/
├── sut/                 # The System Under Test: DevorApp itself (frontend + backend + keras-api)
├── testselenium-java/       # E2E + API test suite: Java + JUnit 5 + Selenium 4 + Maven
├── testcypress-js/          # E2E + API test suite: JavaScript + Cypress (port of testselenium-java)
├── docs/                # Requirements documents (ES/EN)
├── deploy.ps1           # Root-level Windows deploy script — builds/starts the SUT
├── deploy.sh            # Root-level Linux/macOS deploy script — builds/starts the SUT
└── .github/             # CI/tooling config (modernize/java-upgrade hooks)
```

`testselenium-java` and `testcypress-js` both test the **same** running instance of `sut` — they are not alternatives to each other in terms of what they cover, but two different technology implementations of the same test scenarios (the Cypress suite is an explicit port of the Selenium suite; see `docs/coverage-matrix.md` for the test-by-test mapping). Both suites assume the SUT is already running — neither one starts it.

## Repository layout in detail

### `sut/` — the System Under Test

```
sut/
├── frontend/
│   ├── src/
│   │   ├── components/    # Shared UI (NotificationSystem, TopBar, …)
│   │   ├── controllers/   # Hooks and API wrappers
│   │   ├── models/        # TS types + API service clients (authService, etc.)
│   │   ├── views/         # Page components (HomePage, FavoritesPage, …)
│   │   └── tests/         # Vitest unit tests + setupTests.ts
│   ├── android/           # Capacitor Android project (committed — do not delete)
│   ├── e2e/                # Playwright E2E suite (separate from testselenium-java/testcypress-js — fully network-mocked)
│   ├── fastlane/           # deploy / deploy_production lanes (com.devorapp.epi)
│   ├── Dockerfile          # multi-stage: node build → nginx serve
│   ├── Dockerfile.dev      # node:22-alpine + npm run dev (hot reload)
│   ├── nginx.conf          # SPA fallback + /api/ proxy to backend:8000
│   ├── vite.config.ts      # /api proxy → localhost:8000, BasicSSL
│   └── playwright.config.ts
├── backend/
│   ├── app/
│   │   ├── core/                  # config.py (pydantic-settings), security.py (JWT)
│   │   ├── infrastructure/        # database.py, firebase/firebase_admin.py (lazy singleton; mocked in tests)
│   │   ├── models/dtos/           # Pydantic request/response schemas
│   │   ├── models/entities/       # SQLAlchemy ORM models
│   │   ├── presentation/routers/  # FastAPI routers
│   │   └── services/              # Business logic
│   ├── alembic/            # DB migrations
│   ├── tests/               # pytest suite (Firebase mocked via conftest.py)
│   ├── Dockerfile           # python:3.12-slim + poetry install
│   └── pyproject.toml
├── keras-api/               # Standalone ML recommendation microservice (FastAPI, port 8001)
├── docker-compose.yml       # Production: db + backend:8000 + keras-api:8001 + frontend:80/443
├── docker-compose.dev.override.yml   # Dev override: Firebase emulator + gplaces-mock, no credentials (docker-compose.hotreload.yml adds hot reload)
```

**Important**: `sut/deploy.ps1` and `sut/deploy.sh` were removed from `sut/` and now live at the **repository root** (see below) — they were relocated so all three top-level projects (`sut`, `testselenium-java`, `testcypress-js`) share one deployment entry point instead of each nesting its own.

Backend health check: `GET /health` at `http://localhost:8000/health` (mounted at the app root, not under `/api`) — poll this to confirm the SUT is ready before running either test suite.

Ports: frontend `80`/`443` (Docker) or `5173` (native/Vite dev), backend `8000`, keras-api `8001`, Postgres `5432` (internal to Docker network).

### `testselenium-java/` — Selenium + Java + JUnit 5 + Maven suite

Standalone Maven project (`retorch-st-devorapp`), sibling to `sut/`. Package root: `epigijon.devorapp.e2e.functional`.

```
testselenium-java/
├── pom.xml                   # JUnit 5, Selenium 4.44, Selema (driver lifecycle), Apache HttpClient, Gson
└── src/test/
    ├── resources/
    │   ├── test.properties    # BROWSER_USER, LOCALHOST_URL (API base), FRONTEND_URL (browser base)
    │   └── log4j2.xml
    └── java/epigijon/devorapp/e2e/functional/
        ├── common/            # BaseApiClass (REST test base), BaseLoggedClass (browser test base), ElementNotFoundException
        ├── pages/              # Page Object Model — BasePage + 8 page classes (LoginPage, RegisterPage, HomePage, FavoritesPage, HistoryPage, ProfilePage, RecommendPage, SideMenuPage)
        ├── utils/               # Waiter (centralized explicit waits), Click (resilient click helper)
        └── tests/
            ├── e2e/             # 8 browser test classes (Test<Feature>View.java / TestLogin / TestSideMenu)
            └── api/             # 7 pure-REST test classes (TestApi<Feature>[BC].java)
```

Run with Maven: `mvn test` (visible browser), `HEADLESS=true mvn test`, `mvn test -Dtest="TestApi*"` (API subset), `mvn test -Dtest="Test*View,TestSideMenu"` (E2E subset). Reports land in `target/local/surefire-reports/` (or `target/${TJOB_NAME}/...` in CI). Requires JDK 17+, Maven, and a running SUT (`SUT_URL` system property or `test.properties` override the base URLs).

Tests follow the **Base-Choice testing technique** — `@DisplayName` annotations and comments reference scenario IDs (`BASE`, `S2`, `S3`, …) that map to documented equivalence classes, not arbitrary labels.

### `testcypress-js/` — Cypress + JavaScript suite (port of `testselenium-java`)

Standalone npm project, sibling to `sut/` and `testselenium-java/`. A deliberate port preserving the same Base-Choice scenario coverage and naming, using idiomatic Cypress patterns instead of literal translation.

```
testcypress-js/
├── package.json
├── cypress.config.js         # baseUrl (frontend), env.apiUrl (backend)
├── cypress.env.json.example  # local override template (real file gitignored)
├── scripts/wait-for-sut.js   # polls backend /health + frontend baseUrl before tests run
└── cypress/
    ├── e2e/                   # 8 browser specs
    │   └── api/               # 7 API specs (cy.request only, no browser)
    └── support/
        ├── e2e.js             # global beforeEach (session clearing), uncaught-exception handling
        ├── commands/          # api.js, auth.js, mocks.js — custom Cypress commands
        ├── pages/              # Page Object Model — BasePage + 8 page classes (class-based, fluent, mirrors testselenium-java's POM)
        └── utils/              # Waiter and Click, mirroring the Selenium ones
```

Run with npm: `npm run cypress:open` (interactive), `npm run cypress:run` (full, headless), `npm run cypress:run:e2e` / `npm run cypress:run:api` (subsets), `npm test` (waits for the SUT via `scripts/wait-for-sut.js`, then runs everything). Selenium (Java) is the reference (see Conventions); network mocking uses `cy.intercept()` instead of a `window.fetch` monkey-patch.

### `docs/`

Plain-text functional requirements documents in Spanish and English (`userrequirements_es.md`, `userrequirements_en.md`) — the source specification both test suites' Base-Choice scenarios were derived from.

### `.github/`

CI/tooling scaffolding, currently a `modernize/java-upgrade` hook set (PowerShell/Bash scripts recording tool use during an automated Java-upgrade workflow) — not a general CI pipeline definition.

## Deployment

All GIISE2EBench demonstrators share one deployment script, `deploy.sh` / `deploy.ps1`, at the repository root:
`[up|down|logs|build|images|fetch] [--no-build]` (PowerShell: `-NoBuild`). `up` (default) deploys the same stack CI uses
and waits until it answers. Only the "SUT configuration" block of the script differs between demonstrators; keep the rest
identical. Deployment details are documented in the umbrella repository
(<https://github.com/augustocristian/giise2ebench#deployment-of-the-suts>).

## Key commands reference

### Frontend (`sut/frontend`)
```bash
cd sut/frontend
npm install
npm run dev          # https://localhost:5173
npm run build        # Vite production build → dist/
npm run test         # vitest (unit)
npm run test:e2e     # playwright (separate suite from testselenium-java/testcypress-js)
npm run lint
```

### Backend (`sut/backend`)
```bash
cd sut/backend
poetry install --with dev
poetry run uvicorn app.main:app --reload --port 8000
poetry run pytest tests/ -v
poetry run alembic upgrade head
```

### Docker (from `sut/`)
```bash
cd sut
docker compose up --build                                            # production
docker compose -f docker-compose.yml -f docker-compose.dev.override.yml up  # dev (emulator + mock)
```

### testselenium-java
```bash
cd testselenium-java
mvn test
mvn test
```

### testcypress-js
```bash
cd testcypress-js
npm install
npm test
```

## Conventions and things worth knowing

- **Selenium (Java) is the reference**: the other suites mirror its locators, `Waiter` (same names, conditions and 20 s timeout), `Click`, `BasePage`, method names and test names. Change Java first, then the ports. Cypress differs where it must: `should` retries instead of the 500 ms polling, and its click on a cuisine option also submits the search. In the three ports, dismissing a toast also waits until it is gone: clicking it does not close it.
- **Firebase**: the backend's Firebase Admin integration is a lazy singleton (`sut/backend/app/infrastructure/firebase/firebase_admin.py`) and is mocked in backend unit tests; both E2E suites hit the *real* backend (and therefore real Firebase-backed auth) unless a specific test explicitly mocks network calls via `cy.intercept()` (Cypress) or a `window.fetch` override (Selenium/Java).
- **Google Maps / Google Identity mocking**: both suites inject mock implementations of `window.google.maps.places.Autocomplete` (location autocomplete) and, for login, `window.google.accounts.oauth2` (Google Identity Services) before the relevant page mounts, since the app depends on these external SDKs. See `testcypress-js`'s `support/commands/mocks.js` or `testselenium-java`'s `BaseLoggedClass#injectAutocompleteMock`.
- **Test-user lifecycle**: both suites create real users via `POST /api/register` against the live backend and delete them via `DELETE /api/profile` in teardown — there is no seeded/fixture database state to reset between runs.
- **Base-Choice testing**: scenario IDs (`BASE`, `S2`, `S3`, …) appearing in test names/comments across both suites are deliberate equivalence-class references tied to `docs/userrequirements_*.txt`, not arbitrary labels — preserve them when modifying tests.
- **Three independent `.gitignore` files** exist for `sut/`, `testselenium-java/`, and `testcypress-js/`, each covering that subproject's own build artifacts/dependencies. The root `.gitignore` only covers cross-cutting IDE (VS Code, PyCharm, IntelliJ) and OS clutter that can appear anywhere in the tree — git applies all of them cumulatively, so avoid duplicating subproject-specific ignores at the root.
- **Keep this file accurate**: update it whenever the layout, commands or conventions above change, and do not invent content that cannot be verified in the repository.
