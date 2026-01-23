import { expect, test } from "playwright/fixtures/CustomTest"

test("SideDrawerTabbedObj - Confirm works", async ({ sideDrawerTabbedPage }) => {
  await sideDrawerTabbedPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerTabbedPage.SideDrawer

  // Verify primary panel is visible and secondary panel is not
  await sideDrawer.PrimaryPanel.expectVisible()
  await sideDrawer.SecondaryPanel.expectNotVisible()

  await sideDrawer.PrimaryPanel.containsText("Just a basic side drawer tabbed")
  await sideDrawer.PrimaryPanel.confirm()
  await sideDrawerTabbedPage.expectToast("Confirmed SideDrawerTabbed")
  await sideDrawer.PrimaryPanel.expectNotVisible()
})

test("SideDrawerTabbed - Cancel works", async ({ sideDrawerTabbedPage }) => {
  await sideDrawerTabbedPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerTabbedPage.SideDrawer

  // Verify primary panel is visible and secondary panel is not
  await sideDrawer.PrimaryPanel.expectVisible()
  await sideDrawer.SecondaryPanel.expectNotVisible()

  await sideDrawer.PrimaryPanel.containsText("Just a basic side drawer tabbed")
  await sideDrawer.PrimaryPanel.cancel()
  await sideDrawerTabbedPage.expectToast("Closed SideDrawerTabbed")
  await sideDrawer.PrimaryPanel.expectNotVisible()
})

test("SideDrawerTabbed - 'X' works", async ({ sideDrawerTabbedPage }) => {
  await sideDrawerTabbedPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerTabbedPage.SideDrawer
  // Verify primary panel is visible and secondary panel is not
  await sideDrawer.PrimaryPanel.expectVisible()
  await sideDrawer.SecondaryPanel.expectNotVisible()

  await sideDrawer.PrimaryPanel.containsText("Just a basic side drawer")
  await sideDrawer.PrimaryPanel.x()
  await sideDrawerTabbedPage.expectToast("Closed SideDrawer")
  await sideDrawer.PrimaryPanel.expectNotVisible()
})

test("SideDrawerTabbed - Button inside works", async ({ sideDrawerTabbedPage }) => {
  await sideDrawerTabbedPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerTabbedPage.SideDrawer
  // Verify primary panel is visible and secondary panel is not
  await sideDrawer.PrimaryPanel.expectVisible()
  await sideDrawer.SecondaryPanel.expectNotVisible()

  const buttonInside = sideDrawer.PrimaryPanel.button("Button")
  await buttonInside.click()
  // Check we have the correct button
  await sideDrawerTabbedPage.expectToast("Button inside SideDrawerTabbed clicked")
  await sideDrawer.PrimaryPanel.expectVisible()
})

test("SideDrawerTabbed - Input inside works", async ({ sideDrawerTabbedPage }) => {
  await sideDrawerTabbedPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerTabbedPage.SideDrawer
  // Verify primary panel is visible and secondary panel is not
  await sideDrawer.PrimaryPanel.expectVisible()
  await sideDrawer.SecondaryPanel.expectNotVisible()
  const inputInside = sideDrawer.PrimaryPanel.inputField("Input Field")
  // Check we have the correct input
  await expect(inputInside).toHaveValue("This is inside the side drawer tabbed")
  await inputInside.fill("Test input")
  await expect(inputInside).toHaveValue("Test input")
  await sideDrawer.PrimaryPanel.expectVisible()
})

test("SideDrawerTabbed - Checkbox inside works", async ({ sideDrawerTabbedPage }) => {
  await sideDrawerTabbedPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerTabbedPage.SideDrawer
  // Verify primary panel is visible and secondary panel is not
  await sideDrawer.PrimaryPanel.expectVisible()
  await sideDrawer.SecondaryPanel.expectNotVisible()

  const checkboxInside = sideDrawer.PrimaryPanel.checkbox("Checkbox Field")
  // Check we have the correct checkbox
  await expect(checkboxInside).not.toBeChecked()
  await checkboxInside.check()
  await expect(checkboxInside).toBeChecked()
  await sideDrawer.PrimaryPanel.expectVisible()
})
