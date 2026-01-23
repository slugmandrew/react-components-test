import { Locator, Page, expect } from "@playwright/test"
import { SideDrawerObj } from "testing/SideDrawerObj"
import { SideDrawerLocation } from "../../global/types"
import { ConfirmablePanelObj } from "testing/ConfirmablePanelObj"

/**
 * A test utility class for interacting with tabbed side drawer components.
 * Contains primary and secondary side drawer panels along with an expand panel button.
 * @see SideDrawerObj
 */
export class SideDrawerTabbedObj {
  readonly PrimaryTabs: Locator
  readonly PrimaryPanel: SideDrawerObj
  readonly SecondaryPanel: SideDrawerObj
  readonly ExpandButton: Locator

  constructor(page: Page, location: SideDrawerLocation) {
    this.PrimaryTabs = page.getByTestId(`side-drawer-${location}-tabs`)
    this.PrimaryPanel = new SideDrawerObj(page.getByTestId(`side-drawer-${location}-primary`))
    this.SecondaryPanel = new SideDrawerObj(page.getByTestId(`side-drawer-${location}-secondary`))
    this.ExpandButton = page.getByLabel("Expand Panel")
  }

  /**
   * Get a side drawer tabbed object by its location.
   * @param page The Playwright page object
   * @param location The location of the side drawer: "right", "left", or "header"
   * @returns A SideDrawerTabbedObj representing the side drawer
   */
  static getByPosition(page: Page, location: SideDrawerLocation) {
    return new SideDrawerTabbedObj(page, location)
  }

  expand = async () => {
    // ensure not already open
    await this.SecondaryPanel.expectNotVisible()
    await this.ExpandButton.click()
  }

  contract = async () => {
    // ensure not already closed
    await this.SecondaryPanel.expectVisible()
    await this.ExpandButton.click()
  }

  switchTab = async (tabName: string) => {
    await this.PrimaryTabs.getByRole("button", { name: tabName }).click()
  }
}
