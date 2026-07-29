import { Page } from "@playwright/test"
import { DatePickerObj } from "../../src/lib/testing"
import { BasePageObj } from "./BasePageObj"

export default class DatePickerPageObj extends BasePageObj {
  readonly DatePickerByLabel: DatePickerObj
  readonly DatePickerByPlaceholder: DatePickerObj
  readonly DatePickerWithValidation: DatePickerObj
  readonly DisabledDatePicker: DatePickerObj

  constructor(page: Page) {
    super(page, "DatePicker Showcase", "playwright-showcase/date-picker")
    this.DatePickerByLabel = DatePickerObj.getByLabel(this.page, "Date Picker One")
    this.DatePickerByPlaceholder = DatePickerObj.getByPlaceholder(this.page, "Pick value from date picker two")
    this.DatePickerWithValidation = DatePickerObj.getByLabel(this.page, "Date Picker With Validation")
    this.DisabledDatePicker = DatePickerObj.getByLabel(this.page, "Disabled Date Picker")
  }
}
