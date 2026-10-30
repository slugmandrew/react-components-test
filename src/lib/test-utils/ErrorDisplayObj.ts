import { Locator, expect } from "@playwright/test"
import { Container, WrappedLocator } from "./WrappedLocator"
import { ErrorReferenceObj } from "./ErrorReferenceObj"

/**
 * A test utility class for checking error displays and retry actions.
 * @see WrappedLocator
 */
export class ErrorDisplayObj extends WrappedLocator {
  readonly Heading: Locator
  readonly Reference: ErrorReferenceObj

  constructor(root: Locator) {
    super(root, "ErrorDisplay")
    this.Heading = this.root.getByRole("heading")
    this.Reference = ErrorReferenceObj.get(this.root)
  }

  /**
   * Get an error display within a page or parent locator.
   * @param container The page or parent locator containing the display
   */
  static get(container: Container) {
    const root = container.getByTestId("ErrorDisplay")
    return new ErrorDisplayObj(root)
  }

  /**
   * Checks the error title.
   * @param title The expected title
   */
  expectTitle = async (title: string) => {
    await expect(this.Heading, `${this.name} title should be ${title}`).toHaveText(title)
  }

  /**
   * Checks the error message.
   * @param message The expected message
   */
  expectMessage = async (message: string) => {
    await expect(this.root, `${this.name} should contain message ${message}`).toContainText(message)
  }

  /**
   * Clicks the retry action after checking it is enabled.
   * @param label The accessible name of the retry button
   */
  retry = async (label = "Try again") => {
    const button = this.root.getByRole("button", { name: label, exact: true })
    await expect(button, `${this.name} retry button should be enabled`).toBeEnabled()
    await button.click()
  }
}
