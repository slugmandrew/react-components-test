import { UserCardObj } from "testing/UserCardObj"
import { BasePageObj } from "./BasePageObj"
import { Page } from "@playwright/test"

export default class UserCardPageObj extends BasePageObj {
  readonly UserCardOne: UserCardObj
  readonly UserCardTwo: UserCardObj
  readonly UserCardThree: UserCardObj
  readonly UserCardFour: UserCardObj

  constructor(page: Page) {
    super(page, "UserCard Showcase", "playwright-showcase/user-card")
    this.UserCardOne = UserCardObj.getByUsername(this.page, "user-one")
    this.UserCardTwo = UserCardObj.getByUsername(this.page, "user-two")
    this.UserCardThree = UserCardObj.getByUsername(this.page, "user-three")
    this.UserCardFour = UserCardObj.getByUsername(this.page, "user-four")
  }
}
