import { expect, Locator, Page } from "@playwright/test"
import { BaseSelectObj } from "./BaseSelectObj"
import { Container } from "testing/WrappedLocator"

export class MultiSelectObj extends BaseSelectObj {
  private readonly clearButton: Locator
  private readonly pills: Locator
  private readonly pillRemoveButtons: Locator

  /**
   * **Note:** XPath is used here to allow us to always find the correct root element,
   * even if the multiselect is being located inside a dialog or other container.
   * We can not use .filter({ has: input })  (as we do in the regular select) because that
   * fails when the input is inside a dialog due to how Playwright scopes locators.
   *
   * When we select from the page we end up with: `page -> root(has textbox)`
   * When we select from inside a dialog we get: `dialog -> root(has dialog -> textbox)`
   *
   * This seems fine on the face of it, but when we then access the trigger from the root,
   * we end up unable to click it because Playwright complains that the element is not visible.
   *
   * This drove me mad for hours. We could use filter: { hasText }, but that doesn't allow for selection via placeholder.
   */
  private constructor(page: Page, input: Locator) {
    const root = input.locator("xpath=ancestor::*[contains(@class,'mantine-MultiSelect-root')][1]")

    // Clicks the wrapper, rather than the invisible input inside
    const trigger = root.locator(".mantine-MultiSelect-input")
    super(root, page, trigger, "MultiSelect")

    this.clearButton = root.locator(".mantine-InputClearButton-root")
    this.pills = root.locator(".mantine-MultiSelect-pill")
    this.pillRemoveButtons = root.locator(".mantine-Pill-remove")
  }

  /**
   * Get a MultiSelectObj by its associated label.
   * @param page The Playwright Page object
   * @param label The label text associated with the multi-select
   * @param container The container to search within (Page or Locator)
   */
  static getByLabel(page: Page, label: string, container?: Container): MultiSelectObj {
    const input = (container ?? page).getByRole("textbox", { name: label, exact: true })
    return new MultiSelectObj(page, input)
  }

  /**
   * Get a MultiSelectObj by its placeholder text.
   * @param page The Playwright Page object
   * @param placeholder The placeholder text of the multi-select
   * @param container The container to search within (Page or Locator)
   */
  static getByPlaceholder(page: Page, placeholder: string, container?: Container): MultiSelectObj {
    const input = (container ?? page).getByPlaceholder(placeholder, { exact: true })
    return new MultiSelectObj(page, input)
  }

  async selectMultiple(...optionTexts: string[]): Promise<void> {
    await this.open()
    for (const optionText of optionTexts) {
      await this.page.getByRole("option", { name: optionText, exact: true }).click()
    }
  }

  async expectValues(...expectedValues: string[]): Promise<void> {
    const count = expectedValues.length
    // First check the count, which also ensures we wait until the pills are rendered
    await expect(this.pills, `Pill count should be ${count}`).toHaveCount(count)

    // Snapshot pill texts and sort for comparison
    const actual = (await this.pills.allInnerTexts()).sort()
    const expected = expectedValues.sort()

    // Compare arrays
    expect(actual, `Selected values should be [${expected.join(", ")}], got [${actual.join(", ")}]`).toEqual(expected)

    // Close to ensure we aren't covering other elements
    await this.close()
  }

  async clearAll(): Promise<void> {
    const count = await this.pillRemoveButtons.count()
    for (let i = 0; i < count; i++) {
      await this.pillRemoveButtons.nth(0).click() // Always click the first one as the list shrinks
    }
  }
}
