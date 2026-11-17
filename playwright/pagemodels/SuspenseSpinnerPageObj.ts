import { Page } from "@playwright/test"
import { SuspenseSpinnerObj } from "testing/SuspenseSpinnerObj"
import { BasePageObj } from "./BasePageObj"

export default class SuspenseSpinnerPageObj extends BasePageObj {
  readonly SuspenseSpinner: SuspenseSpinnerObj

  constructor(page: Page) {
    super(page, "SuspenseSpinner Showcase", "playwright-showcase/suspense-spinner")
    this.SuspenseSpinner = SuspenseSpinnerObj.get(this.page)
  }
}
