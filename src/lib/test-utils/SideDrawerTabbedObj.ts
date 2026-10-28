import { Locator, Page, expect } from "@playwright/test"
import { SideDrawerObj } from "./SideDrawerObj"
import { SideDrawerLocation } from "../../global/types"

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
  readonly PinButton: Locator

  constructor(page: Page, location: SideDrawerLocation) {
    this.PrimaryTabs = page.getByTestId(`side-drawer-${location}-tabs`)
    this.PrimaryPanel = new SideDrawerObj(page, page.getByTestId(`side-drawer-${location}-primary`))
    this.SecondaryPanel = new SideDrawerObj(page, page.getByTestId(`side-drawer-${location}-secondary`))
    this.ExpandButton = page.getByRole("button", { name: /^(Expand|Collapse) panel$/ })
    this.PinButton = this.PrimaryPanel.Header.getByRole("button", { name: "Pin" })
  }

  /**
   * Get a side drawer tabbed object by its location.
   * @param page The Playwright page object
   * @param location The location of the side drawer: "top", "left", or "right"
   * @returns A SideDrawerTabbedObj representing the side drawer
   */
  static getByPosition(page: Page, location: SideDrawerLocation) {
    return new SideDrawerTabbedObj(page, location)
  }

  /**
   * Expand the secondary panel by clicking the expand button.
   */
  expand = async () => {
    // ensure not already open
    await this.SecondaryPanel.expectNotVisible()
    await this.ExpandButton.click()
  }

  /**
   * Contract the secondary panel by clicking the expand button.
   */
  contract = async () => {
    // ensure not already closed
    await this.SecondaryPanel.expectVisible()
    await this.ExpandButton.click()
  }

  /**
   * Switch to a tab in the primary panel by its name.
   * @param tabName The name of the tab to switch to
   */
  switchTab = async (tabName: string) => {
    await this.PrimaryTabs.getByRole("button", { name: tabName }).click()
  }

  /**
   * Close the side drawer entirely
   */
  close = async () => {
    await this.PrimaryPanel.close()
  }

  /**
   * Clicks the Pin button after verifying it is enabled.
   */
  pin = async () => {
    await expect(this.PinButton, "Pin button should be enabled").toBeEnabled()
    await this.PinButton.click()
  }
}
