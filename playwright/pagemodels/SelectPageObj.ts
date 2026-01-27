import { SelectObj } from "testing/SelectObj"
import { BasePageObj } from "./BasePageObj"
import { Page } from "@playwright/test"

export default class SelectPageObj extends BasePageObj {
  readonly SelectByLabel: SelectObj
  readonly SelectByPlaceholder: SelectObj
  readonly SelectWithValidation: SelectObj

  constructor(page: Page) {
    super(page, "Select Showcase", "playwright-showcase/select")
    this.SelectByLabel = SelectObj.getByLabel(this.page, "Select One")
    this.SelectByPlaceholder = SelectObj.getByPlaceholder(this.page, "Pick value from select two")
    this.SelectWithValidation = SelectObj.getByLabel(this.page, "Select With Validation")
  }
}
