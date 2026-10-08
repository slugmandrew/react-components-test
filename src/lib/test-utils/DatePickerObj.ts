import { expect, Locator, Page } from "@playwright/test"
import { Container, WrappedLocator } from "./WrappedLocator"
import { HasValidation } from "./HasValidation"

type CalendarDirection = "next" | "previous"

/**
 * Page Object Model for Mantine DatePickerInput controls.
 */
export class DatePickerObj extends WrappedLocator implements HasValidation {
  private readonly page: Page
  private inputLocator: Locator
  private rootLocator: Locator
  private hiddenInputLocator: Locator
  private clearButtonLocator: Locator
  private stableLocatorsResolved = false

  // We proxy common Locator methods to the visible button input, allowing users to call them directly on the DatePickerObj.
  focus: Locator["focus"]
  blur: Locator["blur"]
  click: Locator["click"]
  press: Locator["press"]
  hover: Locator["hover"]

  private constructor(page: Page, input: Locator) {
    const root = DatePickerObj.getRootLocator(input)
    super(root, "DatePicker")

    this.page = page
    this.inputLocator = input
    this.rootLocator = root
    this.hiddenInputLocator = root.locator("xpath=following-sibling::input[@type='hidden'][1]")
    this.clearButtonLocator = root.locator(".mantine-InputClearButton-root")

    this.focus = async (...args) => (await this.getInput()).focus(...args)
    this.blur = async (...args) => (await this.getInput()).blur(...args)
    this.click = async (...args) => (await this.getInput()).click(...args)
    this.press = async (...args) => (await this.getInput()).press(...args)
    this.hover = async (...args) => (await this.getInput()).hover(...args)
  }

  get input(): Locator {
    return this.inputLocator
  }

  /**
   * Get a DatePickerObj by its associated label.
   * @param page The Playwright Page object
   * @param label The label text associated with the date picker
   * @param container The container to search within (Page or Locator)
   */
  static getByLabel(page: Page, label: string, container?: Container): DatePickerObj {
    const scope = container ?? page
    const input = scope.getByRole("button", { name: label, exact: true })
    return new DatePickerObj(page, input)
  }

  /**
   * Get a DatePickerObj by its placeholder text.
   * For an unlabeled DatePickerInput, prefer setting aria-label to the same stable text as the placeholder.
   * @param page The Playwright Page object
   * @param placeholder The placeholder text of the date picker
   * @param container The container to search within (Page or Locator)
   */
  static getByPlaceholder(page: Page, placeholder: string, container?: Container): DatePickerObj {
    const scope = container ?? page
    const input = scope.getByRole("button", { name: placeholder, exact: true })
    return new DatePickerObj(page, input)
  }

  private async getDropdown(): Promise<Locator> {
    const input = await this.getInput()
    const controlsId = await input.getAttribute("aria-controls")
    return controlsId ? this.page.locator(`[id="${DatePickerObj.escapeCssString(controlsId)}"]`) : this.page.locator("[data-dates-dropdown]").first()
  }

  private async isOpen(): Promise<boolean> {
    const input = await this.getInput()
    return (await input.getAttribute("aria-expanded")) === "true"
  }

  async open(): Promise<void> {
    const isOpen = await this.isOpen()
    if (isOpen) return

    const input = await this.getInput()
    await input.click()
    await this.expectOpen()
  }

  async close(): Promise<void> {
    const isOpen = await this.isOpen()
    if (!isOpen) return

    const input = await this.getInput()
    await input.click()
    await this.expectClosed()
  }

  /**
   * Selects a date from the calendar by its accessible day label, first moving the calendar to the month containing it.
   * Mantine's default day label format is, for example, "25 December 2025".
   * Labels in any other format (another locale, or a custom getDayAriaLabel) are clicked in whichever month is shown.
   */
  async selectDate(dateLabel: string): Promise<void> {
    await this.open()

    const dropdown = await this.getDropdown()
    const day = dropdown.getByRole("button", { name: dateLabel, exact: true })
    const inMonthDay = day.and(dropdown.locator("[data-month-level] button:not([data-outside])"))

    if ((await inMonthDay.count()) === 0) await this.showMonthOf(dateLabel, dropdown)

    await ((await inMonthDay.count()) > 0 ? inMonthDay.first() : day).click()
  }

