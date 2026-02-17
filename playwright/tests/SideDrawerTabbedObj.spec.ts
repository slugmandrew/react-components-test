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

test("SideDrawerTabbedObj - Cancel works", async ({ sideDrawerTabbedPage }) => {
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

test("SideDrawerTabbedObj - 'X' works", async ({ sideDrawerTabbedPage }) => {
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

test("SideDrawerTabbedObj - Button inside works", async ({ sideDrawerTabbedPage }) => {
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

test("SideDrawerTabbedObj - Input inside works", async ({ sideDrawerTabbedPage }) => {
  await sideDrawerTabbedPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerTabbedPage.SideDrawer
  // Verify primary panel is visible and secondary panel is not
  await sideDrawer.PrimaryPanel.expectVisible()
  await sideDrawer.SecondaryPanel.expectNotVisible()
  const inputInside = sideDrawer.PrimaryPanel.inputByLabel("Input Field")
  // Check we have the correct input
  await inputInside.expectValue("This is inside the side drawer tabbed")
  await inputInside.fill("Test input")
  await inputInside.expectValue("Test input")
  await sideDrawer.PrimaryPanel.expectVisible()
})

test("SideDrawerTabbedObj - Checkbox inside works", async ({ sideDrawerTabbedPage }) => {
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

test("SideDrawerTabbedObj - CheckboxCard inside works", async ({ sideDrawerTabbedPage }) => {
  await sideDrawerTabbedPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerTabbedPage.SideDrawer
  // Verify primary panel is visible and secondary panel is not
  await sideDrawer.PrimaryPanel.expectVisible()
  await sideDrawer.SecondaryPanel.expectNotVisible()

  const checkboxCardInside = sideDrawer.PrimaryPanel.checkboxCard("Checkbox Card Field")
  // Check we have the correct checkbox card
  await expect(checkboxCardInside).not.toBeChecked()
  await checkboxCardInside.check()
  await expect(checkboxCardInside).toBeChecked()
  await sideDrawer.PrimaryPanel.expectVisible()
})

test("SideDrawerTabbedObj - Expand and Contract works", async ({ sideDrawerTabbedPage }) => {
  await sideDrawerTabbedPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerTabbedPage.SideDrawer
  // Verify primary panel is visible and secondary panel is not
  await sideDrawer.PrimaryPanel.expectVisible()
  await sideDrawer.SecondaryPanel.expectNotVisible()

  // Expand
  await sideDrawer.expand()
  await sideDrawer.SecondaryPanel.expectVisible()

  // Verify Tab 1 is on secondary panel
  await sideDrawer.SecondaryPanel.containsText("Just a basic side drawer tabbed")

  // Verify Tab 2 is now visible on primary panel
  await sideDrawer.PrimaryPanel.containsText("This is tab two's content")

  // Contract
  await sideDrawer.contract()
  await sideDrawer.SecondaryPanel.expectNotVisible()

  // Verify Tab 1 is back on primary panel
  await sideDrawer.PrimaryPanel.containsText("Just a basic side drawer tabbed")
})

test("SideDrawerTabbedObj - Switch Tabs works", async ({ sideDrawerTabbedPage }) => {
  await sideDrawerTabbedPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerTabbedPage.SideDrawer
  // Verify primary panel is visible and secondary panel is not
  await sideDrawer.PrimaryPanel.expectVisible()
  await sideDrawer.SecondaryPanel.expectNotVisible()

  // Switch to Second Tab
  await sideDrawer.switchTab("Tab Two")
  await sideDrawer.PrimaryPanel.containsText("This is tab two's content")

  // Switch back to First Tab
  await sideDrawer.switchTab("Tab Three")
  await sideDrawer.PrimaryPanel.containsText("This is tab three's content")
})
