import { test } from "playwright/fixtures/CustomTest"

test("UserCardObj works", async ({ userCardPage }) => {
  const userCard = userCardPage.UserCardOne
  await userCard.expectVisible()
  await userCard.isEnabled()
  await userCard.expectNoSecondaryActions()
})

test("UserCardObj has secondary actions", async ({ userCardPage }) => {
  const userCard = userCardPage.UserCardTwo
  await userCard.triggerSecondaryAction("User Action 1")
  await userCardPage.expectToast("User Action 1 clicked!")
  await userCard.expectSecondaryActionMenuClosed()
})
