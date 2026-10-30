import { Page } from "@playwright/test"
import { NotFoundObj } from "testing/NotFoundObj"
import { BasePageObj } from "./BasePageObj"

export default class NotFoundPageObj extends BasePageObj {
  readonly NotFound: NotFoundObj

  constructor(page: Page) {
    super(page, "NotFound Showcase", "playwright-showcase/not-found")
    this.NotFound = NotFoundObj.get(this.page)
  }
}
