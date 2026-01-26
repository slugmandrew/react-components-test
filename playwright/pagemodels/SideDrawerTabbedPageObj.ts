import { BasePageObj } from "./BasePageObj"
import { Locator, Page } from "@playwright/test"
import { SideDrawerTabbedObj } from "testing/SideDrawerTabbedObj"

export default class SideDrawerPageObj extends BasePageObj {
  readonly SideDrawerButton: Locator
  readonly SideDrawer: SideDrawerTabbedObj

  constructor(page: Page) {
    super(page, "SideDrawerTabbed Showcase", "playwright-showcase/side-drawer-tabbed")
    this.SideDrawerButton = this.page.getByRole("button", { name: "Open SideDrawerTabbed", exact: true })
    this.SideDrawer = SideDrawerTabbedObj.getByPosition(this.page, "right")
  }
}
