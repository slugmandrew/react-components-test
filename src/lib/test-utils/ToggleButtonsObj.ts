import { Locator, expect } from "@playwright/test"
import { Container, WrappedLocator } from "./WrappedLocator"

/**
 * A test utility class for interacting with labelled toggle-button groups.
 * @see WrappedLocator
 */
export class ToggleButtonsObj extends WrappedLocator {
  constructor(root: Locator) {
    super(root, "ToggleButtons")
  }

  /**
   * Get a toggle-button group by its accessible label.
   * @param container The page or parent locator containing the group
   * @param label The accessible group label
   */
  static getByLabel(container: Container, label: string) {
    const root = container.getByRole("group", { name: label, exact: true })
    return new ToggleButtonsObj(root)
  }

  /**
   * Selects an option after checking it is enabled.
   * @param label The accessible name of the option button
   */
  select = async (label: string) => {
    const button = this.root.getByRole("button", { name: label, exact: true })
    await expect(button, `${this.name} option ${label} should be enabled`).toBeEnabled()
    await button.click()
  }

  /**
   * Checks that an option is selected.
   * @param label The accessible name of the option button
   */
  expectSelected = async (label: string) => {
    await expect(this.root.getByRole("button", { name: label, exact: true }), `${this.name} option ${label} should be selected`).toHaveAttribute(
      "aria-pressed",
      "true",
    )
  }
}
