import { expect, test } from "playwright/fixtures/CustomTest"

test("SuspenseSpinnerObj - resolves to loaded content", async ({ page, suspenseSpinnerPage }) => {
  const suspenseSpinner = suspenseSpinnerPage.SuspenseSpinner

  await page.getByRole("button", { name: "Start loading" }).click()
  await suspenseSpinner.expectVisible()
  await page.getByRole("button", { name: "Complete loading" }).click()
  await suspenseSpinner.expectNotVisible()
  await expect(page.getByText("Async content ready")).toBeVisible()
})
