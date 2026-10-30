import { expect, test } from "playwright/fixtures/CustomTest"

test("BoundaryObj - retry recovers failed content", async ({ page, boundaryPage }) => {
  const boundary = boundaryPage.Boundary

  await page.getByRole("button", { name: "Break content" }).click()
  await boundary.expectError()
  await boundary.retry()
  await boundary.expectRecovered()
  await expect(page.getByText("Boundary content ready")).toBeVisible()
})
