import { expect, Locator, Page } from "@playwright/test"
import { BaseSelectObj } from "./BaseSelectObj"
import { HasValidation } from "./HasValidation"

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

  async select(optionText: string) {
    await this.open()
    await this.page.getByRole("option", { name: optionText, exact: true }).click()
  }

  async expectValue(value: string) {
    await expect(this.trigger, `${this.name} should have value "${value}"`).toHaveValue(value)
  }

  /**
   * Note: This is currently unused due to how we style the Mantine Select, which makes the `clearable` prop not work.
   * Leaving this here as a reminder, in case we want to roll a more customised solution later, if we decide we need
   * clearable selects.
   */
  async clickClearButton() {
    await this.open()
    const clearButton = this.root.locator("button.mantine-InputClearButton-root")
    await expect(clearButton, `${this.name} clear button should be visible`).toBeVisible()
    await clearButton.click()
    await this.expectValue("")
  }
}
