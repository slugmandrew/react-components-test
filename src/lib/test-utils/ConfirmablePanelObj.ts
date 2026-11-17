import { expect, Locator, Page } from "@playwright/test"
import { PanelObj } from "./PanelObj"

/**
 * A test utility class for interacting with confirmable panels that have 'Confirm', 'Cancel', 'Close', and 'X' buttons.
 * @see PanelObj
 */
export class ConfirmablePanelObj extends PanelObj {
  readonly ConfirmButton: Locator
  readonly CancelButton: Locator
  readonly CloseButton: Locator
  readonly XButton: Locator

  constructor(page: Page, root: Locator, name: string) {
    super(page, root, name)
    this.ConfirmButton = this.root.getByRole("button", { name: "Confirm", exact: true })
    this.CancelButton = this.root.getByRole("button", { name: "Cancel", exact: true })
    this.CloseButton = this.root.getByRole("button", { name: "Close", exact: true })
    this.XButton = this.root.getByRole("button", { name: `Close ${this.name}`, exact: true })
  }

  /**
   * Clicks the Confirm button after verifying it is enabled.
   */
  confirm = async () => {
    await expect(this.ConfirmButton, `${this.name} Confirm button should be enabled`).toBeEnabled()
    await this.ConfirmButton.click()
  }

  /**
   * Clicks the Cancel button after verifying it is enabled.
   */
  cancel = async () => {
    await expect(this.CancelButton, `${this.name} Cancel button should be enabled`).toBeEnabled()
    await this.CancelButton.click()
  }

  /**
   * Clicks the Close button after verifying it is enabled.
   */
  close = async () => {
    await expect(this.CloseButton, `${this.name} Close button should be enabled`).toBeEnabled()
    await this.CloseButton.click()
  }

  /**
   * Clicks the 'X' button after verifying it is enabled.
   */
  x = async () => {
    await expect(this.XButton, `${this.name} 'X' button should be enabled`).toBeEnabled()
    await this.XButton.click()
  }
}
