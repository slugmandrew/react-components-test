import { BasePageObj } from "./BasePageObj"
import { Locator, Page } from "@playwright/test"
import { ModalObj } from "testing/ModalObj"

export default class ModalPageObj extends BasePageObj {
  readonly ConfirmationModalButton: Locator
  readonly InfoModalButton: Locator
  readonly ConfirmationModal: ModalObj
  readonly InfoModal: ModalObj

  constructor(page: Page) {
    super(page, "Modal Showcase", "playwright-showcase/modal")
    this.ConfirmationModalButton = this.page.getByRole("button", { name: "Open ConfirmationModal", exact: true })
    this.InfoModalButton = this.page.getByRole("button", { name: "Open InfoModal", exact: true })
    this.ConfirmationModal = ModalObj.getByTitle(this.page, "Confirmation Modal")
    this.InfoModal = ModalObj.getByTitle(this.page, "Info Modal")
  }
}
