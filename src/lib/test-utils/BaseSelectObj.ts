import { WrappedLocator } from "./WrappedLocator"
import { expect, Locator, Page } from "@playwright/test"

/**
 * Base class for select-like components (e.g., dropdowns, multi-selects).
 * Provides common functionality to open and close the select dropdown.
 */
export abstract class BaseSelectObj extends WrappedLocator {
  protected readonly page: Page
  // The trigger is the element we click to open/close the select
  protected readonly trigger: Locator

  protected constructor(root: Locator, page: Page, trigger: Locator, name: string) {
    super(root, name)
    this.page = page
    this.trigger = trigger
  }

  protected getListbox(): Locator {
    // This has to run against the page, not the root, because the listbox is rendered in a portal
    return this.page.getByRole("listbox")
  }

  async open(): Promise<void> {
    // Only open if not already open
    const isOpen = await this.getListbox().isVisible()
    if (isOpen) return

    await this.trigger.click()
    await expect(this.getListbox(), `${this.name} listbox should be visible after opening`).toBeVisible()
  }

  async close(): Promise<void> {
    // Only close if already open
    const isOpen = await this.getListbox().isVisible()
    if (!isOpen) return

    await this.trigger.click()
    await expect(this.getListbox(), `${this.name} listbox should be hidden after closing`).not.toBeVisible()
  }
}
