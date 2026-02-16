import { test } from "../fixtures/CustomTest"

test("InputObj works by for text input", async ({ inputPage }) => {
  const input = inputPage.TextInput
  await input.expectVisible()
  await input.expectEnabled()
  await input.expectNoValidationError()
  await input.expectNotRequired()

  // Fill valid value
  await input.fill("Valid Input")
  await input.expectValue("Valid Input")

  // Clear input
  await input.clear()
  await input.expectValue("")

  // Fill invalid value to trigger validation error
  await input.fill("Zig a zig, ah!")
  await input.expectValue("Zig a zig, ah!")
  await input.expectValidationError("Can not start with Z")
})

test("InputObj works by for number input", async ({ inputPage }) => {
  const input = inputPage.NumberInput
  await input.expectVisible()
  await input.expectEnabled()
  await input.expectNoValidationError()
  await input.expectNotRequired()

  // Fill valid value
  await input.fill("42")
  await input.expectValue("42")

  // Clear input
  await input.clear()
  await input.expectValue("")

  // Fill invalid value to trigger validation error
  await input.fill("0")
  await input.expectValue("0")
  await input.expectValidationError("Can not be zero")
})

test("InputObj works by for date input", async ({ inputPage }) => {
  const input = inputPage.DateInput
  await input.expectVisible()
  await input.expectEnabled()
  await input.expectNoValidationError()
  await input.expectNotRequired()

  // Fill valid value
  await input.fill("2025-12-25")
  await input.expectValue("2025-12-25")

  // Clear input
  await input.clear()
  await input.expectValue("")

  // Fill invalid value to trigger validation error
  await input.fill("2035-01-01")
  await input.expectValue("2035-01-01")
  await input.expectValidationError("Can not be later than 2030")
})

test("InputObj works by for time input", async ({ inputPage }) => {
  const input = inputPage.TimeInput
  await input.expectVisible()
  await input.expectEnabled()
  await input.expectNoValidationError()
  await input.expectNotRequired()

  // Fill valid value
  await input.fill("10:30")
  await input.expectValue("10:30")

  // Clear input
  await input.clear()
  await input.expectValue("")

  // Fill invalid value to trigger validation error
  await input.fill("08:00")
  await input.expectValue("08:00")
  await input.expectValidationError("Time must be after 09:00")
})

test("InputObj works by for password input", async ({ inputPage }) => {
  const input = inputPage.PasswordInput
  await input.expectVisible()
  await input.expectEnabled()
  await input.expectNoValidationError()
  await input.expectNotRequired()

  // Fill valid value
  await input.fill("StrongPass123")
  await input.expectValue("StrongPass123")

  // Clear input
  await input.clear()
  await input.expectValue("")

  // Fill invalid value to trigger validation error
  await input.fill("short")
  await input.expectValue("short")
  await input.expectValidationError("Password must be at least 8 characters")
})

/**
 * Checks that we don't need to pass the asterisk as part of the label
 */
test("InputObj works with required fields", async ({ inputPage }) => {
  const input = inputPage.RequiredInput
  await input.expectVisible()
  await input.expectEnabled()
  await input.expectNoValidationError()

  // Test the expectAttribute method with both presence and value checks
  await input.expectAttribute("data-variant", "default")
  await input.expectAttribute("aria-invalid") // Note: Passes when aria-invalid is set to "true" or "false" (only checks for the presence of the attribute)

  await input.expectRequired()
})

test("InputObj works with disabled fields", async ({ inputPage }) => {
  const input = inputPage.DisabledInput
  await input.expectVisible()
  await input.expectDisabled()
  await input.expectNoValidationError()
})
