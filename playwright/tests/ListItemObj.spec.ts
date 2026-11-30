import { expect, test } from "playwright/fixtures/CustomTest"
import { ListItemObj } from "testing/ListItemObj"

for (const density of ["regular", "compact"] as const) {
  for (const layout of ["desktop", "mobile"] as const) {
    test.describe(`ListItemObj ${density} on ${layout}`, () => {
      test.use({ userCardType: "item", cardDensity: density, viewport: layout === "desktop" ? { width: 1280, height: 900 } : { width: 390, height: 844 } })

      test("finds the exact primary label and preserves primary and disabled actions", async ({ page, userCardPage }) => {
        const item = ListItemObj.getByText(page, "user-one")
        await item.expectVisible()
        await item.expectPrimaryText("user-one")
        await expect(item.PrimaryAction).toHaveAttribute("data-testid", "UserCard-user-one")
        await item.expectEnabled()
        await item.expectClickable()
        await item.expectNoSecondaryActions()
        await ListItemObj.getByText(page, "user").expectNotVisible()
        await ListItemObj.getByText(page, "User One").expectNotVisible()

        await item.PrimaryAction.press("Enter")
        await userCardPage.expectToast("User Card 1 clicked!")
        await userCardPage.dismissToast("User Card 1 clicked!")

        const disabled = ListItemObj.getByText(page, "user-three")
        await disabled.expectDisabled()
        await expect(disabled.PrimaryAction).toBeDisabled()
        await disabled.click(true)
        await userCardPage.expectNoToast()
      })

      for (const hasPrimaryAction of [true, false]) {
        test(`selects a secondary action ${hasPrimaryAction ? "with" : "without"} a primary action`, async ({ page, userCardPage }) => {
          const item = ListItemObj.getByText(page, hasPrimaryAction ? "user-two" : "user-four")
          await item.expectClickable(hasPrimaryAction)
          await item.triggerSecondaryAction("User Action 1")
          await userCardPage.expectToast(hasPrimaryAction ? "User Action 1 clicked!" : "User Action 1 on user-four clicked!")
          await item.expectSecondaryActionMenuClosed()
          await expect(page.getByRole("alert").filter({ hasText: "User Card 2 clicked!" })).toHaveCount(0)
        })
      }
    })
  }
}

test("finds the item in the requested tab when both tabs have the same label", async ({ page, actionCardPage }) => {
  const firstPanel = page.getByRole("tabpanel", { name: "First example" })
  const first = ListItemObj.getByText(page, "Tabbed list item", firstPanel)
  await first.expectPrimaryText("Tabbed list item")
  await first.click()
  await actionCardPage.expectToast("First list item clicked!")

  await page.getByRole("tab", { name: "Second example", exact: true }).click()
  const secondPanel = page.getByRole("tabpanel", { name: "Second example" })
  const second = ListItemObj.getByText(page, "Tabbed list item", secondPanel)
  await second.expectPrimaryText("Tabbed list item")
  await second.click()
  await actionCardPage.expectToast("Second list item clicked!")
})
