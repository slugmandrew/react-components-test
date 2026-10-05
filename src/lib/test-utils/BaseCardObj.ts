import { WrappedLocator } from "./WrappedLocator"
import { expect, Locator, Page } from "@playwright/test"

/**
 * Base class for card-like components, providing common interactions and assertions.
 */
export class BaseCardObj extends WrappedLocator {
  readonly SecondaryActions: Locator
  readonly PrimaryAction: Locator
  readonly Actions: Locator

  constructor(
    private page: Page,
    root: Locator,
    name: string,
  ) {
    super(root, name)
    this.SecondaryActions = this.root.getByRole("button", { name: "Secondary Actions", exact: true })
    this.PrimaryAction = this.root.locator("[data-card-primary-action]")
    this.Actions = this.root.getByRole("group", { name: "Card actions", exact: true })
  }

  /**
   * Checks if the card is enabled. Note we check here for a "data-disabled" attribute,
   * as Playwright's isEnabled() does not cover how mantine cards handle disabled state.
   * @param enabled - whether the card is expected to be enabled
   * @see https://playwright.dev/docs/api/class-locator#locator-is-enabled
   * @see https://playwright.dev/docs/actionability#enabled
   * @see expectDisabled
   */
  expectEnabled = async (enabled: boolean = true): Promise<void> => {
    enabled
      ? await expect(this.root, `${this.name} data-disabled not to be 'true'`).not.toHaveAttribute("data-disabled", "true")
      : await expect(this.root, `${this.name} data-disabled to be 'true'`).toHaveAttribute("data-disabled", "true")
  }

  /**
   * Checks if the card is disabled.
   * @see expectEnabled
   */
  expectDisabled = async (): Promise<void> => {
    await this.expectEnabled(false)
  }

  /**
   * Checks if the card has a native primary action button. Unclickable cards may still be enabled,
   * as they can have secondary actions, or be used for display only.
   * @param clickable - whether the card is expected to be clickable
   * @see expectNotClickable
   */
  expectClickable = async (clickable: boolean = true): Promise<void> => {
    clickable
      ? await expect(this.PrimaryAction, `${this.name} should be clickable`).toBeVisible()
      : await expect(this.PrimaryAction, `${this.name} should not be clickable`).toHaveCount(0)
  }

  /**
   * Checks if the card is not clickable.
   * @see expectClickable
   */
  expectNotClickable = async (): Promise<void> => {
    await this.expectClickable(false)
  }

  /**
   * Clicks the card root.
   */
  click = async (force: boolean = false) => {
    await this.root.click({ force: force })
  }

  /**
   * Triggers a desktop icon action or its labeled mobile menu item.
   * @param label
   */
  triggerSecondaryAction = async (label: string) => {
    const action = this.Actions.getByRole("button", { name: label, exact: true })
    if (await action.isVisible()) {
      // Desktop actions only accept pointer events while the card is hovered or focused.
      await this.root.hover()
      await action.click()
      return
    }
    await this.SecondaryActions.click()
    const menu = this.page.getByRole("menu")
    await expect(menu, `${this.name} secondary action menu should be open`).toBeVisible()
    const menuButton = menu.getByRole("menuitem", { name: label })
    await menuButton.click()
  }

  /**
   * Asserts that the secondary action menu is closed.
   */
  expectSecondaryActionMenuClosed = async () => {
    const menu = this.page.getByRole("menu")
    await expect(menu, `${this.name} secondary action menu should be closed`).not.toBeVisible()
  }

  /**
   * Asserts that there are no secondary actions available on the card.
   */
  expectNoSecondaryActions = async () => {
    await this.root.hover()
    await expect(this.Actions, `${this.name} should not have secondary actions`).not.toBeVisible()
  }
}