  /**
   * Sets the time on a DateTimePicker by its HH:mm:ss value.
   * The date picker must be a DateTimePicker and a date must already be selected.
   */
  async setTime(time: string): Promise<void> {
    const [hours, minutes, seconds] = time.split(":")

    await this.open()

    const dropdown = await this.getDropdown()
    await expect(dropdown, `${this.name} dropdown`).toBeVisible()

    const timeInputs = dropdown.getByRole("spinbutton")
    const hourInput = timeInputs.nth(0)
    const minInput = timeInputs.nth(1)
    const secInput = timeInputs.nth(2)

    await hourInput.fill(hours)
    await minInput.fill(minutes)
    await secInput.fill(seconds)
  }

  /**
   * Moves the visible calendar forward by one month.
   */
  async goToNextMonth(): Promise<void> {
    await this.navigateMonths("next")
  }

  /**
   * Moves the visible calendar backward by one month.
   */
  async goToPreviousMonth(): Promise<void> {
    await this.navigateMonths("previous")
  }

  /**
   * Moves the visible calendar forward by one year.
   */
  async goToNextYear(): Promise<void> {
    await this.navigateMonths("next", 12)
  }

  /**
   * Moves the visible calendar backward by one year.
   */
  async goToPreviousYear(): Promise<void> {
    await this.navigateMonths("previous", 12)
  }

  /**
   * Clears the selected date by clicking the DatePickerInput clear button.
   */
  async clear(): Promise<void> {
    await this.resolveStableLocators()
    await this.clearButtonLocator.click()
  }

  /**
   * Asserts that the date picker dropdown is open.
   */
  async expectOpen(): Promise<void> {
    const input = await this.getInput()
    const dropdown = await this.getDropdown()
    await expect(input, `${this.name} should be expanded`).toHaveAttribute("aria-expanded", "true")
    await expect(dropdown, `${this.name} dropdown should be visible`).toBeVisible()
  }

  /**
   * Asserts that the date picker dropdown is closed.
   */
  async expectClosed(): Promise<void> {
    const input = await this.getInput()
    const dropdown = await this.getDropdown()
    await expect(input, `${this.name} should not be expanded`).toHaveAttribute("aria-expanded", "false")
    await expect(dropdown, `${this.name} dropdown should not be visible`).not.toBeVisible()
  }

  /**
   * Asserts that the visible date picker input is visible.
   */
  override expectVisible = async () => {
    const input = await this.getInput()
    await expect(input, `${this.name} should be visible`).toBeVisible()
  }

  /**
   * Asserts that the visible date picker input is not visible.
   */
  override expectNotVisible = async () => {
    const input = await this.getInput()
    await expect(input, `${this.name} should not be visible`).not.toBeVisible()
  }

  /**
   * Asserts that the visible date picker input has the specified text.
   * @param value The expected formatted value.
   */
  async expectValue(value: string): Promise<void> {
    const input = await this.getInput()
    await expect(input, `${this.name} should have value "${value}"`).toHaveText(value)
  }

  /**
   * Returns the current visible text of the date picker input.
   */
  async getValue(): Promise<string> {
    const input = await this.getInput()
    return (await input.innerText()).trim()
  }

  /**
   * Asserts that the date picker is showing the specified placeholder.
   * @param placeholder The expected placeholder text.
   */
  async expectPlaceholder(placeholder: string): Promise<void> {
    const input = await this.getInput()
    await expect(input, `${this.name} should have placeholder "${placeholder}"`).toHaveText(placeholder)
  }

  /**
   * Asserts that the hidden form input has the specified value.
   * @param value The expected hidden value.
   */
  async expectHiddenValue(value: string | RegExp): Promise<void> {
    await this.resolveStableLocators()
    await expect(this.hiddenInputLocator, `${this.name} hidden input should have value "${value}"`).toHaveValue(value)
  }

  /**
   * Asserts that the date picker has the specified attribute with an optional given value.
   * @param name The attribute name.
   * @param value The expected attribute value. Optional - if not provided, only checks for the presence of the attribute, regardless of its value.
   */
  async expectAttribute(name: string, value?: string): Promise<void> {
    const input = await this.getInput()
    value
      ? await expect(input, `${this.name} should have attribute ${name}="${value}"`).toHaveAttribute(name, value)
      : await expect(input, `${this.name} should have attribute ${name}`).toHaveAttribute(name)
  }

