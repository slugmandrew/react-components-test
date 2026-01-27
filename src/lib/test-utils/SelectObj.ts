import { expect, Locator, Page } from "@playwright/test"
import { BaseSelectObj } from "./BaseSelectObj"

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

  static getByLabel(page: Page, label: string): SelectObj {
    const trigger = page.getByRole("textbox", { name: label })
    return new SelectObj(page, trigger)
  }

  static getByPlaceholder(page: Page, placeholder: string): SelectObj {
    const trigger = page.getByPlaceholder(placeholder, { exact: true })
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
