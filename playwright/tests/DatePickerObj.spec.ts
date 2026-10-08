import { test } from "../fixtures/CustomTest"

test("DatePickerObj works by label", async ({ datePickerPage }) => {
  const datePicker = datePickerPage.DatePickerByLabel

  await datePicker.expectVisible()
  await datePicker.expectEnabled()
  await datePicker.expectNoValidationError()
  await datePicker.expectPlaceholder("Pick value from date picker one")
  await datePicker.expectHiddenValue("")

  await datePicker.selectDate("25 December 2025")
  await datePicker.expectValue("December 25, 2025")
  await datePicker.expectHiddenValue(/2025-12-25/)

  await datePicker.clear()
  await datePicker.expectPlaceholder("Pick value from date picker one")
  await datePicker.expectHiddenValue("")
})

test("DatePickerObj works by placeholder", async ({ datePickerPage }) => {
  const datePicker = datePickerPage.DatePickerByPlaceholder

  await datePicker.expectVisible()
  await datePicker.expectPlaceholder("Pick value from date picker two")

  await datePicker.selectDate("24 December 2025")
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

test("DatePickerObj can navigate between months and years", async ({ datePickerPage }) => {
  const datePicker = datePickerPage.DatePickerByLabel

  await datePicker.goToNextMonth()
  await datePicker.selectDate("15 January 2026")
  await datePicker.expectValue("January 15, 2026")

  await datePicker.goToPreviousMonth()
  await datePicker.selectDate("20 December 2025")
  await datePicker.expectValue("December 20, 2025")

  await datePicker.goToNextYear()
  await datePicker.selectDate("20 December 2026")
  await datePicker.expectValue("December 20, 2026")

  await datePicker.goToPreviousYear()
  await datePicker.selectDate("20 December 2025")
  await datePicker.expectValue("December 20, 2025")
})

// The showcase pickers open on December 2025, whose grid runs from Monday 1 December to Sunday 4 January
test("DatePickerObj selects dates outside the month shown", async ({ datePickerPage }) => {
  const datePicker = datePickerPage.DatePickerByLabel

  await datePicker.selectDate("30 November 2025")
  await datePicker.expectValue("November 30, 2025")

  await datePicker.selectDate("5 January 2026")
  await datePicker.expectValue("January 5, 2026")

  await datePicker.selectDate("20 March 2027")
  await datePicker.expectValue("March 20, 2027")

  await datePicker.selectDate("10 October 2024")
  await datePicker.expectValue("October 10, 2024")
})

test("DatePickerObj selects a padding day in the month it belongs to", async ({ datePickerPage }) => {
  const datePicker = datePickerPage.DatePickerByLabel

  // Shown as an outside day in December's grid
  await datePicker.selectDate("2 January 2026")
  await datePicker.expectValue("January 2, 2026")

  // Now open on January, whose grid starts on Monday 29 December
  await datePicker.selectDate("31 December 2025")
  await datePicker.expectValue("December 31, 2025")
})

test("DatePickerObj selects dates outside the month shown on a DateTimePicker", async ({ datePickerPage }) => {
  const datePicker = datePickerPage.DateTimePicker

  await datePicker.selectDate("30 November 2025")
  await datePicker.setTime("12:47:15")
  await datePicker.expectValue("30/11/2025 12:47:15")
})

test("DatePickerObj can set time on a DateTimePicker", async ({ datePickerPage }) => {
  const datePicker = datePickerPage.DateTimePicker

  await datePicker.selectDate("25 December 2025")
  await datePicker.setTime("12:47:15")
  await datePicker.expectValue("25/12/2025 12:47:15")
})

test("DatePickerObj shows validation error", async ({ datePickerPage }) => {
  const datePicker = datePickerPage.DatePickerWithValidation

  await datePicker.expectVisible()
  await datePicker.expectNoValidationError()

  await datePicker.selectDate("24 December 2025")
  await datePicker.expectValue("December 24, 2025")
  await datePicker.expectNoValidationError()

  await datePicker.selectDate("25 December 2025")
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
