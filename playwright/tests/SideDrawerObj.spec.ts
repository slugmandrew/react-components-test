import { expect, test } from "playwright/fixtures/CustomTest"

test("SideDrawerObj - Confirm works", async ({ sideDrawerPage }) => {
  await sideDrawerPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerPage.SideDrawer
  await sideDrawer.expectVisible()
  await sideDrawer.containsText("Just a basic side drawer")
  await sideDrawer.confirm()
  await sideDrawerPage.expectToast("Confirmed SideDrawer")
  await sideDrawer.expectNotVisible()
})

test("SideDrawerObj - Cancel works", async ({ sideDrawerPage }) => {
  await sideDrawerPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerPage.SideDrawer
  await sideDrawer.expectVisible()
  await sideDrawer.containsText("Just a basic side drawer")
  await sideDrawer.cancel()
  await sideDrawerPage.expectToast("Closed SideDrawer")
  await sideDrawer.expectNotVisible()
})

test("SideDrawerObj - 'X' works", async ({ sideDrawerPage }) => {
  await sideDrawerPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerPage.SideDrawer
  await sideDrawer.expectVisible()
  await sideDrawer.containsText("Just a basic side drawer")
  await sideDrawer.x()
  await sideDrawerPage.expectToast("Closed SideDrawer")
  await sideDrawer.expectNotVisible()
})

test("SideDrawerObj - Button inside works", async ({ sideDrawerPage }) => {
  await sideDrawerPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerPage.SideDrawer
  await sideDrawer.expectVisible()
  const buttonInside = sideDrawer.button("Button")
  await buttonInside.click()
  // Check we have the correct button
  await sideDrawerPage.expectToast("Button inside SideDrawer clicked")
  await sideDrawer.expectVisible()
})

test("SideDrawerObj - Input inside works", async ({ sideDrawerPage }) => {
  await sideDrawerPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerPage.SideDrawer
  await sideDrawer.expectVisible()
  const inputInside = sideDrawer.inputByLabel("Input Field")
  // Check we have the correct input
  await inputInside.expectValue("This is inside the side drawer")
  await inputInside.fill("Test input")
  await inputInside.expectValue("Test input")
  await sideDrawer.expectVisible()
})

test("SideDrawerObj - Select inside works by label", async ({ sideDrawerPage }) => {
  await sideDrawerPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerPage.SideDrawer
  await sideDrawer.expectVisible()
  const selectInside = sideDrawer.selectByLabel("Select Field")
  // Check we have the correct select
  await selectInside.expectValue("")
  await selectInside.select("Option 2")
  await selectInside.expectValue("Option 2")
})

test("SideDrawerObj - Select inside works by placeholder", async ({ sideDrawerPage }) => {
  await sideDrawerPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerPage.SideDrawer
  await sideDrawer.expectVisible()
  const selectInside = sideDrawer.selectByPlaceholder("Select One")
  // Check we have the correct select
  await selectInside.expectValue("")
  await selectInside.select("Option 2")
  await selectInside.expectValue("Option 2")
})

test("SideDrawerObj - MultiSelect inside works by label", async ({ sideDrawerPage }) => {
  await sideDrawerPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerPage.SideDrawer
  await sideDrawer.expectVisible()
  const multiSelectInside = sideDrawer.multiSelectByLabel("MultiSelect Field")
  // Check we have the correct multiselect
  await multiSelectInside.expectValues()
  await multiSelectInside.selectMultiple("Option A", "Option C")
  await multiSelectInside.expectValues("Option A", "Option C")
})

test("SideDrawerObj - MultiSelect inside works by placeholder", async ({ sideDrawerPage }) => {
  await sideDrawerPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerPage.SideDrawer
  await sideDrawer.expectVisible()
  const multiSelectInside = sideDrawer.multiSelectByPlaceholder("Select Many")
  // Check we have the correct multiselect
  await multiSelectInside.expectValues()
  await multiSelectInside.selectMultiple("Option A", "Option C")
  await multiSelectInside.expectValues("Option A", "Option C")
})

test("SideDrawerObj - Checkbox inside works", async ({ sideDrawerPage }) => {
  await sideDrawerPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerPage.SideDrawer
  await sideDrawer.expectVisible()
  const checkboxInside = sideDrawer.checkbox("Checkbox Field")
  // Check we have the correct checkbox
  await expect(checkboxInside).not.toBeChecked()
  await checkboxInside.check()
  await expect(checkboxInside).toBeChecked()
  await sideDrawer.expectVisible()
})
