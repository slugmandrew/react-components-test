import { expect, Locator, Page } from "@playwright/test"
import { ConfirmablePanelObj } from "./ConfirmablePanelObj"

export class ModalObj extends ConfirmablePanelObj {
  readonly Heading: Locator

  constructor(root: Locator) {
    super(root, "Modal")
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
    return new ModalObj(root)
  }
}
