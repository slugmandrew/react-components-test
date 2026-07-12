import { test } from "../fixtures/CustomTest"

test("DatePickerObj works by label", async ({ datePickerPage }) => {
  const datePicker = datePickerPage.DatePickerByLabel

  await datePicker.expectVisible()
  await datePicker.expectEnabled()
  await datePicker.expectNoValidationError()
  await datePicker.expectPlaceholder("Pick value from date picker one")
  await datePicker.expectHiddenValue("")

  await datePicker.selectDate(new Date("2025-12-25"))
  await datePicker.expectValue("December 25, 2025")
  await datePicker.expectHiddenValue("2025-12-25T00:00:00.000Z")

  await datePicker.clear()
  await datePicker.expectPlaceholder("Pick value from date picker one")
  await datePicker.expectHiddenValue("")
})

test("DatePickerObj works by placeholder", async ({ datePickerPage }) => {
  const datePicker = datePickerPage.DatePickerByPlaceholder

  await datePicker.expectVisible()
  await datePicker.expectPlaceholder("Pick value from date picker two")

  await datePicker.selectDate(new Date("2025-12-24"))
  await datePicker.expectValue("December 24, 2025")
})

test("DatePickerObj can be opened and closed", async ({ datePickerPage }) => {
  const datePicker = datePickerPage.DatePickerByLabel

  await datePicker.expectVisible()
  await datePicker.open()
  await datePicker.expectOpen()
  await datePicker.close()
  await datePicker.expectClosed()
})

test("DatePickerObj shows validation error", async ({ datePickerPage }) => {
  const datePicker = datePickerPage.DatePickerWithValidation

  await datePicker.expectVisible()
  await datePicker.expectNoValidationError()

  await datePicker.selectDate(new Date("2025-12-24"))
  await datePicker.expectValue("December 24, 2025")
  await datePicker.expectNoValidationError()

  await datePicker.selectDate(new Date("2025-12-25"))
  await datePicker.expectValue("December 25, 2025")
  await datePicker.expectValidationError("Date is unavailable")
})

test("DatePickerObj works with disabled fields", async ({ datePickerPage }) => {
  const datePicker = datePickerPage.DisabledDatePicker

  await datePicker.expectVisible()
  await datePicker.expectDisabled()
  await datePicker.expectNoValidationError()
  await datePicker.expectValue("December 25, 2025")
})
