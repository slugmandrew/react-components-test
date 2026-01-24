import { expect, Locator } from "@playwright/test"

/**
 * A base class that wraps a Playwright Locator and provides common methods
 * for finding elements and performing expectations within that locator.
 */
export class WrappedLocator {
  // The root locator that this class wraps.
  protected readonly root: Locator
  // A descriptive name for the locator, used in error messages.
  protected readonly name: string

  constructor(root: Locator, name: string) {
    this.root = root
    this.name = name
  }

  /* Find form elements inside */

  /**
   * Finds a button by its accessible name within the root locator.
   */
  button = (name: string): Locator => this.root.getByRole("button", { name, exact: true })

  /**
   * Finds an input field (textbox) by its accessible label within the root locator.
   */
  inputField = (label: string): Locator => this.root.getByRole("textbox", { name: label, exact: true })

  /**
   * Finds an item by placeholder text within the root locator.
   * @param placeholder The placeholder text of the input field to find
   */
  inputFieldByPlaceholder = (placeholder: string): Locator => this.root.getByPlaceholder(placeholder, { exact: true })

  /**
   * Finds an element by its test ID within the root locator.
   * @param id The test ID of the element to find
   */
  testId = (id: string): Locator => this.root.getByTestId(id)

  /**
   * Finds a checkbox card by its label within the root locator.
   */
  checkboxCard = (label: string): Locator => this.root.getByRole("checkbox", { name: `${label}-CheckboxCard`, exact: true })

  /**
   * Finds a checkbox by its label within the root locator.
   * @param label
   */
  checkbox = (label: string): Locator => this.root.getByRole("checkbox", { name: label, exact: true })

  /* Perform common assertions (async) */

  /**
   * Checks if the root locator contains the specified text.
   * @param text
   */
  containsText = async (text: string) => await expect(this.root, `${this.name} should contain text: ${text}`).toContainText(text)

  /**
   * Asserts that the root locator is visible.
   */
  expectVisible = async () => await expect(this.root, `${this.name} should be visible`).toBeVisible()

  /**
   * Asserts that the root locator is not visible.
   */
  expectNotVisible = async () => await expect(this.root, `${this.name} should not be visible`).not.toBeVisible()
}
