import { Locator, Page, expect } from "@playwright/test"
import { WrappedLocator } from "./WrappedLocator"

/**
 * A test utility class for searching and executing command palette actions.
 * @see WrappedLocator
 */
export class QuickNavigationObj extends WrappedLocator {
  readonly Search: Locator

  constructor(
    private readonly page: Page,
    label = "Quick navigation",
  ) {
    super(page.getByRole("dialog", { name: label, exact: true }), "QuickNavigation")
    this.Search = this.root.getByRole("textbox", { name: label, exact: true })
  }

  /**
   * Opens the palette using its default keyboard shortcut.
   */
  open = async () => {
    await this.page.keyboard.press("ControlOrMeta+k")
    await this.expectVisible()
  }

  /**
   * Enters a search query.
   * @param query The query to enter
   */
  search = async (query: string) => {
    await this.Search.fill(query)
  }

  /**
   * Chooses a palette action by its accessible name.
   * @param name The accessible action name
   */
  choose = async (name: string) => {
    await this.root.getByRole("button", { name, exact: true }).click()
  }

  /**
   * Checks the empty-result message.
   * @param message The expected empty-result message
   */
  expectNothingFound = async (message = "Nothing found...") => {
    await expect(this.root.getByText(message, { exact: true }), `${this.name} should show empty-result message ${message}`).toBeVisible()
  }

  /**
   * Closes the palette using Escape.
   */
  close = async () => {
    await this.page.keyboard.press("Escape")
    await this.expectNotVisible()
  }
}
