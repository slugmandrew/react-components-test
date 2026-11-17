import { test } from "playwright/fixtures/CustomTest"

test("NotFoundObj - missing resource presentation", async ({ notFoundPage }) => {
  const notFound = notFoundPage.NotFound

  await notFound.expectVisible()
  await notFound.expectTitle("Not Found")
})
