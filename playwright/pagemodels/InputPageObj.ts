import { BasePageObj } from "./BasePageObj"
import { Page } from "@playwright/test"
import { InputObj } from "testing/InputObj"

export default class InputPageObj extends BasePageObj {
  readonly TextInput: InputObj
  readonly NumberInput: InputObj
  readonly DateInput: InputObj
  readonly TimeInput: InputObj
  readonly PasswordInput: InputObj
  readonly RequiredInput: InputObj
  readonly DisabledInput: InputObj

  constructor(page: Page) {
    super(page, "Input Showcase", "playwright-showcase/input")
    this.TextInput = InputObj.getByLabel(this.page, "Text Input")
    this.NumberInput = InputObj.getByLabel(this.page, "Number Input")
    this.DateInput = InputObj.getByLabel(this.page, "Date Input")
    this.TimeInput = InputObj.getByLabel(this.page, "Time Input")
    this.PasswordInput = InputObj.getByLabel(this.page, "Password Input")
    this.RequiredInput = InputObj.getByLabel(this.page, "Required Input")
    this.DisabledInput = InputObj.getByLabel(this.page, "Disabled Input")
  }
}
