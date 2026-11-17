import { Locator, Page, expect } from "@playwright/test"
import { SideDrawerObj } from "./SideDrawerObj"

/**
 * A test utility class for account drawer actions.
 * Extends SideDrawerObj to reuse the side-drawer interaction contract.
 * @see SideDrawerObj
 */
export class AccountDrawerObj extends SideDrawerObj {
  readonly Trigger: Locator
  readonly Username: Locator

  constructor(page: Page, title = "Account Info") {
    super(page, page.getByLabel(`Edit ${title}`, { exact: true }))
    this.Trigger = page.getByRole("button", { name: `Open ${title}`, exact: true })
    this.Username = this.root.getByTestId("AccountDrawer-Username")
  }

  /**
   * Opens the account drawer using its trigger.
   */
  open = async () => {
    await this.Trigger.click()
    await this.expectVisible()
  }

  /**
   * Checks the displayed username.
   * @param username The expected username
   */
  expectUsername = async (username: string) => {
    await expect(this.Username, `${this.name} should display username ${username}`).toHaveText(username)
  }

  /**
   * Requests sign-out after checking the action is enabled.
   */
  signOut = async () => {
    const button = this.root.getByRole("button", { name: "Sign out", exact: true })
    await expect(button, `${this.name} Sign out button should be enabled`).toBeEnabled()
    await button.click()
  }

  /**
   * Requests the application's password-change flow.
   */
  changePassword = async () => {
    await this.root.getByRole("button", { name: "Change Password", exact: true }).click()
  }
}
