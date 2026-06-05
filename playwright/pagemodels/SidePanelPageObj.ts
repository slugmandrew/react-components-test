import { Page } from "@playwright/test"
import { SidePanelObj } from "testing/SidePanelObj"
import { BasePageObj } from "./BasePageObj"

export default class SidePanelPageObj extends BasePageObj {
  readonly SidePanel: SidePanelObj

  constructor(page: Page) {
    super(page, "SidePanel Showcase", "playwright-showcase/side-panel")
    this.SidePanel = SidePanelObj.getBySide(this.page, "left")
  }
}
