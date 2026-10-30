import { Page } from "@playwright/test"
import { ToggleButtonsObj } from "testing/ToggleButtonsObj"
import { BasePageObj } from "./BasePageObj"

export default class ToggleButtonsPageObj extends BasePageObj {
  readonly ToggleButtons: ToggleButtonsObj

  constructor(page: Page) {
    super(page, "ToggleButtons Showcase", "playwright-showcase/toggle-buttons")
    this.ToggleButtons = ToggleButtonsObj.getByLabel(this.page, "View")
  }
}
