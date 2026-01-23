import { expect, test } from "playwright/fixtures/CustomTest"

test("SideDrawerTabbedObj - Confirm works", async ({ sideDrawerTabbedPage }) => {
  await sideDrawerTabbedPage.SideDrawerButton.click()
  const sideDrawer = sideDrawerTabbedPage.SideDrawer
  await sideDrawer.PrimaryPanel.expectVisible()
  await sideDrawer.SecondaryPanel.expectNotVisible()

  await sideDrawer.PrimaryPanel.containsText("Just a basic side drawer")
  await sideDrawer.PrimaryPanel.confirm()
  await sideDrawerTabbedPage.expectToast("Confirmed SideDrawer")
  await sideDrawer.PrimaryPanel.expectNotVisible()
})
