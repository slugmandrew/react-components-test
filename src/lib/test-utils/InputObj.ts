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

  protected constructor(container: Page | Locator, input: Locator) {
    const root = container.locator(".mantine-InputWrapper-root").filter({ has: input })
    super(root, "Input")
    this.input = input

    // Proxy to the input, not the root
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
   * @param page The Playwright Page object
   * @param label The label text associated with the input
   * @param container The container to search within (Page or Locator)
   */
  static getByLabel(page: Page, label: string, container?: Container): InputObj {
    const scope = container ?? page
    const input = scope.getByRole("textbox", { name: label, exact: true })
    return new InputObj(page, input)
  }

  /**
   * Get an InputObj by its placeholder text.
   * @param page The Playwright Page object
   * @param placeholder The placeholder text of the input
   * @param container The container to search within (Page or Locator)
   */
  static getByPlaceholder(page: Page, placeholder: string, container?: Container): InputObj {
    const scope = container ?? page
    const input = scope.getByPlaceholder(placeholder, { exact: true })
    return new InputObj(page, input)
  }

  /**
   * Asserts that the input is visible. Overrides the base implementation to check the input element,
   * rather than the wrapper.
   */
  override expectVisible = async () => {
    await expect(this.input, `${this.name} should be visible`).toBeVisible()
  }

  /**
   * Asserts that the input is not visible. Overrides the base implementation to check the input element,
   * rather than the wrapper.
   */
  override expectNotVisible = async () => {
    await expect(this.input, `${this.name} should not be visible`).not.toBeVisible()
  }

  /**
   * Asserts that the input has the specified value.
   * @param value The expected value.
   */
  async expectValue(value: string) {
    await expect(this.input, `${this.name} should have value "${value}"`).toHaveValue(value)
  }

  /**
   * Asserts that the input has the specified attribute with the given value.
   * @param name The attribute name.
   * @param value The expected attribute value.
   */
  async expectAttribute(name: string, value: string) {
    await expect(this.input, `${this.name} should have attribute ${name}="${value}"`).toHaveAttribute(name, value)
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
