import { test } from "playwright/fixtures/CustomTest"

test("SelectObj works by label", async ({ selectPage }) => {
  const select = selectPage.SelectByLabel
  await select.expectVisible()
  await select.expectValue("")
  await select.select("React")
  await select.expectValue("React")
  await select.select("Svelte")
  await select.expectValue("Svelte")
})

test("SelectObj works by placeholder", async ({ selectPage }) => {
  const select = selectPage.SelectByPlaceholder
  await select.expectVisible()
  await select.expectValue("")
  await select.select("Angular")
  await select.expectValue("Angular")
  await select.select("Vue")
  await select.expectValue("Vue")
})

test("SelectObj can be opened and closed", async ({ selectPage }) => {
  const select = selectPage.SelectByLabel
  await select.expectVisible()
  await select.open()
  await select.expectOpen()
  await select.close()
  await select.expectClosed()
})

test("SelectObj shows validation error", async ({ selectPage }) => {
  const select = selectPage.SelectWithValidation
  await select.expectVisible()
  // Initially, there should be no error
  await select.expectNoValidationError()

  // Select an invalid option
  await select.select("Vue")
  await select.expectValue("Vue")
  await select.expectValidationError("Wrong Framework")

  // Select the valid option
  await select.select("React")
  await select.expectValue("React")
  await select.expectNoValidationError()
})
