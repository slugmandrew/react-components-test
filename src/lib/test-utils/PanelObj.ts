import { expect, Locator, Page } from "@playwright/test"
import { WrappedLocator } from "./WrappedLocator"
import { InputObj } from "./InputObj"
import { SelectObj } from "./SelectObj"
import { MultiSelectObj } from "./MultiSelectObj"

/**
 * A test utility class for interacting with plain old panels that can contain other elements.
 */
export class PanelObj extends WrappedLocator {
  readonly page: Page

  constructor(page: Page, root: Locator, name: string) {
    super(root, name)
    this.page = page
  }

  /**
   * Get a PanelObj by its test ID. Useful for testing vanilla panels that are not Modals or Side Drawers.
   * @param page The Playwright page object
   * @param testId The test ID of the panel
   * @returns A PanelObj representing the panel
   */
  static getByTestId = (page: Page, testId: string): PanelObj => {
    const root = page.getByTestId(testId)
    return new PanelObj(page, root, "Panel")
  }

  /* Find form elements inside */

  /**
   * Finds a button by its accessible name within the root locator.
   */
  button = (name: string): Locator => this.root.getByRole("button", { name, exact: true })

  /**
   * Finds an input field (textbox) by its accessible label within the root locator.
   */
  inputByLabel = (label: string): InputObj => InputObj.getByLabel(this.page, label, this.root)

  /**
   * Finds an item by placeholder text within the root locator.
   * @param placeholder The placeholder text of the input field to find
   */
  inputByPlaceholder = (placeholder: string): Locator => this.root.getByPlaceholder(placeholder, { exact: true })

  /**
   * Finds a select dropdown by its associated label within the root locator.
   * @param label The label text of the select to find
   */
  selectByLabel = (label: string): SelectObj => SelectObj.getByLabel(this.page, label, this.root)

  /**
   * Finds a select dropdown by its placeholder text within the root locator.
   * @param placeholder The placeholder text of the select to find
   */
  selectByPlaceholder = (placeholder: string): SelectObj => SelectObj.getByPlaceholder(this.page, placeholder, this.root)

  /**
   * Finds a multi-select dropdown by its associated label within the root locator.
   * @param label The label text of the multi-select to find
   */
  multiSelectByLabel = (label: string): MultiSelectObj => MultiSelectObj.getByLabel(this.page, label, this.root)

  /**
   * Finds a multi-select dropdown by its placeholder text within the root locator.
   * @param placeholder The placeholder text of the multi-select to find
   */
  multiSelectByPlaceholder = (placeholder: string): MultiSelectObj => MultiSelectObj.getByPlaceholder(this.page, placeholder, this.root)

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
   * @param label The label text of the checkbox to find
   */
  checkbox = (label: string): Locator => this.root.getByRole("checkbox", { name: label, exact: true })

  /* Perform common assertions (async) */

  /**
   * Checks if the root locator contains the specified text.
   * @param text The text to check for
   */
  containsText = async (text: string) => await expect(this.root, `${this.name} should contain text: ${text}`).toContainText(text)
}
