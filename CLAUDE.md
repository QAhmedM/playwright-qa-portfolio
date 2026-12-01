# CLAUDE.md

Public QA portfolio: Playwright + TypeScript. A small, clean project that recruiters and clients can read in a few minutes.

## Rules

- Use only public practice sites:
  - UI: Sauce Demo — https://www.saucedemo.com
  - API: Restful Booker — https://restful-booker.herokuapp.com
- Never use code, data or bugs from client projects.
- Windows + PowerShell: use `npm.cmd` and `npx.cmd`.
- Commit after each step with a clear message. Do not push until the owner says so.
- Aim for 10–15 clear tests in total, readable code, and no flaky waits (no `waitForTimeout`; rely on web-first assertions and auto-waiting).

## Plan

1. Remove `tests/example.spec.ts`. Create this `CLAUDE.md`.
2. UI tests on Sauce Demo with Page Objects in `pages/` (`LoginPage`, `InventoryPage`, `CartPage`, `CheckoutPage`):
   login (valid, locked-out user, wrong password, empty fields), add and remove items in the cart,
   full checkout, and checkout form validation. Test data in `fixtures/`.
3. API tests on Restful Booker in `tests/api/`: create, read, update (with auth token) and delete a booking,
   plus negative cases (invalid data, missing token, non-existent booking).
4. `playwright.config.ts`: Chromium, Firefox and WebKit on desktop, plus an iPhone and a Pixel viewport
   for the UI tests. API tests run in one project only.
5. GitHub Actions: run all tests on every push and pull request, and upload the HTML report as an artifact.
6. `README.md`: what is tested and why, project structure, how to run it locally, and the CI status badge.
   Include a short "Defects found" section:
   - Defect: `POST /booking` with missing fields returns 500 instead of 400 (test marked `test.fail()`).
   - Remark (not a defect, documented behaviour): `DELETE /booking/:id` returns 201 Created instead of 200/204.
