import { Page } from "@playwright/test"
import { ErrorDisplayObj } from "testing/ErrorDisplayObj"
import { BasePageObj } from "./BasePageObj"

export default class ErrorDisplayPageObj extends BasePageObj {
  readonly ErrorDisplay: ErrorDisplayObj

  constructor(page: Page) {
    super(page, "ErrorDisplay Showcase", "playwright-showcase/error-display")
    this.ErrorDisplay = ErrorDisplayObj.get(this.page)
  }
}
