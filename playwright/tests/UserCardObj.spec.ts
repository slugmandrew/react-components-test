import { test } from "playwright/fixtures/CustomTest"
import { UserCardObj } from "testing/UserCardObj"

test("UserCardObj works", async ({ userCardPage }) => {
  const userCard = userCardPage.UserCardOne
  await userCard.expectVisible()
  await userCard.expectEnabled()
  await userCard.expectNoSecondaryActions()
  await userCard.click()
  await userCardPage.expectToast("User Card 1 clicked!")
})

test("UserCardObj has secondary actions", async ({ userCardPage }) => {
  const userCard = userCardPage.UserCardTwo
  await userCard.expectEnabled()
  await userCard.click()
  await userCardPage.expectToast("User Card 2 clicked!")
  await userCard.triggerSecondaryAction("User Action 1")
  await userCardPage.expectToast("User Action 1 clicked!")
  await userCard.expectSecondaryActionMenuClosed()
})

test("UserCardObj is disabled", async ({ userCardPage }) => {
  const userCard = userCardPage.UserCardThree
  await userCard.expectDisabled()
  await userCard.click()
  await userCardPage.expectNoToast()
})

test("UserCardObj secondary actions work without primary action", async ({ userCardPage }) => {
  const userCard = userCardPage.UserCardFour
  await userCard.expectEnabled()
  await userCard.expectNotClickable()
  await userCard.triggerSecondaryAction("User Action 1")
  await userCardPage.expectToast("User Action 1 clicked!")
  await userCard.expectSecondaryActionMenuClosed()
})

test("UserCardObj has no primary action", async ({ userCardPage }) => {
  await userCardPage.UserCardOne.click()
  await userCardPage.expectToast("User Card 1 clicked!")
  await userCardPage.dismissToast("User Card 1 clicked!")
  await userCardPage.UserCardFour.click() // Has no primary action
  await userCardPage.expectNoToast()
})

test("UserCardObj static method findAllWithText works", async ({ userCardPage }) => {
  const userCards = await UserCardObj.findAllWithText(userCardPage.page, "group-one")
  test.expect(userCards.length).toBe(3)
  for (const userCard of userCards) {
    await userCard.expectVisible()
  }
})
