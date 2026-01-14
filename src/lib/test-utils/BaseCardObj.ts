import { WrappedLocator } from "./WrappedLocator"
import { expect, Locator, Page } from "@playwright/test"

/**
 * Base class for card-like components, providing common interactions and assertions.
 */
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
   * Checks if the card is clickable, i.e. has role="button". Unclickable cards may still be enabled,
   * as they can have secondary actions, or be used for display only.
   * @param clickable - whether the card is expected to be clickable
   * @see expectNotClickable
   */
  expectClickable = async (clickable: boolean = true): Promise<void> => {
    clickable
      ? await expect(this.root, `${this.name} should be clickable`).toHaveAttribute("role", "button")
      : await expect(this.root, `${this.name} should not be clickable`).not.toHaveAttribute("role", "button")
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
  click = async () => {
    await this.root.click()
  }

  /**
   * Triggers a secondary action by opening the secondary actions menu and clicking the specified item.
   * @param label
   */
  triggerSecondaryAction = async (label: string) => {
    await this.root.hover()
    await this.SecondaryActions.click({ force: true })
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
    await expect(this.SecondaryActions, `${this.name} should not have secondary actions`).not.toBeVisible()
  }
}
