import { Page } from "@playwright/test"
import { AppStatusObj } from "testing/AppStatusObj"
import { BasePageObj } from "./BasePageObj"

export default class AppStatusPageObj extends BasePageObj {
  readonly AppStatus: AppStatusObj

  constructor(page: Page) {
    super(page, "AppStatus Showcase", "playwright-showcase/app-status")
    this.AppStatus = AppStatusObj.get(this.page)
  }
}
