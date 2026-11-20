import { expect, test } from "playwright/fixtures/CustomTest"
import { UserCardObj } from "../../src/lib/testing"

for (const type of ["card", "item"] as const) {
  for (const density of ["regular", "compact"] as const) {
    for (const layout of ["desktop", "mobile"] as const) {
      test.describe(`UserCardObj ${type}, ${density}, ${layout}`, () => {
        test.use({ userCardType: type, cardDensity: density, viewport: layout === "desktop" ? { width: 1280, height: 900 } : { width: 390, height: 844 } })

        test("preserves lookup, primary action and disabled contracts", async ({ userCardPage }) => {
          const card = userCardPage.UserCardOne
          await card.expectVisible()
          await card.expectEnabled()
          await card.expectClickable()
          await card.expectNoSecondaryActions()
          await expect(card.PrimaryAction).toHaveAccessibleName("user-one")
          await card.click()
          await userCardPage.expectToast("User Card 1 clicked!")
          await userCardPage.dismissToast("User Card 1 clicked!")

          const disabled = userCardPage.UserCardThree
          await disabled.expectDisabled()
          await expect(disabled.PrimaryAction).toBeDisabled()
          await disabled.click(true)
          await userCardPage.expectNoToast()

          await userCardPage.UserCardFour.expectNotClickable()
          await userCardPage.UserCardFour.click()
          await userCardPage.expectNoToast()
        })

        for (const hasPrimaryAction of [true, false]) {
          test(`selects secondary actions ${hasPrimaryAction ? "with" : "without"} a primary action`, async ({ userCardPage, page }) => {
            const card = hasPrimaryAction ? userCardPage.UserCardTwo : userCardPage.UserCardFour
            await card.expectEnabled()
            await card.expectClickable(hasPrimaryAction)
            await page.mouse.move(0, 0)
            await card.triggerSecondaryAction("User Action 1")
            await userCardPage.expectToast(hasPrimaryAction ? "User Action 1 clicked!" : "User Action 1 on user-four clicked!")
            await expect(page.getByRole("alert").filter({ hasText: "User Card 2 clicked!" })).toHaveCount(0)
            await card.expectSecondaryActionMenuClosed()
            await card.triggerSecondaryAction("User Action 2")
            await userCardPage.expectToast(hasPrimaryAction ? "User Action 2 clicked!" : "User Action 2 on user-four clicked!")
            await card.expectSecondaryActionMenuClosed()
          })
        }

        test("finds all user cards containing group text", async ({ userCardPage }) => {
          const cards = await UserCardObj.findAllWithText(userCardPage.page, " GROUP-one ")
          expect(cards).toHaveLength(3)
          for (const card of cards) await card.expectVisible()
          expect(await UserCardObj.findAllWithText(userCardPage.page, "User   One")).toHaveLength(1)
          expect(await UserCardObj.findAllWithText(userCardPage.page, "user-two")).toHaveLength(1)
          expect(await UserCardObj.findAllWithText(userCardPage.page, "missing-user")).toHaveLength(0)
        })
      })
    }
  }
}

test("the same user-card helper follows desktop/mobile switches", async ({ userCardPage, page }) => {
  const card = userCardPage.UserCardTwo
  for (const width of [1280, 390, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await card.triggerSecondaryAction("User Action 1")
    await userCardPage.expectToast("User Action 1 clicked!")
    await card.expectSecondaryActionMenuClosed()
    await userCardPage.dismissToast("User Action 1 clicked!")
    await userCardPage.expectNoToast()
  }
})
