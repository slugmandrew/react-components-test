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
   * Find all user cards with the specified text, including full names and groups hidden by overflow or the current layout.
   * Matching is case-insensitive and normalizes whitespace, like Playwright text filters.
   * @param page The Playwright Page object
   * @param text The text to search for within the user cards
   */
  static async findAllWithText(page: Page, text: string) {
    const allCards = page.getByTestId(/^UserCard-/)
    const matches = await allCards.evaluateAll((cards, searchText) => {
      const normalize = (value: string) => value.replace(/\s+/g, " ").trim().toLowerCase()
      const query = normalize(searchText)
      return cards.flatMap((card, index) => {
        const content = normalize(card.textContent ?? "")
        const userText = normalize(card.getAttribute("data-user-search-text") ?? "")
        return content.includes(query) || userText.includes(query) ? [index] : []
      })
    }, text)
    return matches.map((index) => new UserCardObj(page, allCards.nth(index)))
  }
}
