# E-commerce UI tests (Playwright + TypeScript)

Automated tests for two demo shops:

| Project       | Site                                                                  | Scenario                                                             |
| ------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `demowebshop` | [demowebshop.tricentis.com](https://demowebshop.tricentis.com)        | Task 1: search, cart checks, guest checkout up to order confirmation |
| `webscraper`  | [webscraper.io](https://webscraper.io/test-sites/e-commerce/allinone) | Task 2 (bonus): catalog analysis for `laptops` and `tablets`         |
| `unit`        | no browser                                                            | Filter, sorting, price rule and parser logic                         |

## Versions

| Tool       | Version                                  |
| ---------- | ---------------------------------------- |
| Node.js    | 22.19 (developed on), 20 or newer needed |
| Playwright | 1.66.1                                   |
| TypeScript | 6.0.3                                    |
| Faker      | 10.6.0                                   |
| Browser    | Chromium bundled with Playwright         |

Exact dependency versions are pinned in `package-lock.json`.

## Getting started

```bash
npm ci
npx playwright install chromium
npm test
```

`npm test` runs the whole suite. Other commands:

| Command                | Purpose                            |
| ---------------------- | ---------------------------------- |
| `npm run test:cart`    | Task 1 only                        |
| `npm run test:catalog` | Task 2 only                        |
| `npm run test:unit`    | Unit tests only                    |
| `npm run test:headed`  | Whole suite with a visible browser |
| `npm run report`       | Open the last HTML report          |
| `npm run check`        | Type check, ESLint and Prettier    |

## Architecture

```text
src/
  pages/      Page Objects: locators and actions, no test assertions
  fixtures/   Extended Playwright `test` that provides page objects and test data
  data/       Customer data factory (Faker)
  models/     Shared TypeScript types
  utils/      Pure functions: parsing, catalog analysis, report formatting
tests/
  demowebshop/  Task 1
  webscraper/   Task 2, one parameterized test per category
  unit/         Tests for src/utils
```

- **Page Object Model** keeps selectors in one place. The header with search and mini-cart is a separate component because every shop page has it.
- **Fixtures** create page objects, so tests contain only the scenario and assertions.
- **Analysis is separate from the browser.** The catalog page only collects data; filtering and rules are pure functions covered by fast unit tests.

## Reports and artifacts

- HTML report: `playwright-report/`
- JUnit XML: `test-results/junit.xml`
- On failure: screenshot, video and trace in `test-results/`, also embedded in the HTML report
- Always attached: generated customer data (Task 1), full product list and text report (Task 2)

Open a trace with `npx playwright show-trace <path-to-trace.zip>`.

GitHub Actions runs all checks and tests on every push to `main` and on pull requests, and uploads the reports as an artifact.

## Design decisions

**The second search result is a configurable product.** For "Build your own computer", the "Add to cart" button in the search results opens the product page. HDD is mandatory there, and some paid options are preselected (+15 processor, +50 software). The test selects only options without a surcharge, so the cart price can be compared with the search price. Simple products are added directly, so the flow supports both types.

**Price rule violations do not fail the test.** The rule `min * 1.1 < price < max * 0.65` is synthetic, and the current catalog data violates it. Each violation is logged as `[ERROR]`, shown as an annotation in the HTML report and counted in the statistics, and processing continues. The test fails if products cannot be collected or parsed, or if none pass the filter.

**Price bounds are compared in integers.** In floating point, `100 * 1.1` equals `110.00000000000001`, which gives wrong results at the boundary.

**Pagination guard.** Each category is currently a single page. If pagination appears, the test fails instead of silently analyzing part of the catalog.

**Retries** are enabled only in CI (2), because both sites are public and outside our control. Locally there are none, so flakiness stays visible.

**Test data** uses the reserved `example.com` domain and Cash On Delivery, so no real emails or card details are involved.
