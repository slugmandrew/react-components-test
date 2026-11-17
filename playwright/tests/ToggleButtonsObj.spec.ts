import { test } from "playwright/fixtures/CustomTest"

test("ToggleButtonsObj - controlled selection", async ({ toggleButtonsPage }) => {
  const toggleButtons = toggleButtonsPage.ToggleButtons

  await toggleButtons.expectSelected("Grid")
  await toggleButtons.select("List")
  await toggleButtons.expectSelected("List")
})

test("ToggleButtonsObj - narrow dark layout", async ({ page, toggleButtonsPage }) => {
  const toggleButtons = toggleButtonsPage.ToggleButtons

  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(() => document.documentElement.setAttribute("data-mantine-color-scheme", "dark"))
  await toggleButtons.select("List")
  await toggleButtons.expectSelected("List")
})
