import { expect, test } from "playwright/fixtures/CustomTest"

test("ErrorDisplayObj - explicit retry", async ({ page, errorDisplayPage }) => {
  const errorDisplay = errorDisplayPage.ErrorDisplay

  await errorDisplay.expectTitle("Unexpected Error Occurred")
  await errorDisplay.expectMessage("An unexpected error occurred")
  await errorDisplay.retry()
  await expect(page.getByText("Retries: 1")).toBeVisible()
})
