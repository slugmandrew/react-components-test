import { BasePageObj } from "./BasePageObj"
import { Page } from "@playwright/test"
import { MultiSelectObj } from "../../src/lib/testing"

export default class MultiSelectPageObj extends BasePageObj {
  readonly SelectByLabel: MultiSelectObj
  readonly SelectByPlaceholder: MultiSelectObj
  readonly SelectWithValidation: MultiSelectObj

  constructor(page: Page) {
    super(page, "MultiSelect Showcase", "playwright-showcase/multi-select")
    this.SelectByLabel = MultiSelectObj.getByLabel(this.page, "MultiSelect One")
    this.SelectByPlaceholder = MultiSelectObj.getByPlaceholder(this.page, "Pick value from select two")
    this.SelectWithValidation = MultiSelectObj.getByLabel(this.page, "MultiSelect With Validation")
  }
}
