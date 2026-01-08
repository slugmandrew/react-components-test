import { test } from "playwright/fixtures/CustomTest"

test("ActionCardObj works", async ({ actionCardPage }) => {
  const actionCard = actionCardPage.ActionCardOne
  await actionCard.expectVisible()
  await actionCard.isEnabled()
  await actionCard.expectPrimaryText("Action Card 1")
  await actionCard.expectSecondaryText("This is the first action card.")
  await actionCard.expectNoSecondaryActions()
})

test("ActionCardObj has secondary actions", async ({ actionCardPage }) => {
  const actionCard = actionCardPage.ActionCardTwo
  await actionCard.triggerSecondaryAction("Secondary Action 1")
  await actionCardPage.expectToast("Secondary Action 1 clicked!")
  await actionCard.expectSecondaryActionMenuClosed()
})
