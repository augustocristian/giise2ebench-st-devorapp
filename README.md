[![CI/CD Pipeline](https://github.com/augustocristian/giise2ebench-st-devorapp/actions/workflows/ci.yml/badge.svg)](https://github.com/augustocristian/giise2ebench-st-devorapp/actions/workflows/ci.yml) [![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=augustocristian_giise2ebench-st-devorapp&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=augustocristian_giise2ebench-st-devorapp) [![Coverage](https://sonarcloud.io/api/project_badges/measure?project=augustocristian_giise2ebench-st-devorapp&metric=coverage)](https://sonarcloud.io/summary/new_code?id=augustocristian_giise2ebench-st-devorapp)

# GIISE2EBench: DevorApp E2E test suite

<p align="center"><img src="img/hero-devorapp.svg" alt="DevorApp home screen (Inicio / Descubrimiento) on a desktop browser and a phone, showing a welcome message, a Buscar restaurantes button and a list of popular nearby restaurants" width="900"/></p>

DevorApp is a restaurant discovery and recommendation application: search, recommendations, favorite lists, history and
ratings. DevorApp is built with a React and Capacitor, FastAPI, PostgreSQL and Keras stack. The system under test is
committed in [`sut/`](sut).

The benchmark is composed of four test suites, the Java + Selenium one and three migrations to different combinations of
programming languages and E2E test frameworks. The test suite has both API and UI tests, covering functionalities such
as the registration and login, the profile, the recommendations, the favorite lists, the history and the ratings.

The four test suites cover the **11 functionalities**; the relationship between the test cases and the requirements that
they cover is described in the [coverage matrix](docs/coverage-matrix.md).

## Cite us

### E2E benchmark

If you use this benchmark, please cite it as below (the same metadata is in [`CITATION.cff`](CITATION.cff)):

> Augusto, C., et al. (TODO: year). *TODO: article title*. TODO: journal, TODO: volume(TODO: issue), TODO: pages. https://doi.org/TODO

```bibtex
@article{TODO_AugustoE2EBenchmark,
  author  = {Augusto, Cristian and TODO},
  title   = {TODO},
  journal = {TODO},
  year    = {TODO},
  volume  = {TODO},
  number  = {TODO},
  pages   = {TODO},
  doi     = {TODO}
}
```

> TODO: placeholder until the article is published; replace every `TODO` field (authors, title, venue, year, DOI).

### System under test (DevorApp)

The SUT is cited as defined in [`sut/CITATION.cff`](sut/CITATION.cff):

> Torre Llorente, A., Augusto, C., Rodríguez Fernández, A., & García Ullán, P. (2026). *DevorApp* (version 1.0.0) [Computer software]. https://github.com/UO294431/EPI-DevorApp

```bibtex
@software{TorreLlorente2026DevorApp,
  author  = {Torre Llorente, Alejandro and Augusto, Cristian and Rodríguez Fernández, Ana and García Ullán, Pablo},
  title   = {{DevorApp}},
  version = {1.0.0},
  year    = {2026},
  url     = {https://github.com/UO294431/EPI-DevorApp},
  license = {MIT}
}
```

---

<p align="center">
  <a href="https://giis.uniovi.es/"><img src="img/giis-footer.svg" alt="GIIS - Software Engineering Research Group, University of Oviedo" height="28"/></a>
</p>
