import { expect, test } from "playwright/fixtures/CustomTest"
import { AccountDrawerObj } from "testing/AccountDrawerObj"

test("AccountDrawerObj - header account details, sign out and closing", async ({ page }) => {
  await page.goto("/")
  const accountDrawer = new AccountDrawerObj(page)
  await expect(page.getByRole("banner").getByRole("button", { name: "Open Account Info", exact: true })).toBeVisible()
  await accountDrawer.open()
  await accountDrawer.expectUsername("Alex Example")
  await expect(page.getByRole("button", { name: "Manage your Lasernet account", exact: true })).toBeVisible()
  await expect(page.getByRole("button", { name: "View REST API documentation", exact: true })).toBeVisible()
  const dialogPromise = page.waitForEvent("dialog")
  const signOutPromise = accountDrawer.signOut()
  const dialog = await dialogPromise
  expect(dialog.message()).toBe("Signing out...")
  await dialog.accept()
  await signOutPromise
  await accountDrawer.expectVisible()
  await page.keyboard.press("Escape")
  await accountDrawer.expectNotVisible()
})

test("AccountDrawerObj - header drawer on a narrow dark layout", async ({ page }) => {
  await page.goto("/")
  const accountDrawer = new AccountDrawerObj(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(() => document.documentElement.setAttribute("data-mantine-color-scheme", "dark"))
  await accountDrawer.open()
  await accountDrawer.expectUsername("Alex Example")
  await expect(page.getByRole("button", { name: "Sign out", exact: true })).toBeVisible()
  await page.keyboard.press("Escape")
  await accountDrawer.expectNotVisible()
})
