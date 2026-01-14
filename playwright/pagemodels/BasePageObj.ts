import { expect, Locator, Page } from "@playwright/test"

export class BasePageObj {
  readonly page: Page
  readonly title: string | RegExp // The title text we expect to see
  readonly path: string // The URL path of the page
  protected heading: Locator // The main heading locator

  constructor(page: Page, title: string | RegExp, path: string) {
    this.page = page
    this.title = title
    this.path = path
    this.heading = this.page.getByRole("heading", { name: this.title, level: 1 })
  }

  async goto() {
    await this.page.goto(this.path)
    return this.hasLoaded()
  }

  async hasLoaded() {
    await expect(this.heading).toHaveText(this.title)
    return this
  }

  /**
   * Checks that the message text has displayed on the screen
   */
  async expectToast(message: string) {
    const toast = this.page.getByRole("alert")
    await expect(toast.filter({ hasText: message })).toBeVisible()
    return toast
  }

  /**
   * Checks that no toast is visible on the screen.
   * Ensure all toasts have been dismissed before calling this method.
   */
  async expectNoToast() {
    const toast = this.page.getByRole("alert")
    await expect(toast).toHaveCount(0)
  }

  /**
   * Checks for toast with specific message and dismiss it.
   * Fails the test if the toast is not found.
   */
  async dismissToast(message: string) {
    const toast = await this.expectToast(message)
    await toast.getByRole("button").click()
  }
}
