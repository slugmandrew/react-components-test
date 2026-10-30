import { Page } from "@playwright/test"
import { ErrorReferenceObj } from "testing/ErrorReferenceObj"
import { BasePageObj } from "./BasePageObj"

export default class ErrorReferencePageObj extends BasePageObj {
  readonly ErrorReference: ErrorReferenceObj

  constructor(page: Page) {
    super(page, "ErrorReference Showcase", "playwright-showcase/error-reference")
    this.ErrorReference = ErrorReferenceObj.get(this.page)
  }
}
