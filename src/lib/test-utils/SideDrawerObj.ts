import { Locator, Page, expect } from "@playwright/test"
import { ConfirmablePanelObj } from "./ConfirmablePanelObj"

export class SideDrawerObj extends ConfirmablePanelObj {
  readonly Header: Locator
  readonly Body: Locator
  readonly Footer: Locator

  constructor(root: Locator) {
    super(root, "SideDrawer")
    this.Header = this.root.getByTestId("side-drawer-header")
    this.Body = this.root.getByTestId("side-drawer-body")
    this.Footer = this.root.getByTestId("side-drawer-footer")
  }

  /**
   * Get a side drawer object by its position.
   * @param page The Playwright page object
   * @param position The position of the side drawer: "right", "left", or "header"
   * @returns A SideDrawerObj representing the side drawer
   */
  static getByPosition(page: Page, position: "right" | "left" | "header") {
    const root = page.getByTestId(`side-drawer-${position}`)
    return new SideDrawerObj(root)
  }

  expectTitle = async (title: string) => {
    await expect(this.Header.getByText(title, { exact: true }), `${this.name} title should be ${title}`).toBeVisible()
  }
}
