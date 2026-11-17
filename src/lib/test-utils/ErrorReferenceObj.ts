import { Locator, expect } from "@playwright/test"
import { Container, WrappedLocator } from "./WrappedLocator"

/**
 * A test utility class for reading and copying diagnostic references.
 * @see WrappedLocator
 */
export class ErrorReferenceObj extends WrappedLocator {
  readonly Input: Locator
  readonly CopyButton: Locator

  constructor(root: Locator) {
    super(root, "ErrorReference")
    this.Input = this.root.getByRole("textbox")
    this.CopyButton = this.root.getByRole("button", { name: "Copy text", exact: true })
  }

  /**
   * Get an error reference within a page or parent locator.
   * @param container The page or parent locator containing the reference
   */
  static get(container: Container) {
    const root = container.getByTestId("ErrorReference")
    return new ErrorReferenceObj(root)
  }

  /**
   * Reads the encoded reference displayed in the input.
   */
  value = async () => {
    return await this.Input.inputValue()
  }

  /**
   * Copies the reference and checks the copied feedback.
   */
  copy = async () => {
    await this.CopyButton.click()
    await expect(this.root.getByRole("button", { name: "Text copied" }), `${this.name} should show copied feedback`).toBeVisible()
  }

  /**
   * Checks the encoded reference displayed in the input.
   * @param value The expected encoded reference
   */
  expectValue = async (value: string) => {
    await expect(this.Input, `${this.name} should display the expected reference`).toHaveValue(value)
  }
}
