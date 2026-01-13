import { test } from "playwright/fixtures/CustomTest"

test("ActionCardObj works", async ({ actionCardPage }) => {
  const actionCard = actionCardPage.ActionCardOne
  await actionCard.expectVisible()
  await actionCard.expectEnabled() // Enabled means the card is not 'ghosted' visually (and also unclickable)
  await actionCard.expectClickable() // Clickable means the card has role="button" (it has a primary action)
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

test("ActionCardObj is disabled", async ({ actionCardPage }) => {
  const actionCard = actionCardPage.ActionCardThree
  await actionCard.expectDisabled()
})

test("ActionCardObj secondary actions work without primary action", async ({ actionCardPage }) => {
  const actionCard = actionCardPage.ActionCardFour
  await actionCard.expectNotClickable()
  await actionCard.triggerSecondaryAction("Secondary Action 1")
  await actionCardPage.expectToast("Secondary Action 1 clicked!")
  await actionCard.expectSecondaryActionMenuClosed()
})
