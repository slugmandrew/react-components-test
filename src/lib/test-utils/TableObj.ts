import { expect, Locator, Page } from "@playwright/test"
import { WrappedLocator } from "./WrappedLocator"

export type TableContainer = Page | Locator

export class TableObj extends WrappedLocator {
  private readonly container: TableContainer
  private readonly containerRoot: Locator
  readonly TableHead: Locator
  readonly TableBody: Locator

  constructor(container: TableContainer, index = 0) {
    super(container.getByRole("table").nth(index), "Table")
    this.container = container
    this.containerRoot = TableObj.isLocator(container) ? container : container.locator("body")
    this.TableHead = this.root.locator("thead")
    this.TableBody = this.root.locator("tbody")
  }

  getRow = (index: number): RowObj => {
    return new RowObj(this.TableBody.getByRole("row").nth(index), "Table Row")
  }

  getSelectedRow = (index = 0): RowObj => {
    return new RowObj(this.TableBody.locator("//tr[@data-selected='true']").nth(index), "Selected Table Row")
  }

  getHeader = (index: number): Locator => {
    return this.TableHead.getByRole("columnheader").nth(index)
  }

  getHeaderByText = (text: string): Locator => {
    return this.TableHead.getByRole("columnheader").filter({ hasText: new RegExp(`^\\s*${TableObj.escapeRegex(text)}\\s*$`) })
  }

  getRows = (): Locator => {
    return this.TableBody.getByRole("row")
  }

  getSelectedRows = (): Locator => {
    return this.TableBody.locator("tr[data-selected='true']")
  }

  expectHeaders = async (...headers: string[]): Promise<void> => {
    const headerLocator = this.TableHead.getByRole("columnheader")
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
    await expect(this.TableBody.getByText("No data available"), `${this.name} should show no data message`).toBeVisible()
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
    await this.container.getByRole("button", { name: "Go to first page", exact: true }).click()
  }

  goToPreviousPage = async (): Promise<void> => {
    await this.container.getByRole("button", { name: "Go to previous page", exact: true }).click()
  }

  goToNextPage = async (): Promise<void> => {
    await this.container.getByRole("button", { name: "Go to next page", exact: true }).click()
  }

  goToLastPage = async (): Promise<void> => {
    await this.container.getByRole("button", { name: "Go to last page", exact: true }).click()
  }

  private static escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  }

  private static isLocator(container: TableContainer): container is Locator {
    return "page" in container && typeof container.page === "function"
  }
}

export class RowObj extends WrappedLocator {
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
