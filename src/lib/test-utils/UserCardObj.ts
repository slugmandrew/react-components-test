import { Locator, Page } from "@playwright/test"
import { BaseCardObj } from "./BaseCardObj"

/**
 * A test utility class for interacting with UserCard components.
 * Extends BaseCardObj to include common user card actions.
 * @see BaseCardObj
 */
export class UserCardObj extends BaseCardObj {
  constructor(page: Page, root: Locator) {
    super(page, root, "UserCard")
  }

  /**
   * Get a UserCardObj by username.
   * @param page The Playwright Page object
   * @param username The username associated with the user card
   */
  public static getByUsername(page: Page, username: string) {
    const root = page.getByTestId(`UserCard-${username}`)
    return new UserCardObj(page, root)
  }

  /**
   * Find all user cards with the specified text - useful for finding all with a certain group, suffix, etc.
   * @param page The Playwright Page object
   * @param text The text to search for within the user cards
   */
  static async findAllWithText(page: Page, text: string) {
    const enabledCards = page.getByRole("button").filter({ hasText: text })
    const disabledCards = page.getByRole("region").filter({ hasText: text })
    const allCards = enabledCards.or(disabledCards)
    const count = await allCards.count()
    const userCards: UserCardObj[] = []
    for (let i = 0; i < count; i++) {
      const root = allCards.nth(i)
      userCards.push(new UserCardObj(page, root))
    }
    return userCards
  }
}
