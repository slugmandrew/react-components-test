import { Locator, Page, expect } from "@playwright/test"
import { ConfirmablePanelObj } from "./ConfirmablePanelObj"
import { SideDrawerLocation } from "../../global/types"

/**
 * A test utility class for interacting with side drawer components.
 * Extends ConfirmablePanelObj to include common side drawer actions.
 * @see ConfirmablePanelObj
 */
export class SideDrawerObj extends ConfirmablePanelObj {
  readonly Header: Locator
  readonly Body: Locator
  readonly Footer: Locator
  // Reset is something that side drawers commonly have, but modals do not
  readonly ResetButton: Locator

  constructor(page: Page, root: Locator) {
    super(page, root, "side drawer")
    this.Header = this.root.getByTestId("side-drawer-header")
    this.Body = this.root.getByTestId("side-drawer-body")
    this.Footer = this.root.getByTestId("side-drawer-footer")
    this.ResetButton = this.Footer.getByRole("button", { name: "Reset", exact: true })
  }

  /**
   * Get a side drawer object by its position.
   * @param page The Playwright page object
   * @param position The position of the side drawer: "right", "left", or "header"
   * @returns A SideDrawerObj representing the side drawer
   */
  static getByPosition(page: Page, position: SideDrawerLocation) {
    const root = page.getByTestId(`side-drawer-${position}`)
    return new SideDrawerObj(page, root)
  }

  /**
   * Checks if the side drawer has the expected title.
   * @param title The expected title text
   */
  expectTitle = async (title: string) => {
    await expect(this.Header.getByText(title, { exact: true }), `${this.name} title should be ${title}`).toBeVisible()
  }

  /**
   * Clicks the Reset button after verifying it is enabled.
   */
  reset = async () => {
    await expect(this.ResetButton, `${this.name} Reset button should be enabled`).toBeEnabled()
    await this.ResetButton.click()
  }
}
