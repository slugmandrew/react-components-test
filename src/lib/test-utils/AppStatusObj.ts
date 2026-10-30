import { Locator, expect } from "@playwright/test"
import { Container, WrappedLocator } from "./WrappedLocator"
import { LoadingSpinnerObj } from "./LoadingSpinnerObj"

/**
 * A test utility class for full-page status messages and retry actions.
 * @see WrappedLocator
 */
export class AppStatusObj extends WrappedLocator {
  readonly Loading: LoadingSpinnerObj

  constructor(root: Locator) {
    super(root, "AppStatus")
    this.Loading = LoadingSpinnerObj.get(this.root)
  }

  /**
   * Get a page status within a page or parent locator.
   * @param container The page or parent locator containing the status
   */
  static get(container: Container) {
    const root = container.getByTestId("AppStatus")
    return new AppStatusObj(root)
  }

  /**
   * Checks the status message.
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
