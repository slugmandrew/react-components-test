import { expect, Locator, Page } from "@playwright/test"
import { Container, WrappedLocator } from "./WrappedLocator"
import { PanelObj } from "../testing"

export class TableObj extends WrappedLocator {
  private readonly container: Page
  private readonly containerRoot: Locator
  private readonly tableHead: Locator
  private readonly tableBody: Locator

  constructor(container: Page, index = 0) {
    super(container.getByRole("table").nth(index), "Table")
    this.container = container
    this.containerRoot = TableObj.isLocator(container) ? container : container.locator("body")
    this.tableHead = this.root.locator("thead")
    this.tableBody = this.root.locator("tbody")
  }

  getRow = (index: number): RowObj => {
    return new RowObj(this.container, this.tableBody.getByRole("row").nth(index), "Table Row")
  }

  getSelectedRow = (index = 0): RowObj => {
    return new RowObj(this.container, this.tableBody.locator("tr[data-selected='true']").nth(index), "Selected Table Row")
  }

  getRowCount = (): Promise<number> => {
    return this.tableBody.getByRole("row").count()
  }

  getHeader = (index: number): Locator => {
    return this.tableHead.getByRole("columnheader").nth(index)
  }

  getHeaderByText = (text: string): Locator => {
    return this.tableHead.getByRole("columnheader").filter({ hasText: new RegExp(`^\\s*${TableObj.escapeRegex(text)}\\s*$`) })
  }

  getHeaderCount = (): Promise<number> => {
    return this.tableHead.getByRole("columnheader").count()
  }

  getRows = (): Locator => {
    return this.tableBody.getByRole("row")
  }

  getSelectedRows = (): Locator => {
    return this.tableBody.locator("tr[data-selected='true']")
  }

  expectHeaders = async (...headers: string[]): Promise<void> => {
    const headerLocator = this.tableHead.getByRole("columnheader")
    await expect(headerLocator, `${this.name} should have ${headers.length} headers`).toHaveCount(headers.length)

    const actual = (await headerLocator.allInnerTexts()).map((header) => header.trim())
    expect(actual, `${this.name} headers should be [${headers.join(", ")}]`).toEqual(headers)
  }

  expectRowCount = async (count: number): Promise<void> => {
    await expect(this.getRows(), `${this.name} should have ${count} rows`).toHaveCount(count)
  }

  expectCellText = async (rowIndex: number, columnIndex: number, text: string | RegExp): Promise<void> => {
    await this.getRow(rowIndex).expectColumnText(columnIndex, text)
  }

  expectNoData = async (): Promise<void> => {
    await expect(this.tableBody.getByText("No data available"), `${this.name} should show no data message`).toBeVisible()
  }

  expectCaption = async (caption: string | RegExp): Promise<void> => {
    const captionLocator = this.root.locator("caption")
    await expect(captionLocator, `${this.name} should have caption "${caption}"`).toHaveText(caption)
  }

  sortByHeader = async (text: string): Promise<void> => {
    await this.getHeaderByText(text).click()
  }

  clickRow = async (index: number): Promise<void> => {
    await this.getRow(index).click()
  }

  expectSelectedRowCount = async (count: number): Promise<void> => {
    await expect(this.getSelectedRows(), `${this.name} should have ${count} selected rows`).toHaveCount(count)
  }

  expectResultsText = async (text: string | RegExp): Promise<void> => {
    await expect(this.containerRoot, `${this.name} should show pagination text "${text}"`).toContainText(text)
  }

  goToFirstPage = async (): Promise<void> => {
    await this.clickPaginationButton("Go to first page")
  }

  goToPreviousPage = async (): Promise<void> => {
    await this.clickPaginationButton("Go to previous page")
  }

  goToNextPage = async (): Promise<void> => {
    await this.clickPaginationButton("Go to next page")
  }

  goToLastPage = async (): Promise<void> => {
    await this.clickPaginationButton("Go to last page")
  }

  private clickPaginationButton = async (name: string): Promise<void> => {
    await this.container.getByRole("button", { name, exact: true }).click()
  }

  private static escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  }

  private static isLocator(container: Container): container is Locator {
    return "page" in container && typeof container.page === "function"
  }
}

export class RowObj extends PanelObj {
  getColumn = (index: number): Locator => {
    return this.root.getByRole("cell").nth(index)
  }

  getColumnValue = (index: number): Promise<string | null> => {
    return this.getColumn(index).textContent()
  }

  click = async (): Promise<void> => {
    await this.root.click()
  }

  expectColumnText = async (index: number, text: string | RegExp): Promise<void> => {
    await expect(this.getColumn(index), "Table cell should have expected text").toHaveText(text)
  }

  expectSelected = async (): Promise<void> => {
    await expect(this.root, "Table row should be selected").toHaveAttribute("data-selected", "true")
  }

  expectNotSelected = async (): Promise<void> => {
    await expect(this.root, "Table row should not be selected").not.toHaveAttribute("data-selected", "true")
  }
}
