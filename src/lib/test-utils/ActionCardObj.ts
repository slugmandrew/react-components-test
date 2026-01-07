import { expect, Locator, Page } from "@playwright/test"
import { BaseCardObj } from "./BaseCardObj"

export class ActionCardObj extends BaseCardObj {
  readonly Header: Locator

  constructor(page: Page, root: Locator) {
    super(page, root, "ActionCard")
    this.Header = this.root.getByRole("heading")
  }

  expectPrimaryText = async (text: string) => {
    await expect(this.root.getByRole("heading", { name: text, level: 3, exact: true }), `${this.name} should have primary text ${text}`).toBeVisible()
  }

  expectSecondaryText = async (text: string) => {
    await expect(this.root.getByTestId(/ActionCard-(.+)-Secondary-Section/), `${this.name} should have secondary text ${text}`).toContainText(text)
  }

  public static getByText(page: Page, text: string) {
    const root = page.getByTestId(`ActionCard-${text}`)
    return new ActionCardObj(page, root)
  }
}
