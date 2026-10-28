import { Locator, Page } from "@playwright/test"
import { TableObj } from "../../src/lib/testing"
import { BasePageObj } from "./BasePageObj"

export default class TablePageObj extends BasePageObj {
  readonly ClickableTable: TableObj
  readonly ClickedRow: Locator
  readonly BasicTable: TableObj
  readonly EmptyTable: TableObj
  readonly SortableTable: TableObj
  readonly SelectableTable: TableObj
  readonly SecondarySelectableTable: TableObj
  readonly PaginatedTable: TableObj
  readonly OpenedRow: Locator

  constructor(page: Page) {
    super(page, "Table Showcase", "playwright-showcase/table")
    const clickableSection = this.getShowcaseSection("Clickable table")
    this.ClickableTable = new TableObj(clickableSection)
    this.ClickedRow = clickableSection.getByLabel("Clicked row")
    this.BasicTable = new TableObj(this.getShowcaseSection("Basic table"))
    this.EmptyTable = new TableObj(this.getShowcaseSection("Empty table"))
    this.SortableTable = new TableObj(this.getShowcaseSection("Sortable table"))
    const selectableTableSection = this.getShowcaseSection("Selectable table")
    this.SelectableTable = new TableObj(selectableTableSection)
    this.SecondarySelectableTable = new TableObj(selectableTableSection, 1)
    this.OpenedRow = selectableTableSection.getByLabel("Opened row")
    this.PaginatedTable = new TableObj(this.getShowcaseSection("Paginated table"))
  }

  private getShowcaseSection(name: string) {
    return this.page.getByRole("region", { name, exact: true })
  }
}
