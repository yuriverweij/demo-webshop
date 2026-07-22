---
name: write-e2e-test
description: >
  Write Playwright e2e tests for a feature. Trigger when user asks to "write e2e test",
  "add e2e test", "create test for feature", or needs automated regression tests.
---

# Write E2E Test

Write Playwright e2e tests for a feature by exploring the app with `playwright-cli`,
then generating test files following existing conventions.

## Input

`$ARGUMENTS` is the feature description, user story, or acceptance criteria to test.

## Workflow

### Step 1 — Derive test scenarios

Read the feature description and break it into independent test scenarios. Each scenario:
- Has a short kebab-case name (e.g. `should-combine-identical-line-items`)
- Describes the Given/When/Then flow
- Maps to a single `test()` block

Combine related checks sharing the same user flow into one scenario. Only split when flows diverge.

### Step 2 — Inspect conventions

Read the existing test files under `e2e-tests/tests/` to determine:
- Import style (`@playwright/test` vs fixtures)
- `beforeEach` setup pattern (e.g. `localStorage.clear()`, navigation)
- Step naming convention (Given/When/Then)
- Locator style (role-based `getByRole`, `getByText`, etc.)
- Assertion style (`toContainText`, `toHaveCount`, `toBeVisible`, etc.)
- Which spec file the new tests belong in (group by feature area)

### Step 3 — Explore the app with playwright-cli

For each scenario, use `playwright-cli` to explore the relevant pages and capture stable locators:

```bash
# Start local server if needed (check playwright.config.ts for webServer command)
nohup npx http-server . -p 4173 -c-1 > /dev/null 2>&1 &

# Open browser and navigate
playwright-cli open http://127.0.0.1:4173

# Navigate to the relevant page
playwright-cli goto http://127.0.0.1:4173/<page>

# Snapshot to find element refs
playwright-cli snapshot

# Interact to verify locators work
playwright-cli click <ref>
playwright-cli snapshot

# Close when done
playwright-cli close
```

Capture the generated Playwright TypeScript code from each `playwright-cli` action — this is the raw material for test code.

### Step 4 — Write the test file

Write tests into the appropriate spec file under `e2e-tests/tests/`. Follow these rules:

- **One `test()` block per scenario** — no `test.describe()` grouping
- **Gherkin-style steps** — wrap actions in `await test.step("Given ...")`, `await test.step("When ...")`, `await test.step("Then ...")`
- **Role-based locators** — use `getByRole()`, `getByText()`, `getByLabel()` (never CSS selectors)
- **Assertions** — use `expect(...).toContainText()`, `.toHaveCount()`, `.toBeVisible()`, `.toBeHidden()`, `.toHaveText()`
- **No page objects** — inline locators directly in each test
- **Reuse `beforeEach`** — do NOT add a new `beforeEach`; reuse the existing one in the file
- **Navigate explicitly** — use `page.goto("/page.html")` inside the Given step
- **Use `page.getByRole(...)`** — scope locators to `page`, not a variable, unless asserting multiple properties on the same element

Template (adapt to existing file conventions):

```typescript
test("should <scenario-name>", async ({ page }) => {
  await test.step("Given <precondition>", async () => {
    await page.goto("/<page>");
    // setup actions
  });

  await test.step("When <action>", async () => {
    // interaction
  });

  await test.step("Then <expected-outcome>", async () => {
    // assertions
  });
});
```

### Step 5 — Run and fix

```bash
npm test
```

If tests fail, diagnose with `playwright-cli`:
1. Run `npx playwright test e2e-tests/tests/<file>.spec.ts` to see the failure
2. Use `playwright-cli` to explore the page state at the point of failure
3. Fix locators, assertions, or step ordering
4. Rerun until all tests pass

Run the full suite (`npm test`) to confirm no regressions.

### Step 6 — Report

Report the tests written and their status:

```
Tests written to `e2e-tests/tests/<file>.spec.ts`:

| #   | Scenario                             | Status |
| --- | ------------------------------------ | ------ |
| 1   | should <scenario-name>               | PASS   |

All N tests pass (including existing tests).
```
