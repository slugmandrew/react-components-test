import { expect, test } from "playwright/fixtures/CustomTest"

test("SidePanelObj - Confirm works", async ({ sidePanelPage }) => {
  const sidePanel = sidePanelPage.SidePanel
  await sidePanel.expectExpanded()
  await sidePanel.containsText("Just a basic side panel")
  await sidePanel.confirm()
  await sidePanelPage.expectToast("Confirmed SidePanel")
})

test("SidePanelObj - Cancel works", async ({ sidePanelPage }) => {
  const sidePanel = sidePanelPage.SidePanel
  await sidePanel.expectExpanded()
  await sidePanel.containsText("Just a basic side panel")
  await sidePanel.cancel()
  await sidePanelPage.expectToast("Cancelled SidePanel")
})

test("SidePanelObj - Button inside works", async ({ sidePanelPage }) => {
  const sidePanel = sidePanelPage.SidePanel
  await sidePanel.expectExpanded()
  await sidePanel.button("Button").click()
  await sidePanelPage.expectToast("Button inside SidePanel clicked")
})

test("SidePanelObj - Input inside works", async ({ sidePanelPage }) => {
  const sidePanel = sidePanelPage.SidePanel
  await sidePanel.expectExpanded()
  const inputInside = sidePanel.inputByLabel("Input Field")
  await inputInside.expectValue("This is inside the side panel")
  await inputInside.fill("Test input")
  await inputInside.expectValue("Test input")
})

test("SidePanelObj - Select inside works by label", async ({ sidePanelPage }) => {
  const sidePanel = sidePanelPage.SidePanel
  await sidePanel.expectExpanded()
  const selectInside = sidePanel.selectByLabel("Select Field")
  await selectInside.expectValue("")
  await selectInside.select("Option 2")
  await selectInside.expectValue("Option 2")
})

test("SidePanelObj - MultiSelect inside works by placeholder", async ({ sidePanelPage }) => {
  const sidePanel = sidePanelPage.SidePanel
  await sidePanel.expectExpanded()
  const multiSelectInside = sidePanel.multiSelectByPlaceholder("Select Many")
  await multiSelectInside.expectValues()
  await multiSelectInside.selectMultiple("Option A", "Option C")
  await multiSelectInside.expectValues("Option A", "Option C")
})

test("SidePanelObj - Checkbox inside works", async ({ sidePanelPage }) => {
  const sidePanel = sidePanelPage.SidePanel
  await sidePanel.expectExpanded()
  const checkboxInside = sidePanel.checkbox("Checkbox Field")
  await expect(checkboxInside).not.toBeChecked()
  await checkboxInside.check()
  await expect(checkboxInside).toBeChecked()
})

test("SidePanelObj - Collapse and expand works", async ({ sidePanelPage }) => {
  const sidePanel = sidePanelPage.SidePanel
  await sidePanel.expectExpanded()
  await sidePanel.expectTitle("Side Panel")
  await sidePanel.collapse()
  await sidePanel.expectRailTitle("Filters")
  await sidePanel.expand()
  await sidePanel.expectTitle("Side Panel")
})
