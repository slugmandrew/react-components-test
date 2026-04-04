import { test } from "../fixtures/CustomTest"

test("SegmentedControlObj works for basic segmented control", async ({ segmentedControlPage }) => {
  const control = segmentedControlPage.BasicSegmentedControl

  await control.expectVisible()
  await control.expectEnabled()
  await control.expectNoValidationError()
  await control.expectNotRequired()

  await control.expectOptions("React", "Angular", "Vue")

  // Select first option
  await control.select("React")
  await control.expectValue("React")

  // Select another option
  await control.select("Vue")
  await control.expectValue("Vue")

  // Select middle option
  await control.select("Angular")
  await control.expectValue("Angular")
})

test("SegmentedControlObj works with validation", async ({ segmentedControlPage }) => {
  const control = segmentedControlPage.ValidatedSegmentedControl

  await control.expectVisible()
  await control.expectEnabled()
  await control.expectNoValidationError()
  await control.expectNotRequired()

  // Select valid value
  await control.select("Approved")
  await control.expectValue("Approved")
  await control.expectNoValidationError()

  // Select invalid value to trigger validation error
  await control.select("Rejected")
  await control.expectValue("Rejected")
  await control.expectValidationError("Rejected is not allowed")
})

/**
 * Checks that we don't need to pass the asterisk as part of the label
 */
test("SegmentedControlObj works with required fields", async ({ segmentedControlPage }) => {
  const control = segmentedControlPage.RequiredSegmentedControl

  await control.expectVisible()
  await control.expectEnabled()
  await control.expectNoValidationError()
  await control.expectRequired()

  await control.expectOptions("Email", "Phone")

  await control.select("Phone")
  await control.expectValue("Phone")
})

test("SegmentedControlObj works with disabled fields", async ({ segmentedControlPage }) => {
  const control = segmentedControlPage.DisabledSegmentedControl

  await control.expectVisible()
  await control.expectDisabled()
  await control.expectNoValidationError()
})

test("SegmentedControlObj works with per-option disabled state", async ({ segmentedControlPage }) => {
  const control = segmentedControlPage.OptionDisabledSegmentedControl

  await control.expectVisible()
  await control.expectEnabled()
  await control.expectNoValidationError()

  await control.expectOptionEnabled("Daily")
  await control.expectOptionDisabled("Weekly")
  await control.expectOptionEnabled("Monthly")

  await control.select("Monthly")
  await control.expectValue("Monthly")
})
