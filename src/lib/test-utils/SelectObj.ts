import { expect, Locator, Page } from "@playwright/test"
import { BaseSelectObj } from "./BaseSelectObj"
import { Container } from "./WrappedLocator"

/**h
 * Page Object Model for a Select control.
 * @see BaseSelectObj
 */
export class SelectObj extends BaseSelectObj {
  constructor(page: Page, input: Locator) {
    const root = input.locator("xpath=ancestor::*[contains(@class,'mantine-InputWrapper-root')][1]")
    // In this case, input and trigger are the same element
    super(root, page, input, input, "Select")
  }

  /**
   * Get a SelectObj by its associated label. Searches within the specified container, or the whole page if no container is provided.
   * @param page The Playwright Page object
   * @param label The label text associated with the select
   * @param container The container to search within (Page or Locator)
   */
  static getByLabel(page: Page, label: string, container?: Container): SelectObj {
    const scope = container ?? page
    // Mantine 9 exposes the Select target with role="combobox" (was an implicit "textbox" in Mantine 7)
    const input = scope.getByRole("combobox", { name: label, exact: true })
    return new SelectObj(page, input)
  }

  /**
   * Get a SelectObj by its placeholder text. Searches within the specified container, or the whole page if no container is provided.
   * @param page The Playwright Page object
   * @param placeholder The placeholder text of the select
   * @param container The container to search within (Page or Locator)
   */
  static getByPlaceholder(page: Page, placeholder: string, container?: Container): SelectObj {
    const scope = container ?? page
    const input = scope.getByPlaceholder(placeholder, { exact: true })
    return new SelectObj(page, input)
  }

  /**
   * Selects an option by its text.
   * @param optionText The text of the option to select.
   */
  async select(optionText: string) {
    await this.open()
    await this.page.getByRole("option", { name: optionText, exact: true }).click()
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
   * Asserts that the select has the specified value.
   * @param value The expected value.
   */
  async expectValue(value: string) {
    await expect(this.trigger, `${this.name} should have value "${value}"`).toHaveValue(value)
  }
}
