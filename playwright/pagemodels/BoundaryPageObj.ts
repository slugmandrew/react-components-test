import { Page } from "@playwright/test"
import { BoundaryObj } from "testing/BoundaryObj"
import { BasePageObj } from "./BasePageObj"

export default class BoundaryPageObj extends BasePageObj {
  readonly Boundary: BoundaryObj

  constructor(page: Page) {
    super(page, "Boundary Showcase", "playwright-showcase/boundary")
    this.Boundary = new BoundaryObj(this.page)
  }
}
