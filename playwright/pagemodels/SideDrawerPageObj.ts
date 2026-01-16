import { BasePageObj } from "./BasePageObj"
import { Locator, Page } from "@playwright/test"
import { SideDrawerObj } from "testing/SideDrawerObj"

export default class SideDrawerPageObj extends BasePageObj {
  readonly SideDrawerButton: Locator
  readonly SideDrawer: SideDrawerObj

  constructor(page: Page) {
    super(page, "SideDrawer Showcase", "playwright-showcase/side-drawer")
    this.SideDrawerButton = this.page.getByRole("button", { name: "Open SideDrawer", exact: true })
    this.SideDrawer = SideDrawerObj.getByPosition(this.page, "right")
  }
}
