import { Locator, expect } from "@playwright/test"
import { WrappedLocator } from "./WrappedLocator"

export class ConfirmablePanelObj extends WrappedLocator {
  readonly ConfirmButton: Locator
  readonly CancelButton: Locator
  readonly CloseButton: Locator

  constructor(root: Locator, name: string) {
    super(root, name)
    this.ConfirmButton = this.root.getByRole("button", { name: "Confirm", exact: true })
    this.CancelButton = this.root.getByRole("button", { name: "Cancel", exact: true })
    this.CloseButton = this.root.getByLabel("Close")
  }

  confirm = async () => {
    await expect(this.ConfirmButton, `${this.name} Confirm button should be enabled`).toBeEnabled()
    await this.ConfirmButton.click()
  }

  cancel = async () => {
    await expect(this.CancelButton, `${this.name} Cancel button should be enabled`).toBeEnabled()
    await this.CancelButton.click()
  }

  close = async () => {
    await expect(this.CloseButton, `${this.name} Close button should be enabled`).toBeEnabled()
    await this.CloseButton.click()
  }
}
