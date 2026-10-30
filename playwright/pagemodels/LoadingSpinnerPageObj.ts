import { Page } from "@playwright/test"
import { LoadingSpinnerObj } from "testing/LoadingSpinnerObj"
import { BasePageObj } from "./BasePageObj"

export default class LoadingSpinnerPageObj extends BasePageObj {
  readonly LoadingSpinner: LoadingSpinnerObj

  constructor(page: Page) {
    super(page, "LoadingSpinner Showcase", "playwright-showcase/loading-spinner")
    this.LoadingSpinner = LoadingSpinnerObj.get(this.page)
  }
}
