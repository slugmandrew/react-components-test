import { Page } from "@playwright/test"
import { QuickNavigationObj } from "testing/QuickNavigationObj"
import { BasePageObj } from "./BasePageObj"

export default class QuickNavigationPageObj extends BasePageObj {
  readonly QuickNavigation: QuickNavigationObj

  constructor(page: Page) {
    super(page, "QuickNavigation Showcase", "playwright-showcase/quick-navigation")
    this.QuickNavigation = new QuickNavigationObj(this.page)
  }
}
