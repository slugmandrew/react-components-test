import { Locator, Page, expect } from "@playwright/test"
import { BaseSelectObj } from "./BaseSelectObj"

export class MultiSelectObj extends BaseSelectObj {
  private readonly clearButton: Locator
  private readonly pills: Locator
  private readonly pillRemoveButtons: Locator

  private constructor(page: Page, input: Locator) {
    const root = page.locator(".mantine-MultiSelect-root").filter({ has: input })
    // Clicks the wrapper, rather than the invisible input inside
    const trigger = root.locator(".mantine-MultiSelect-input")
    super(root, page, trigger, "MultiSelect")
    this.clearButton = root.locator(".mantine-InputClearButton-root")
    this.pills = root.locator(".mantine-MultiSelect-pill")
    this.pillRemoveButtons = root.locator(".mantine-Pill-remove")
  }

  static getByLabel(page: Page, label: string): MultiSelectObj {
    const input = page.getByRole("textbox", { name: label })
    return new MultiSelectObj(page, input)
  }

  static getByPlaceholder(page: Page, placeholder: string): MultiSelectObj {
    const input = page.getByPlaceholder(placeholder, { exact: true })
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
