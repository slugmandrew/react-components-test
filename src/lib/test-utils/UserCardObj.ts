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
}
