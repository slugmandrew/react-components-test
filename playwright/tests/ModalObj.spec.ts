import { expect, test } from "playwright/fixtures/CustomTest"

test("ModalObj - ConfirmationModal confirm works", async ({ modalPage }) => {
  await modalPage.ConfirmationModalButton.click()
  const modal = modalPage.ConfirmationModal
  await modal.expectVisible()
  await modal.containsText("Are you sure you want to proceed?")
  await modal.confirm()
  await modalPage.expectToast("Confirmed ConfirmationModal")
  await modal.expectNotVisible()
})

test("ModalObj - ConfirmationModal cancel works", async ({ modalPage }) => {
  await modalPage.ConfirmationModalButton.click()
  const modal = modalPage.ConfirmationModal
  await modal.expectVisible()
  await modal.containsText("Are you sure you want to proceed?")
  await modal.cancel()
  await modalPage.expectToast("Closed ConfirmationModal")
  await modal.expectNotVisible()
})

test("ModalObj - ConfirmationModal 'X' works", async ({ modalPage }) => {
  await modalPage.ConfirmationModalButton.click()
  const modal = modalPage.ConfirmationModal
  await modal.expectVisible()
  await modal.containsText("Are you sure you want to proceed?")
  await modal.x()
  await modalPage.expectToast("Closed ConfirmationModal")
  await modal.expectNotVisible()
})

test("ModalObj - InfoModal close works", async ({ modalPage }) => {
  await modalPage.InfoModalButton.click()
  const modal = modalPage.InfoModal
  await modal.expectVisible()
  await modal.containsText("Just some information for you.")
  await modal.x()
  await modalPage.expectToast("Closed InfoModal")
  await modal.expectNotVisible()
})

test("ModalObj - InfoModal 'X' works", async ({ modalPage }) => {
  await modalPage.InfoModalButton.click()
  const modal = modalPage.InfoModal
  await modal.expectVisible()
  await modal.containsText("Just some information for you.")
  await modal.x()
  await modalPage.expectToast("Closed InfoModal")
  await modal.expectNotVisible()
})

test("ModalObj - Button inside works", async ({ modalPage }) => {
  await modalPage.ConfirmationModalButton.click()
  const modal = modalPage.ConfirmationModal
  await modal.expectVisible()
  const buttonInside = modal.button("Button")
  await buttonInside.click()
  // Check we have the correct button
  await modalPage.expectToast("Button inside ConfirmationModal clicked")
  await modal.expectVisible()
})

test("ModalObj - Input inside works", async ({ modalPage }) => {
  await modalPage.ConfirmationModalButton.click()
  const modal = modalPage.ConfirmationModal
  await modal.expectVisible()
  const inputInside = modal.inputField("Input Field")
  // Check we have the correct input
  await expect(inputInside).toHaveValue("This is inside the modal")
  await inputInside.fill("Test input")
  await expect(inputInside).toHaveValue("Test input")
  await modal.expectVisible()
})

test("ModalObj - Checkbox inside works", async ({ modalPage }) => {
  await modalPage.ConfirmationModalButton.click()
  const modal = modalPage.ConfirmationModal
  await modal.expectVisible()
  const checkboxInside = modal.checkbox("Checkbox Field")
  // Check we have the correct checkbox
  await expect(checkboxInside).not.toBeChecked()
  await checkboxInside.check()
  await expect(checkboxInside).toBeChecked()
  await modal.expectVisible()
})
