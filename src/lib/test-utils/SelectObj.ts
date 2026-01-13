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

  async select(optionText: string): Promise<void> {
    await this.open()
    await this.page.getByRole("option", { name: optionText, exact: true }).click()
  }

  async expectValue(value: string): Promise<void> {
    await expect(this.trigger, `${this.name} should have value "${value}"`).toHaveValue(value)
  }
}
