import { BasePageObj } from "./BasePageObj"
import { Page } from "@playwright/test"
import { SegmentedControlObj } from "testing/SegmentedControlObj"

export default class SegmentedControlPageObj extends BasePageObj {
  readonly BasicSegmentedControl: SegmentedControlObj
  readonly ValidatedSegmentedControl: SegmentedControlObj
  readonly RequiredSegmentedControl: SegmentedControlObj
  readonly DisabledSegmentedControl: SegmentedControlObj
  readonly OptionDisabledSegmentedControl: SegmentedControlObj

  constructor(page: Page) {
    super(page, "SegmentedControl Showcase", "playwright-showcase/segmented-control")

    this.BasicSegmentedControl = SegmentedControlObj.getByLabel(this.page, "Basic Segmented Control")

    this.ValidatedSegmentedControl = SegmentedControlObj.getByLabel(this.page, "Validated Segmented Control")

    this.RequiredSegmentedControl = SegmentedControlObj.getByLabel(this.page, "Required Segmented Control")

    this.DisabledSegmentedControl = SegmentedControlObj.getByLabel(this.page, "Disabled Segmented Control")

    this.OptionDisabledSegmentedControl = SegmentedControlObj.getByLabel(this.page, "Option Disabled Segmented Control")
  }
}
