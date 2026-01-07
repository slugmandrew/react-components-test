import { expect, Locator } from "@playwright/test"

export class WrappedLocator {
  protected readonly root: Locator
  protected readonly name: string

  constructor(root: Locator, name: string) {
    this.root = root
    this.name = name
  }

  /* Find form elements inside */

  button = (name: string): Locator => this.root.getByRole("button", { name, exact: true })

  inputField = (label: string): Locator => this.root.getByRole("textbox", { name: label, exact: true })

  checkboxCard = (label: string): Locator => this.root.getByRole("checkbox", { name: `${label}-CheckboxCard`, exact: true })

  /* Perform common expectations (async) */

  containsText = async (text: string) => await expect(this.root, `${this.name} should contain text: ${text}`).toContainText(text)

  expectVisible = async () => await expect(this.root, `${this.name} should be visible`).toBeVisible()

  expectNotVisible = async () => await expect(this.root, `${this.name} should not be visible`).not.toBeVisible()
}
