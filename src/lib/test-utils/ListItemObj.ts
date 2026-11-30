import { expect, Locator, Page } from "@playwright/test"
import { BaseCardObj } from "./BaseCardObj"
import { Container } from "./WrappedLocator"

/** Interacts with ListItem in either its row or card presentation. */
export class ListItemObj extends BaseCardObj {
  readonly Header: Locator

  constructor(page: Page, root: Locator, name = "ListItem") {
    super(page, root, name)
    this.Header = this.root.locator("[data-list-item-title]")
  }

  /** Checks the primary label independently of the supporting text and actions. */
  expectPrimaryText = async (text: string): Promise<void> => {
    await expect(this.Header).toHaveText(text)
  }

  /**
   * Finds a ListItem by its exact primary label, optionally within a tab or other container.
   * @param page - Playwright page that owns the item.
   * @param text - Primary label to match.
   * @param scope - Container to search when the page contains repeated labels.
   */
  static getByText(page: Page, text: string, scope: Container = page): ListItemObj {
    return new ListItemObj(page, this.locateByText(page, text, scope))
  }

  protected static locateByText(page: Page, text: string, scope: Container): Locator {
    const title = page.locator("[data-list-item-title]").and(page.getByText(text, { exact: true }))
    return scope.locator("[data-list-item]").filter({ has: title })
  }
}
