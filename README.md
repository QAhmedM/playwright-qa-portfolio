# Playwright QA Portfolio

[![Playwright Tests](https://github.com/QAhmedM/playwright-qa-portfolio/actions/workflows/playwright.yml/badge.svg)](https://github.com/QAhmedM/playwright-qa-portfolio/actions/workflows/playwright.yml)

UI and API test automation with Playwright and TypeScript, running on desktop and mobile browsers in GitHub Actions.

## About

Built by Ahmed Muminović, Senior QA Engineer with 5+ years in manual, API and mobile testing.
[Upwork profile](https://www.upwork.com/freelancers/ahmedmuminovic)

Built with Claude Code as a coding assistant. Test design, review and decisions are mine.

## What is tested

15 tests on two public practice applications. The UI tests run in 5 browser setups, so one full run executes 47 checks.

### UI: [Sauce Demo](https://www.saucedemo.com)

| Area     | Test                                                                     |
| -------- | ------------------------------------------------------------------------ |
| Login    | A valid user logs in and sees the product list                           |
| Login    | A locked-out user is blocked with a clear message                        |
| Login    | A wrong password shows a credentials error                               |
| Login    | Empty username and empty password each show their "required" error      |
| Cart     | Added items appear in the cart and the cart counter updates              |
| Cart     | Removed items disappear from the cart and the cart counter updates       |
| Checkout | Full purchase: the item total matches the item prices, order is confirmed |
| Checkout | The form requires first name, last name and postal code                  |

### API: [Restful Booker](https://restful-booker.herokuapp.com)

| Type     | Test                                                                   |
| -------- | ---------------------------------------------------------------------- |
| Create   | `POST /booking` creates a booking and returns its ID                   |
| Read     | `GET /booking/:id` returns the stored booking                          |
| Update   | `PUT /booking/:id` with an auth token updates the booking              |
| Delete   | `DELETE /booking/:id` with an auth token removes the booking           |
| Negative | A booking with missing required fields is rejected with 400            |
| Negative | An update without a token is refused with 403 and changes nothing      |
| Negative | A booking that does not exist returns 404                              |

## Defects found

- **Invalid booking data causes a server error:** `POST /booking` without first and last name should return **400 Bad Request**, but returns **500 Internal Server Error**.
  The test asserts the correct 400 and is marked `test.fail()`, so CI stays green while the defect exists and turns red once it is fixed.
- **Remark (documented, not a defect):** a successful `DELETE /booking/:id` should return **200 OK or 204 No Content** by HTTP convention, but returns **201 Created**. The API documentation specifies 201, so the test accepts it.

## Design choices

- **Page Objects:** each page (`LoginPage`, `InventoryPage`, `CartPage`, `CheckoutPage`) keeps its locators and actions in one place, so tests read like user steps.
- **Stable locators:** elements are found by role, placeholder, or the app's `data-test` attributes, never by CSS classes or layout.
- **No fixed waits:** no `waitForTimeout`. Every check uses Playwright's auto-waiting assertions.
- **Independent tests:** every test logs in or creates its own booking, so tests can run in any order and in parallel.
- **Desktop and mobile:** UI tests run in Chromium, Firefox and WebKit, plus iPhone 15 and Pixel 7 viewports. API tests run once, without a browser.
- **Test data in `fixtures/`:** users, products, customer data and expected messages are kept out of the test code.

## A flaky test, found and fixed

During one full run, the checkout test failed once in WebKit with "First Name is required".
The failure screenshot showed last name and postal code filled in but the first name empty: the value had been typed and then lost.
I repeated the test 238 times, including runs under full parallel load, and could not reproduce it.
That points to a rare race in which the React form re-renders right after opening and clears a value that was just typed.
Instead of relying on retries to hide it, the checkout page object now checks that each field keeps its value and types it again if it was cleared (with a time limit, no fixed waits).

## Project structure

```
.github/workflows/playwright.yml   CI: runs all tests on every push and pull request
fixtures/                          test data (users, products, bookings)
pages/                             Page Objects for Sauce Demo
tests/ui/                          UI tests: login, cart, checkout
tests/api/                         API tests: booking CRUD and negative cases
playwright.config.ts               browsers, mobile devices and the API project
```

## How to run it

Requires [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npx playwright install
```

| Command             | What it does                              |
| ------------------- | ----------------------------------------- |
| `npm test`          | Runs all UI and API tests                 |
| `npm run test:ui`   | Runs the UI tests in all 5 browser setups |
| `npm run test:api`  | Runs the API tests                        |
| `npm run report`    | Opens the HTML report of the last run     |
| `npm run typecheck` | Checks all TypeScript code (strict mode)  |

On Windows PowerShell, use `npm.cmd` and `npx.cmd` if script execution is blocked.

In CI, the HTML report (with screenshots and traces of failed tests) is uploaded as the `playwright-report` artifact of each run.
