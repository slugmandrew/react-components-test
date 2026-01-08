import { UserCardObj } from "testing/UserCardObj"
import { BasePageObj } from "./BasePageObj"
import { Page } from "@playwright/test"

export default class UserCardPageObj extends BasePageObj {
  readonly UserCardOne: UserCardObj
  readonly UserCardTwo: UserCardObj
  readonly UserCardThree: UserCardObj

  constructor(page: Page) {
    super(page, "UserCard Showcase", "playwright-showcase/user-card")
    this.UserCardOne = UserCardObj.getByText(this.page, "user-one")
    this.UserCardTwo = UserCardObj.getByText(this.page, "user-two")
    this.UserCardThree = UserCardObj.getByText(this.page, "user-three")
  }
}
