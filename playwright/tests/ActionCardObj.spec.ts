import { expect, test } from "playwright/fixtures/CustomTest"

test("ActionCardObj works", async ({ actionCardPage }) => {
  const actionCard = actionCardPage.ActionCardOne
  await actionCard.expectVisible()
  await actionCard.expectEnabled() // Enabled means the card is not 'ghosted' visually (and also unclickable)
  await actionCard.expectClickable() // Clickable means the card has a primary action button
  await actionCard.expectPrimaryText("Action Card 1")
  await actionCard.expectSecondaryText("This is the first action card.")
  await actionCard.expectNoSecondaryActions()
})

test("ActionCardObj is disabled", async ({ actionCardPage }) => {
  const actionCard = actionCardPage.ActionCardThree
  await actionCard.expectDisabled()
})

for (const layout of ["desktop", "mobile"] as const) {
  test.describe(`ActionCardObj secondary actions on ${layout}`, () => {
    test.use({ viewport: layout === "desktop" ? { width: 1280, height: 900 } : { width: 390, height: 844 } })

    for (const hasPrimaryAction of [true, false]) {
      test(`works ${hasPrimaryAction ? "with" : "without"} a primary action`, async ({ actionCardPage, page }) => {
        const actionCard = hasPrimaryAction ? actionCardPage.ActionCardTwo : actionCardPage.ActionCardFour
        await actionCard.expectClickable(hasPrimaryAction)
        await page.mouse.move(0, 0)

        if (layout === "desktop") {
          await expect(actionCard.SecondaryActions).toHaveCount(0)
          await expect(actionCard.Actions).toHaveCSS("pointer-events", "none")
          await expect(actionCard.Actions.getByRole("button", { name: "Secondary Action 1", exact: true })).toHaveCount(1)
        } else {
          await expect(actionCard.SecondaryActions).toBeVisible()
        }

        await actionCard.triggerSecondaryAction("Secondary Action 1")
        await actionCardPage.expectToast("Secondary Action 1 clicked!")
        await expect(page.getByRole("alert").filter({ hasText: "Action Card 2 clicked!" })).toHaveCount(0)
        await actionCard.expectSecondaryActionMenuClosed()

        await actionCard.triggerSecondaryAction("Secondary Action 2")
        await actionCardPage.expectToast("Secondary Action 2 clicked!")
        await actionCard.expectSecondaryActionMenuClosed()
      })
    }
  })
}
