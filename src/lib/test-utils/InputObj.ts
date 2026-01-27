import { Container, WrappedLocator } from "./WrappedLocator"
import { expect, Locator, Page } from "@playwright/test"
import { HasValidation } from "./HasValidation"

/**
 * Base class for input-like components.
 * Provides common functionality to check for validation errors and also proxies common input actions.
 */
export class InputObj extends WrappedLocator implements HasValidation {
  protected readonly input: Locator

  // We proxy these Locator methods to the input, allowing users to call them directly on the InputObj
  fill: Locator["fill"]
  clear: Locator["clear"]
  focus: Locator["focus"]
  blur: Locator["blur"]
  click: Locator["click"]
  press: Locator["press"]
  hover: Locator["hover"]

  protected constructor(container: Page | Locator, input: Locator, name: string) {
    const root = container.locator(".mantine-InputWrapper-root").filter({ has: input })
    super(root, name)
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

  /**
   * Get an InputObj by its associated label.
   * @param container The container to search within (Page or Locator)
   * @param label The label text associated with the input
   */
  static getByLabel(container: Container, label: string): InputObj {
    const input = container.getByRole("textbox", { name: label, exact: true })
    return new InputObj(container, input, "InputObj")
  }

  /**
   * Get an InputObj by its placeholder text.
   * @param container The container to search within (Page or Locator)
   * @param placeholder The placeholder text of the input
   */
  static getByPlaceholder(container: Container, placeholder: string): InputObj {
    const input = container.getByPlaceholder(placeholder, { exact: true })
    return new InputObj(container, input, "InputObj")
  }

  /**
   * Asserts that the input has the specified value.
   * @param value
   */
  async expectValue(value: string) {
    await expect(this.input, `${this.name} should have value "${value}"`).toHaveValue(value)
  }

  /**
   * Asserts that there is no validation error present.
   */
  async expectNoValidationError() {
    const errorLocator = this.root.locator(`.mantine-InputWrapper-error`)
    await expect(errorLocator, `${this.name} should have no validation error`).not.toBeVisible()
  }

  /**
   * Asserts that there is a validation error with the specified message.
   * @param message The expected validation error message.
   */
  async expectValidationError(message: string) {
    const errorLocator = this.root.locator(`.mantine-InputWrapper-error`).filter({ hasText: message })
    await expect(errorLocator, `${this.name} should have validation error: "${message}"`).toBeVisible()
  }
}
