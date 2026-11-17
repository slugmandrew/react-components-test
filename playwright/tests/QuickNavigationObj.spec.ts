import { expect, test } from "playwright/fixtures/CustomTest"

test("QuickNavigationObj - shortcuts, filtering, keyboard execution and query reset", async ({ page, quickNavigationPage }) => {
  const navigation = quickNavigationPage.QuickNavigation
  await navigation.open()
  await navigation.search("no such destination")
  await navigation.expectNothingFound()
  await navigation.search("Settings")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await navigation.expectNotVisible()
  await expect(page.getByTestId("Showcase-Result")).toHaveText("Settings selected")
  await navigation.open()
  await expect(navigation.Search).toHaveValue("")
  await navigation.choose("Dashboard")
  await expect(page.getByTestId("Showcase-Result")).toHaveText("Dashboard selected")
  await navigation.open()
  await navigation.close()
})

test("QuickNavigationObj - showcase search input opens the palette on click and typing", async ({ page, quickNavigationPage }) => {
  const navigation = quickNavigationPage.QuickNavigation
  const search = page.getByRole("textbox", { name: "Search", exact: true })

  await search.click()
  await navigation.expectVisible()
  await expect(navigation.Search).toBeFocused()
  await navigation.close()
  await search.focus()
  await page.keyboard.press("a")
  await navigation.expectVisible()
  await expect(navigation.Search).toBeFocused()
  await expect(search).toHaveValue("")
  await navigation.close()
  await search.focus()
  await page.keyboard.press("Tab")
  await navigation.expectNotVisible()
})
