import { test } from "playwright/fixtures/CustomTest"

test("LoadingSpinnerObj - visible loading status", async ({ loadingSpinnerPage }) => {
  const loadingSpinner = loadingSpinnerPage.LoadingSpinner

  await loadingSpinner.expectVisible()
  await loadingSpinner.expectLabel("Loading content")
})
