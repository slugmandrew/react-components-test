import { Locator, expect } from "@playwright/test"
import { Container, WrappedLocator } from "./WrappedLocator"

/**
 * A test utility class for checking loading indicators.
 * @see WrappedLocator
 */
export class LoadingSpinnerObj extends WrappedLocator {
  readonly Status: Locator

  constructor(root: Locator) {
    super(root, "LoadingSpinner")
    this.Status = this.root.getByRole("status")
  }

  /**
   * Get a loading indicator within a page or parent locator.
   * @param container The page or parent locator containing the indicator
   */
  static get(container: Container) {
    const root = container.getByTestId("LoadingSpinner")
    return new LoadingSpinnerObj(root)
  }

  /**
   * Checks the accessible loading message.
   * @param label The expected loading message
   */
  expectLabel = async (label: string) => {
    await expect(this.Status, `${this.name} should have accessible label ${label}`).toHaveAccessibleName(label)
  }
}
