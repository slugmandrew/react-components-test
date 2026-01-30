import { expect, Locator, Page } from "@playwright/test"
import { WrappedLocator } from "./WrappedLocator"
import { HasValidation } from "./HasValidation"

/**
 * Base class for select-like components (e.g., dropdowns, multi-selects).
 * Provides common functionality to open and close the select dropdown.
 */
export abstract class BaseSelectObj extends WrappedLocator implements HasValidation {
  protected readonly page: Page
  // The input element associated with the select
  readonly input: Locator
  // The trigger is the element we click to open/close the select
  protected readonly trigger: Locator

  protected constructor(root: Locator, page: Page, input: Locator, trigger: Locator, name: string) {
    super(root, name)
    this.page = page
    this.input = input
    this.trigger = trigger
  }

  protected getListbox() {
    // This has to run against the page, not the root, because the listbox is rendered in a portal
    return this.page.getByRole("listbox")
  }

  protected async isOpen() {
    return this.getListbox().isVisible()
  }

  async open() {
    // Only open if not already open
    const isOpen = await this.isOpen()
    if (isOpen) return

    console.log(`Opening ${this.name}`, this.trigger)

    await this.trigger.click()
    await expect(this.getListbox(), `${this.name} listbox should be visible after opening`).toBeVisible()
  }

  async close() {
    // Only close if already open
    const isOpen = await this.isOpen()
    if (!isOpen) return

    await this.trigger.click()
    await this.input.blur() // Blur the input to close the dropdown (needed for multi-select in searchable mode)
    await expect(this.getListbox(), `${this.name} listbox should be hidden after closing`).not.toBeVisible()
  }

  /**
   * Asserts that the select dropdown is open.
   */
  async expectOpen() {
    await expect(this.getListbox(), `${this.name} listbox should be open`).toBeVisible()
  }

  /**
   * Asserts that the select dropdown is closed.
   */
  async expectClosed() {
    await expect(this.getListbox(), `${this.name} listbox should be closed`).not.toBeVisible()
  }

  /**
   * Asserts that there is no validation error present.
   */
  async expectNoValidationError() {
    const errorLocator = this.root.locator(`.mantine-InputWrapper-error`)
    await expect(errorLocator, `${this.name} should have no validation error`).not.toBeVisible()
  }

  /**
   * Asserts that a validation error with the specified message is present.
   * @param message The expected validation error message.
   */
  async expectValidationError(message: string) {
    const errorLocator = this.root.locator(`.mantine-InputWrapper-error`).filter({ hasText: message })
    await expect(errorLocator, `${this.name} should have validation error: "${message}"`).toBeVisible()
  }
}
