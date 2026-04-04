import { expect, Locator, Page } from "@playwright/test"
import { Container, WrappedLocator } from "./WrappedLocator"
import { HasValidation } from "./HasValidation"

/**
 * A test utility class for interacting with plain old panels that can contain other elements.
 *
 * Treats the control as a radio-group-like component:
 * - selects options by their visible label
 * - asserts selected value via the underlying radio input
 * - supports validation checks through Mantine InputWrapper
 */
export class SegmentedControlObj extends WrappedLocator implements HasValidation {
  private readonly control: Locator
  private readonly inputs: Locator
  private readonly labels: Locator

  protected constructor(firstInput: Locator) {
    const root = firstInput.locator("xpath=ancestor::*[contains(@class,'mantine-InputWrapper-root')][1]")
    const control = firstInput.locator("xpath=ancestor::*[contains(@class,'mantine-SegmentedControl-root')][1]")

    super(root, "SegmentedControl")

    this.control = control
    this.inputs = control.locator(".mantine-SegmentedControl-input")
    this.labels = control.locator(".mantine-SegmentedControl-label")
  }

  /**
   * Get a SegmentedControlObj by its associated label.
   * Assumes the SegmentedControl is wrapped in Mantine InputWrapper.
   */
  static getByLabel(page: Page, label: string, container?: Container): SegmentedControlObj {
    const scope = container ?? page
    const wrapper = scope
      .locator(".mantine-InputWrapper-root")
      .filter({
        has: scope.locator(".mantine-InputWrapper-label").filter({
          hasText: new RegExp(`^\\s*${SegmentedControlObj.escapeRegex(label)}\\s*$`),
        }),
      })
      .first()

    const firstInput = wrapper.locator(".mantine-SegmentedControl-input").first()
    return new SegmentedControlObj(firstInput)
  }

  /**
   * Get a SegmentedControlObj by one of its option labels.
   * Useful when there is no external field label.
   */
  static getByOption(page: Page, optionLabel: string, container?: Container): SegmentedControlObj {
    const scope = container ?? page
    const input = scope.getByRole("radio", { name: optionLabel, exact: true }).first()

    return new SegmentedControlObj(input)
  }

  /**
   * Select an option by its visible label.
   */
  async select(optionLabel: string): Promise<void> {
    await this.getOptionLabel(optionLabel).click()
  }

  /**
   * Focus the currently selected option, or the first option if nothing is selected.
   */
  async focus(): Promise<void> {
    const checked = this.control.locator(".mantine-SegmentedControl-input:checked")
    if ((await checked.count()) > 0) {
      await checked.first().focus()
      return
    }

    await this.inputs.first().focus()
  }

  /**
   * Press a key on the currently selected option, or the first option if nothing is selected.
   */
  async press(key: string): Promise<void> {
    const checked = this.control.locator(".mantine-SegmentedControl-input:checked")
    if ((await checked.count()) > 0) {
      await checked.first().press(key)
      return
    }

    await this.inputs.first().press(key)
  }

  /**
   * Clicks the control itself by clicking the currently selected label,
   * or the first label if nothing is selected.
   */
  async click(): Promise<void> {
    const checkedValue = await this.getValue()
    if (checkedValue) {
      const checkedInput = this.control.locator(`.mantine-SegmentedControl-input[value="${checkedValue}"]`)
      const id = await checkedInput.getAttribute("id")
      if (id) {
        await this.control.locator(`label[for="${id}"]`).click()
        return
      }
    }

    await this.labels.first().click()
  }

  /**
   * Asserts that the SegmentedControl is visible.
   */
  override expectVisible = async () => {
    await expect(this.control, `${this.name} should be visible`).toBeVisible()
  }

  /**
   * Asserts that the SegmentedControl is not visible.
   */
  override expectNotVisible = async () => {
    await expect(this.control, `${this.name} should not be visible`).not.toBeVisible()
  }

