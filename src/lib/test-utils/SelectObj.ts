import { expect, Locator, Page } from "@playwright/test"
import { BaseSelectObj } from "./BaseSelectObj"
import { Container } from "testing/WrappedLocator"

/**
 * Page Object Model for a Select control.
 * @see BaseSelectObj
 */
export class SelectObj extends BaseSelectObj {
  constructor(page: Page, trigger: Locator) {
    // The root is the parent
    const root = page.locator(".mantine-InputWrapper-root").filter({ has: trigger })
    super(root, page, trigger, "Select")
  }

  /**
   * Get a SelectObj by its associated label. Searches within the specified container, or the whole page if no container is provided.
   * @param page The Playwright Page object
   * @param label The label text associated with the select
   * @param container The container to search within (Page or Locator)
   */
  static getByLabel(page: Page, label: string, container?: Container): SelectObj {
    const trigger = (container ?? page).getByRole("textbox", { name: label, exact: true })
    return new SelectObj(page, trigger)
  }

  /**
   * Get a SelectObj by its placeholder text. Searches within the specified container, or the whole page if no container is provided.
   * @param page The Playwright Page object
   * @param placeholder The placeholder text of the select
   * @param container The container to search within (Page or Locator)
   */
  static getByPlaceholder(page: Page, placeholder: string, container?: Container): SelectObj {
    const trigger = (container ?? page).getByPlaceholder(placeholder, { exact: true })
    return new SelectObj(page, trigger)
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
   * Asserts that the select has the specified value.
   * @param value The expected value.
   */
  async expectValue(value: string) {
    await expect(this.trigger, `${this.name} should have value "${value}"`).toHaveValue(value)
  }
}