  /**
   * Asserts that there is no validation error present.
   */
  async expectNoValidationError(): Promise<void> {
    await this.resolveStableLocators()
    const errorLocator = this.rootLocator.locator(".mantine-InputWrapper-error")
    await expect(errorLocator, `${this.name} should have no validation error`).not.toBeVisible()
  }

  /**
   * Asserts that there is a validation error with the specified message.
   * @param message The expected validation error message.
   */
  async expectValidationError(message: string): Promise<void> {
    await this.resolveStableLocators()
    const errorLocator = this.rootLocator.locator(".mantine-InputWrapper-error").filter({ hasText: message })
    await expect(errorLocator, `${this.name} should have validation error: "${message}"`).toBeVisible()
  }

  /**
   * Asserts that the date picker is enabled.
   */
  async expectEnabled(): Promise<void> {
    const input = await this.getInput()
    await expect(input, `${this.name} should be enabled`).toBeEnabled()
  }

  /**
   * Asserts that the date picker is disabled.
   */
  async expectDisabled(): Promise<void> {
    const input = await this.getInput()
    await expect(input, `${this.name} should be disabled`).toBeDisabled()
  }

  private async getInput(): Promise<Locator> {
    await this.resolveStableLocators()
    return this.inputLocator
  }

  private async resolveStableLocators(): Promise<void> {
    if (this.stableLocatorsResolved) return

    const inputId = await this.inputLocator.getAttribute("id")

    if (inputId) {
      this.inputLocator = this.page.locator(`[id="${DatePickerObj.escapeCssString(inputId)}"]`)
      this.rootLocator = DatePickerObj.getRootLocator(this.inputLocator)
      this.hiddenInputLocator = this.rootLocator.locator("xpath=following-sibling::input[@type='hidden'][1]")
      this.clearButtonLocator = this.rootLocator.locator(".mantine-InputClearButton-root")
    }

    this.stableLocatorsResolved = true
  }

  private async navigateMonths(direction: CalendarDirection, months = 1): Promise<void> {
    await this.open()

    const dropdown = await this.getDropdown()
    const control = dropdown.locator(`[data-month-level] [data-direction="${direction}"]`).first()

    await expect(control, `${this.name} should show a ${direction} month control`).toBeVisible()

    for (let index = 0; index < months; index += 1) {
      await control.click()
    }
  }

  private async showMonthOf(dateLabel: string, dropdown: Locator): Promise<void> {
    const target = DatePickerObj.parseDayLabel(dateLabel)
    if (!target) return

    // The grid starts at most six days before the 1st, so its fifteenth day always belongs to the shown month,
    // whatever the first day of the week, and whether or not outside days are disabled or hidden
    const shownLabel = await dropdown.locator("[data-month-level]").first().locator("table button").nth(14).getAttribute("aria-label")
    const shown = shownLabel ? DatePickerObj.parseDayLabel(shownLabel) : undefined
    if (!shown) return

    const months = (target.year - shown.year) * 12 + (target.month - shown.month)
    if (months !== 0) await this.navigateMonths(months > 0 ? "next" : "previous", Math.abs(months))
  }

  /**
   * Parses a day label in Mantine's default "D MMMM YYYY" English format, e.g. "25 December 2025".
   * Returns undefined for labels in any other format.
   */
  private static parseDayLabel(label: string): { year: number; month: number } | undefined {
    const match = /^(\d{1,2}) ([A-Za-z]+) (\d{4})$/.exec(label.trim())
    const month = match ? DatePickerObj.monthNames.indexOf(match[2]) : -1
    return match && month >= 0 ? { year: Number(match[3]), month } : undefined
  }

  private static readonly monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ]

  private static getRootLocator(input: Locator): Locator {
    return input.locator("xpath=ancestor::*[contains(@class,'mantine-DatePickerInput-root') or contains(@class,'mantine-DateTimePicker-root')][1]")
  }

  private static escapeCssString(value: string): string {
    return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')
  }
}