  /**
   * Asserts that the specified option is selected.
   */
  async expectValue(optionLabel: string): Promise<void> {
    await expect(this.getOptionInput(optionLabel), `${this.name} should have selected option "${optionLabel}"`).toBeChecked()
  }

  /**
   * Returns the current selected value attribute, or null if nothing is selected.
   */
  async getValue(): Promise<string | null> {
    const checked = this.control.locator(".mantine-SegmentedControl-input:checked").first()
    return (await checked.count()) > 0 ? checked.getAttribute("value") : null
  }

  /**
   * Asserts that the control has exactly the specified visible options.
   */
  async expectOptions(...expectedOptions: string[]): Promise<void> {
    const count = expectedOptions.length
    await expect(this.labels, `${this.name} option count should be ${count}`).toHaveCount(count)

    const actual = (await this.labels.allInnerTexts()).map((x) => x.trim()).sort()
    const expected = [...expectedOptions].sort()

    expect(actual, `${this.name} options should be [${expected.join(", ")}], got [${actual.join(", ")}]`).toEqual(expected)
  }

  /**
   * Asserts that the entire SegmentedControl is enabled.
   * Checks that all underlying radio inputs are enabled.
   */
  async expectEnabled(): Promise<void> {
    const count = await this.inputs.count()
    for (let i = 0; i < count; i++) {
      await expect(this.inputs.nth(i), `${this.name} option ${i} should be enabled`).toBeEnabled()
    }
  }

  /**
   * Asserts that the entire SegmentedControl is disabled.
   * Checks that all underlying radio inputs are disabled.
   */
  async expectDisabled(): Promise<void> {
    const count = await this.inputs.count()
    for (let i = 0; i < count; i++) {
      await expect(this.inputs.nth(i), `${this.name} option ${i} should be disabled`).toBeDisabled()
    }
  }

  /**
   * Asserts that a specific option is enabled.
   */
  async expectOptionEnabled(optionLabel: string): Promise<void> {
    await expect(this.getOptionInput(optionLabel), `${this.name} option "${optionLabel}" should be enabled`).toBeEnabled()
  }

  /**
   * Asserts that a specific option is disabled.
   */
  async expectOptionDisabled(optionLabel: string): Promise<void> {
    await expect(this.getOptionInput(optionLabel), `${this.name} option "${optionLabel}" should be disabled`).toBeDisabled()
  }

  /**
   * Asserts that there is no validation error present.
   */
  async expectNoValidationError(): Promise<void> {
    const errorLocator = this.root.locator(".mantine-InputWrapper-error")
    await expect(errorLocator, `${this.name} should have no validation error`).not.toBeVisible()
  }

  /**
   * Asserts that there is a validation error with the specified message.
   */
  async expectValidationError(message: string): Promise<void> {
    const errorLocator = this.root.locator(".mantine-InputWrapper-error").filter({ hasText: message })

    await expect(errorLocator, `${this.name} should have validation error: "${message}"`).toBeVisible()
  }

  /**
   * Asserts that the control is required.
   * Note: this checks the first radio input.
   */
  async expectRequired(): Promise<void> {
    await expect(this.inputs.first(), `${this.name} should be required`).toHaveAttribute("required")
  }

  /**
   * Asserts that the control is not required.
   * Note: this checks the first radio input.
   */
  async expectNotRequired(): Promise<void> {
    await expect(this.inputs.first(), `${this.name} should not be required`).not.toHaveAttribute("required")
  }

  private getOptionInput(optionLabel: string): Locator {
    return this.control.getByRole("radio", { name: optionLabel, exact: true })
  }

  private getOptionLabel(optionLabel: string): Locator {
    return this.labels
      .filter({
        hasText: new RegExp(`^\\s*${SegmentedControlObj.escapeRegex(optionLabel)}\\s*$`),
      })
      .first()
  }

  private static escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  }
}
