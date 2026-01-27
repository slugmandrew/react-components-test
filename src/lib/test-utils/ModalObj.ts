import { expect, Locator, Page } from "@playwright/test"
import { ConfirmablePanelObj } from "./ConfirmablePanelObj"

/**
 * A test utility class for interacting with modal dialogs.
 * Extends ConfirmablePanelObj to include common modal actions.
 * @see ConfirmablePanelObj
 */
export class ModalObj extends ConfirmablePanelObj {
  readonly Heading: Locator

  constructor(page: Page, root: Locator) {
    super(page, root, "Modal")
    this.Heading = this.root.getByRole("heading")
  }

  /**
   * Get a modal object by its title.
   * @param page The Playwright page object
   * @param title The title of the modal
   * @returns A ModalObj representing the modal
   */
  static getByTitle(page: Page, title: string) {
    const root = page.getByRole("dialog", { name: title, exact: true })
    return new ModalObj(page, root)
  }
}
