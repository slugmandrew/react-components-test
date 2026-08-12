import { expect, test } from "../fixtures/CustomTest"

test("TableObj works for basic table content", async ({ tablePage }) => {
  const table = tablePage.BasicTable

  await table.expectVisible()
  await table.expectHeaders("ID", "Name", "Role", "Score")
  expect(await table.getHeaderCount()).toBe(4)
  await expect(table.getHeader(1)).toHaveText("Name")
  await table.expectCaption("Basic people")
  await table.expectRowCount(3)
  await table.expectCellText(0, 1, "Charlie")
  await table.expectCellText(1, 2, "Engineer")
  await table.expectCellText(2, 3, "27")
})

test("TableObj works for empty table state", async ({ tablePage }) => {
  const table = tablePage.EmptyTable

  await table.expectVisible()
  await table.expectHeaders("ID", "Name", "Role", "Score")
  await table.expectRowCount(1)
  await table.expectNoData()
})

test("TableObj can sort by column headers", async ({ tablePage }) => {
  const table = tablePage.SortableTable

  await table.expectVisible()
  await table.expectCellText(0, 1, "Charlie")

  await table.sortByHeader("Name")
  await table.expectCellText(0, 1, "Alice")

  await table.sortByHeader("Name")
  await table.expectCellText(0, 1, "Charlie")
})

test("TableObj works for selectable rows", async ({ tablePage }) => {
  const table = tablePage.SelectableTable

  await table.expectVisible()
  await table.expectSelectedRowCount(0)

  await table.clickRow(1)
  await table.expectSelectedRowCount(1)
  await table.getRow(1).expectSelected()
  await table.getSelectedRow().expectColumnText(2, "Alice")

  await table.clickRow(2)
  await table.expectSelectedRowCount(1)
  await table.getRow(1).expectNotSelected()
  await table.getRow(2).expectSelected()
})

test("TableObj scopes selected rows to the current table", async ({ tablePage }) => {
  const firstTable = tablePage.SelectableTable
  const secondTable = tablePage.SecondarySelectableTable

  await secondTable.clickRow(0)
  await secondTable.getSelectedRow().expectColumnText(2, "Charlie")
  await firstTable.getSelectedRow().expectNotVisible()
})

test("TableObj works for pagination controls", async ({ tablePage }) => {
  const table = tablePage.PaginatedTable

  await table.expectVisible()
  await table.expectRowCount(2)
  await table.expectCellText(0, 1, "Charlie")
  await table.expectResultsText("Showing 1-2 of 5 results")

  await table.goToNextPage()
  await table.expectRowCount(2)
  await table.expectCellText(0, 1, "Bob")
  await table.expectResultsText("Showing 3-4 of 5 results")

  await table.goToLastPage()
  await table.expectRowCount(1)
  await table.expectCellText(0, 1, "Evan")
  await table.expectResultsText("Showing 5-5 of 5 results")

  await table.goToFirstPage()
  await table.expectRowCount(2)
  await table.expectCellText(0, 1, "Charlie")
})
