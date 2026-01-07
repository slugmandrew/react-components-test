import { Locator, Page } from "@playwright/test"
import { WrappedLocator } from "./WrappedLocator"

export class TableObj extends WrappedLocator {
  readonly TableHead: Locator
  readonly TableBody: Locator

  constructor(container: Page | Locator, index = 0) {
    super(container.getByRole("table").nth(index), "Table")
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
    return this.TableHead.getByRole("columnheader").filter({ hasText: new RegExp(`^${text}$`) })
  }
}

export class RowObj extends WrappedLocator {
  getColumn = (index: number): Locator => {
    return this.root.getByRole("cell").nth(index)
  }

  getColumnValue = (index: number): Promise<string | null> => {
    return this.getColumn(index).textContent()
  }
}
