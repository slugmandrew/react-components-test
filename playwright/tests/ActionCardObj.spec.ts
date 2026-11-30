import { expect, test } from "playwright/fixtures/CustomTest"
import { ActionCardObj } from "testing/ActionCardObj"

test("a custom card accent resolves in light and dark mode", async ({ actionCardPage, page }) => {
  const primary = actionCardPage.ActionCardTwo.PrimaryAction
  await page.getByTestId("ActionCard-Action Card 2").evaluate((card) => {
    card.style.setProperty("--mantine-color-orange-1", "rgb(255, 224, 180)")
    card.style.setProperty("--mantine-color-orange-8", "rgb(133, 61, 9)")
  })
  const artwork = primary.getByTestId("icon-star").locator("..")
  await page.emulateMedia({ colorScheme: "light" })
  await expect(artwork).toHaveCSS("background-color", "rgb(255, 224, 180)")
  await page.emulateMedia({ colorScheme: "dark" })
  await expect(artwork).toHaveCSS("background-color", "rgb(133, 61, 9)")
})

test("keyboard focus is visible on primary buttons with and without secondary actions", async ({ actionCardPage, page }) => {
  const first = actionCardPage.ActionCardOne.PrimaryAction
  const second = actionCardPage.ActionCardTwo.PrimaryAction
  await first.focus()
  await page.keyboard.press("Tab")
  await expect(second).toBeFocused()
  await expect(second).toHaveCSS("outline-style", "solid")
  await expect(second).toHaveCSS("outline-offset", "-2px")
  await page.keyboard.press("Shift+Tab")
  await expect(first).toBeFocused()
  await expect(first).toHaveCSS("outline-style", "solid")
  await expect(first).toHaveCSS("outline-offset", "-2px")
})

test("a transparent secondary action uses its theme colour only on hover", async ({ actionCardPage, page }) => {
  const action = actionCardPage.ActionCardTwo.Actions.getByRole("button", { name: "Secondary Action 2" })
  const icon = action.locator("svg")
  await page.mouse.move(0, 0)
  await action.evaluate((button) => button.style.setProperty("--mantine-color-red-filled", "rgb(176, 20, 48)"))
  await expect(icon).not.toHaveCSS("color", "rgb(176, 20, 48)")
  await action.hover()
  await expect(icon).toHaveCSS("color", "rgb(176, 20, 48)")
  await expect(action).toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
})

for (const density of ["regular", "compact"] as const) {
  for (const layout of ["desktop", "mobile"] as const) {
    test.describe(`ActionCardObj ${density} on ${layout}`, () => {
      test.use({ cardDensity: density, viewport: layout === "desktop" ? { width: 1280, height: 900 } : { width: 390, height: 844 } })

      test("preserves title, content, primary action and disabled contracts", async ({ actionCardPage }) => {
        const card = actionCardPage.ActionCardOne
        await card.expectVisible()
        await card.expectEnabled()
        await card.expectClickable()
        await card.expectPrimaryText("Action Card 1")
        await expect(card.Header).toHaveText("Action Card 1")
        await card.expectSecondaryText("This is the first action card.")
        await card.expectNoSecondaryActions()
        await expect(card.PrimaryAction).toHaveAccessibleName("Action Card 1")
        await card.PrimaryAction.press("Enter")
        await actionCardPage.expectToast("Action Card 1 clicked!")
        await actionCardPage.dismissToast("Action Card 1 clicked!")
        await actionCardPage.expectNoToast()
        await card.click()
        await actionCardPage.expectToast("Action Card 1 clicked!")
        await actionCardPage.dismissToast("Action Card 1 clicked!")
        await actionCardPage.expectNoToast()

        const disabled = actionCardPage.ActionCardThree
        await disabled.expectDisabled()
        await expect(disabled.PrimaryAction).toBeDisabled()
        await disabled.click(true)
        await actionCardPage.expectNoToast()
      })

      for (const hasPrimaryAction of [true, false]) {
        test(`selects secondary actions ${hasPrimaryAction ? "with" : "without"} a primary action`, async ({ actionCardPage, page }) => {
          const card = hasPrimaryAction ? actionCardPage.ActionCardTwo : actionCardPage.ActionCardFour
          await card.expectClickable(hasPrimaryAction)
          await page.mouse.move(0, 0)
          await card.triggerSecondaryAction("Secondary Action 1")
          await actionCardPage.expectToast(hasPrimaryAction ? "Secondary Action 1 clicked!" : "Secondary Action 1 on card four clicked!")
          await expect(page.getByRole("alert").filter({ hasText: "Action Card 2 clicked!" })).toHaveCount(0)
          await card.expectSecondaryActionMenuClosed()
          await card.triggerSecondaryAction("Secondary Action 2")
          await actionCardPage.expectToast(hasPrimaryAction ? "Secondary Action 2 clicked!" : "Secondary Action 2 on card four clicked!")
          await card.expectSecondaryActionMenuClosed()
          await card.triggerSecondaryAction('Review "draft" [v2]')
          await actionCardPage.expectToast(hasPrimaryAction ? "Reviewed draft!" : "Reviewed draft on card four!")
          await card.expectSecondaryActionMenuClosed()
        })
      }

      test("finds the card in the selected tab when another tab contains the same title", async ({ actionCardPage, page }) => {
        await actionCardPage.hasLoaded()
        const first = await ActionCardObj.getByTextInCurrentTab(page, "Tabbed card")
        await first.expectPrimaryText("Tabbed card")
        await first.expectSecondaryText("First tab content")
        await page.getByRole("tab", { name: "Second example", exact: true }).click()
        const second = await ActionCardObj.getByTextInCurrentTab(page, "Tabbed card")
        await second.expectPrimaryText("Tabbed card")
        await second.expectSecondaryText("Second tab content")
      })
    })
  }
}
