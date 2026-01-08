import { expect, Locator, Page } from "@playwright/test"
import { BaseCardObj } from "./BaseCardObj"

export class UserCardObj extends BaseCardObj {
  constructor(page: Page, root: Locator) {
    super(page, root, "UserCard")
  }

  public static getByText(page: Page, username: string) {
    const root = page.getByRole("button", { name: username, exact: true })
    return new UserCardObj(page, root)
  }

  /** Find all user cards with the specified text - useful for finding all with a certain group, suffix, etc.
   *
   * @param page The Playwright Page object
   * @param text The text to search for within the user cards
   */
  static async findAllWithText(page: Page, text: string) {
    const roots = page.getByRole("button").filter({ hasText: text })
    const count = await roots.count()
    const userCards: UserCardObj[] = []
    for (let i = 0; i < count; i++) {
      const root = roots.nth(i)
      userCards.push(new UserCardObj(page, root))
    }
    return userCards
  }
}
