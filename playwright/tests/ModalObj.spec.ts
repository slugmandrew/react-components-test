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
  const inputInside = modal.inputByLabel("Input Field")
  await inputInside.expectVisible()
  // Check we have the correct input
  await inputInside.expectValue("This is inside the modal")
  await inputInside.fill("Test input")
  await inputInside.expectValue("Test input")
})

test("ModalObj - Input inside validation works", async ({ modalPage }) => {
  await modalPage.ConfirmationModalButton.click()
  const modal = modalPage.ConfirmationModal
  await modal.expectVisible()
  const inputInside = modal.inputByLabel("Input Field")
  await inputInside.expectVisible()
  // Check we have the correct input
  await inputInside.expectValue("This is inside the modal")
  await inputInside.fill("")
  await inputInside.expectValue("")
  // Check for validation error
  await inputInside.expectValidationError("Required")
})

test("ModalObj - Select inside works by label", async ({ modalPage }) => {
  await modalPage.ConfirmationModalButton.click()
  const modal = modalPage.ConfirmationModal
  await modal.expectVisible()
  const selectInside = modal.selectByLabel("Select Field")
  await selectInside.expectVisible()
  // Check we have the correct select
  await selectInside.expectValue("")
  await selectInside.select("Option 2")
  await selectInside.expectValue("Option 2")
})

test("ModalObj - Select inside validation works", async ({ modalPage }) => {
  await modalPage.ConfirmationModalButton.click()
  const modal = modalPage.ConfirmationModal
  await modal.expectVisible()
  const selectInside = modal.selectByLabel("Select Field")
  await selectInside.expectVisible()
  // Check we have the correct select
  await selectInside.expectValue("")
  await selectInside.select("Option 2")
  await selectInside.expectValue("Option 2")
  // Check for validation error
  await selectInside.expectValidationError("Must select Option 1 or 3")
})

test("ModalObj - Select inside works by placeholder", async ({ modalPage }) => {
  await modalPage.ConfirmationModalButton.click()
  const modal = modalPage.ConfirmationModal
  await modal.expectVisible()
  const selectInside = modal.selectByPlaceholder("Select One")
  await selectInside.expectVisible()
  // Check we have the correct select
  await selectInside.expectValue("")
  await selectInside.select("Option 2")
  await selectInside.expectValue("Option 2")
})

test("ModalObj - MultiSelect inside works", async ({ modalPage }) => {
  await modalPage.ConfirmationModalButton.click()
  const modal = modalPage.ConfirmationModal
  await modal.expectVisible()
  const multiSelectInside = modal.multiSelectByLabel("MultiSelect Field")
  await multiSelectInside.expectVisible()
  // Check we have the correct multi-select
  await multiSelectInside.expectValues()
  await multiSelectInside.selectMultiple("Option A", "Option C")
  await multiSelectInside.expectValues("Option A", "Option C")
})

test("ModalObj - MultiSelect inside works by placeholder", async ({ modalPage }) => {
  await modalPage.ConfirmationModalButton.click()
  const modal = modalPage.ConfirmationModal
  await modal.expectVisible()
  const multiSelectInside = modal.multiSelectByPlaceholder("Select Many")
  await multiSelectInside.expectVisible()
  // Check we have the correct multi-select
  await multiSelectInside.expectValues()
  await multiSelectInside.selectMultiple("Option A", "Option C")
  await multiSelectInside.expectValues("Option A", "Option C")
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
})
