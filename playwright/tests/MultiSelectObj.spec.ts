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
