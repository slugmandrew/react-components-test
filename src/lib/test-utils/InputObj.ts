import { WrappedLocator } from "./WrappedLocator"
import { expect, Locator, Page } from "@playwright/test"
import { HasValidation } from "./HasValidation"

/**
 * Base class for input-like components.
 * Provides common functionality to check for validation errors and also proxies common input actions.
 */
export class InputObj extends WrappedLocator implements HasValidation {
  protected readonly page: Page
  protected readonly input: Locator

  // We'll proxy these Locator methods to the input
  fill: Locator["fill"]
  clear: Locator["clear"]
  focus: Locator["focus"]
  blur: Locator["blur"]
  click: Locator["click"]
  press: Locator["press"]
  hover: Locator["hover"]

  protected constructor(page: Page, input: Locator, name: string) {
    const root = page.locator(".mantine-InputWrapper-root").filter({ has: input })
    super(root, name)
    this.page = page
    this.input = input

    // Essentially proxy all common Locator methods we might want to use on inputs
    this.fill = this.input.fill.bind(this.input)
    this.clear = this.input.clear.bind(this.input)
    this.focus = this.input.focus.bind(this.input)
    this.blur = this.input.blur.bind(this.input)
    this.click = this.input.click.bind(this.input)
    this.press = this.input.press.bind(this.input)
    this.hover = this.input.hover.bind(this.input)
  }

  static getByLabel(page: Page, label: string): InputObj {
    const input = page.getByRole("textbox", { name: label, exact: true })
    return new InputObj(page, input, "InputObj")
  }

  static getByPlaceholder(page: Page, placeholder: string): InputObj {
    const input = page.getByPlaceholder(placeholder, { exact: true })
    return new InputObj(page, input, "InputObj")
  }

  async expectValue(value: string) {
    await expect(this.input, `${this.name} should have value "${value}"`).toHaveValue(value)
  }

  async expectNoValidationError() {
    const errorLocator = this.root.locator(`.mantine-InputWrapper-error`)
    await expect(errorLocator, `${this.name} should have no validation error`).not.toBeVisible()
  }

  async expectValidationError(message: string) {
    const errorLocator = this.root.locator(`.mantine-InputWrapper-error`).filter({ hasText: message })
    await expect(errorLocator, `${this.name} should have validation error: "${message}"`).toBeVisible()
  }
}
