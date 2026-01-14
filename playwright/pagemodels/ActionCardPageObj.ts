import { ActionCardObj } from "testing/ActionCardObj"
import { BasePageObj } from "./BasePageObj"
import { Page } from "@playwright/test"

export default class ActionCardPageObj extends BasePageObj {
  readonly ActionCardOne: ActionCardObj
  readonly ActionCardTwo: ActionCardObj
  readonly ActionCardThree: ActionCardObj
  readonly ActionCardFour: ActionCardObj

  constructor(page: Page) {
    super(page, "ActionCard Showcase", "playwright-showcase/action-card")
    this.ActionCardOne = ActionCardObj.getByText(this.page, "Action Card 1")
    this.ActionCardTwo = ActionCardObj.getByText(this.page, "Action Card 2")
    this.ActionCardThree = ActionCardObj.getByText(this.page, "Action Card 3")
    this.ActionCardFour = ActionCardObj.getByText(this.page, "Action Card 4")
  }
}
