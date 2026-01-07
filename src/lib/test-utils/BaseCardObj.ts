import { WrappedLocator } from "./WrappedLocator"
import { expect, Locator, Page } from "@playwright/test"

export class BaseCardObj extends WrappedLocator {
  readonly SecondaryActions: Locator

  constructor(
    private page: Page,
    root: Locator,
    name: string,
  ) {
    super(root, name)
    this.SecondaryActions = this.root.getByLabel("Secondary Actions")
  }

  isEnabled = async (): Promise<boolean> => {
    return await this.root.isEnabled()
  }

  click = async () => {
    await this.root.click()
  }

  public triggerSecondaryAction = async (label: string) => {
    await this.root.hover()
    await this.SecondaryActions.click({ force: true })
    const menu = this.page.getByRole("menu")
    await expect(menu, `${this.name} secondary action menu should be open`).toBeVisible()
    const menuButton = menu.getByRole("menuitem", { name: label })
    await menuButton.click()
  }

  expectSecondaryActionMenuClosed = async () => {
    const menu = this.page.getByRole("menu")
    await expect(menu, `${this.name} secondary action menu should be closed`).not.toBeVisible()
  }

  expectNoSecondaryActions = async () => {
    await this.root.hover()
    await expect(this.SecondaryActions, `${this.name} should not have secondary actions`).not.toBeVisible()
  }
}
