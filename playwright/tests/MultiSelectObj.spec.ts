import { test } from "playwright/fixtures/CustomTest"

test("MultiSelectObj works by label", async ({ multiSelectPage }) => {
  const select = multiSelectPage.SelectByLabel
  await select.expectVisible()
  await select.expectValues()
  await select.selectMultiple("React")
  await select.expectValues("React")
  await select.selectMultiple("Svelte")
  await select.expectValues("React", "Svelte")
})

test("MultiSelectObj works by placeholder", async ({ multiSelectPage }) => {
  const select = multiSelectPage.SelectByPlaceholder
  await select.expectVisible()
  await select.expectValues()
  await select.selectMultiple("Angular")
  await select.expectValues("Angular")
  await select.selectMultiple("Vue")
  await select.expectValues("Vue", "Angular")
})

test("MultiSelectObj can be opened and closed", async ({ multiSelectPage }) => {
  const select = multiSelectPage.SelectByLabel
  await select.expectVisible()
  await select.open()
  await select.expectOpen()
  await select.close()
  await select.expectClosed()
})

test("MultiSelectObj shows validation error", async ({ multiSelectPage }) => {
  const select = multiSelectPage.SelectWithValidation
  await select.expectVisible()
  // Initially, there should be no error
  await select.expectNoValidationError()

  // Select the valid option
  await select.selectMultiple("React")
  await select.expectValues("React")
  await select.expectNoValidationError()

  // Select an invalid option
  await select.selectMultiple("Vue")
  await select.expectValues("React", "Vue")
  await select.expectValidationError("Wrong Framework")

  // Clear the invalid option
  await select.selectMultiple("Vue") // selectMultiple will deselect if already selected
  await select.expectValues("React")
  await select.expectNoValidationError()
})

test("MultiSelectObj search works", async ({ multiSelectPage }) => {
  const select = multiSelectPage.SelectSearchable
  await select.expectVisible()
  await select.expectOptions("React", "Angular", "Vue", "Svelte")

  // Open and search for "Re"
  await select.search("Re")
  await select.expectOptions("React")

  // Search for "u"
  await select.search("u")
  await select.expectOptions("Vue", "Angular")

  await select.search("")
  await select.expectOptions("React", "Angular", "Vue", "Svelte")
})

test("MultiSelectObj can clear all", async ({ multiSelectPage }) => {
  const select = multiSelectPage.SelectSearchable
  await select.expectVisible()

  // Select multiple options
  await select.selectMultiple("React", "Angular", "Vue")
  await select.expectValues("React", "Angular", "Vue")

  // Clear all selections
  await select.clearAll()
  await select.expectValues()
})
