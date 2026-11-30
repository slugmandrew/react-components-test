import { expect, Locator, Page } from "@playwright/test"
import { BaseCardObj } from "./BaseCardObj"

export class ActionCardObj extends BaseCardObj {
  /** The primary title, regardless of its HTML heading level or element. */
  readonly Header: Locator

  constructor(page: Page, root: Locator) {
    super(page, root, "ActionCard")
    this.Header = this.root.locator("[data-card-title]")
  }

  expectPrimaryText = async (text: string) => {
    await expect(this.Header, `${this.name} primary text should be visible`).toBeVisible()
    await expect(this.Header, `${this.name} should have primary text ${text}`).toHaveText(text)
  }

  /** Checks details in regular cards or the summary in compact cards. */
  expectSecondaryText = async (text: string) => {
    await expect(this.root.locator("[data-card-secondary-section]"), `${this.name} should have secondary text ${text}`).toContainText(text)
  }

  /**
   * Get an ActionCardObj by its text.
   * @param page The Playwright page object
   * @param text The text of the Action Card to find
   */
  public static getByText(page: Page, text: string) {
    const root = page.getByTestId(`ActionCard-${text}`)
    return new ActionCardObj(page, root)
  }

  /**
   * Get an ActionCardObj by its text within the currently active tab.
   * @param page The Playwright page object
   * @param text The text of the Action Card to find
   */
  public static async getByTextInCurrentTab(page: Page, text: string) {
    const activeTab = page.getByRole("tab", { selected: true })
    // Mantine exposes this so we can find the tabpanel associated with the active tab
    const activePanelId = await activeTab.getAttribute("aria-controls")
    if (!activePanelId) throw new Error("Active tab did not expose aria-controls")
    const activePanel = page.locator(`#${activePanelId}`)
    const root = activePanel.getByTestId(`ActionCard-${text}`)
    return new ActionCardObj(page, root)
  }
}
