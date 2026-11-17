import { expect, test } from "playwright/fixtures/CustomTest"

test("ErrorReferenceObj - copy diagnostic reference", async ({ page, errorReferencePage }) => {
  const reference = errorReferencePage.ErrorReference
  await reference.expectVisible()
  const value = await reference.value()
  await reference.expectValue(value)
  await reference.copy()
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(value)
})
