import { Locator, Page } from "@playwright/test"
import { expect, test } from "../fixtures/CustomTest"

// Keep the showcase header stationary during coordinate-based text selection.
test.use({ reducedMotion: "reduce" })

test("TableObj works for basic table content", async ({ tablePage }) => {
  const table = tablePage.BasicTable

  await table.expectVisible()
  await table.expectHeaders("ID", "Name", "Role", "Score")
  expect(await table.getHeaderCount()).toBe(4)
  await expect(table.getHeader(1)).toHaveText("Name")
  await table.expectCaption("Basic people")
  await table.expectRowCount(3)
  await table.expectCellText(0, 1, "Charlie")
  await expect(table.getRow(0).getColumn(1)).not.toHaveCSS("cursor", "pointer")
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

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`selection highlighting in ${colorScheme} mode`, () => {
    test.use({ colorScheme })

    test("selected cells stay highlighted through hover and range selection", async ({ tablePage, page }) => {
      const table = tablePage.SelectableTable
      const firstCell = table.getRow(0).getColumn(2)
      await expect(page.locator("html")).toHaveAttribute("data-mantine-color-scheme", colorScheme)
      await page.mouse.move(0, 0)
      const idleBackground = await firstCell.evaluate((cell) => getComputedStyle(cell).backgroundColor)

      await table.clickRow(0)
      await page.mouse.move(0, 0)
      await expect(firstCell).not.toHaveCSS("background-color", idleBackground)
      const selectedBackground = await firstCell.evaluate((cell) => getComputedStyle(cell).backgroundColor)
      await firstCell.hover()
      await expect(firstCell).toHaveCSS("background-color", selectedBackground)

      await table
        .getRow(2)
        .getColumn(2)
        .click({ modifiers: ["Shift"] })
      await page.mouse.move(0, 0)
      await table.expectSelectedRowCount(3)
      for (const cell of await table.getSelectedRows().getByRole("cell").all()) {
        await expect(cell).toHaveCSS("background-color", selectedBackground)
      }

      await table.clickRow(1)
      await page.mouse.move(0, 0)
      await expect(firstCell).toHaveCSS("background-color", idleBackground)
      await expect(table.getRow(1).getColumn(2)).toHaveCSS("background-color", selectedBackground)
      await expect(table.getRow(2).getColumn(2)).toHaveCSS("background-color", idleBackground)
    })
  })
}

test("Shift-click selects the visible row range without highlighting text", async ({ tablePage, page }) => {
  // Use a table without a double-click callback to exercise Shift's own text-selection guard.
  const table = tablePage.SecondarySelectableTable
  await table.getRow(0).getColumn(2).getByText("Charlie", { exact: true }).click()
  await table
    .getRow(2)
    .getColumn(2)
    .getByText("Bob", { exact: true })
    .click({ modifiers: ["Shift"] })

  await table.expectSelectedRowCount(3)
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe("")

  await table
    .getRow(1)
    .getColumn(2)
    .getByText("Alice", { exact: true })
    .click({ modifiers: ["Shift"] })
  await table.expectSelectedRowCount(2)
  await table.getRow(0).expectSelected()
  await table.getRow(1).expectSelected()
  await table.getRow(2).expectNotSelected()
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe("")
})

test("double-click opens the row without selecting its text", async ({ tablePage, page }) => {
  const table = tablePage.SelectableTable
  const name = table.getRow(1).getColumn(2).getByText("Alice", { exact: true })

  await expect(name).toHaveCSS("cursor", "pointer")
  await expect(table.getRow(1).getColumn(3)).toHaveCSS("cursor", "pointer")
  // Target the word itself, rather than the empty space in the middle of the cell.
  await name.click({ position: { x: 8, y: 8 } })
  await name.hover({ position: { x: 8, y: 8 } })
  await page.mouse.down({ clickCount: 2 })
  // Check before the callback can redraw the table and clear a brief highlight.
  const selectionDuringDoubleClick = await page.evaluate(() => window.getSelection()?.toString())
  await page.mouse.up({ clickCount: 2 })

  expect(selectionDuringDoubleClick).toBe("")
  await expect(tablePage.OpenedRow).toHaveText("Alice")
  await table.getRow(1).expectSelected()
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe("")

  await table.getRow(2).getColumn(0).getByRole("checkbox").dblclick()
  await expect(tablePage.OpenedRow).toHaveText("Alice")
  await table.getRow(2).expectNotSelected()
})

test("dragging still selects copyable text without selecting or opening a row", async ({ tablePage, page }) => {
  const table = tablePage.SelectableTable
  const name = table.getRow(0).getColumn(2).getByText("Charlie", { exact: true })

  await selectTextByDragging(page, name)

  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe("Charlie")
  await table.expectSelectedRowCount(0)
  await expect(tablePage.OpenedRow).toHaveText("No row opened")
  await page.keyboard.press("ControlOrMeta+c")
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe("Charlie")
})

test("dragging text does not invoke onRowClick, but an ordinary click does", async ({ tablePage, page }) => {
  const name = tablePage.ClickableTable.getRow(0).getColumn(1).getByText("Charlie", { exact: true })

  await selectTextByDragging(page, name)

  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe("Charlie")
  await expect(tablePage.ClickedRow).toHaveText("No row clicked")
  await page.keyboard.press("ControlOrMeta+c")
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe("Charlie")

  await tablePage.ClickableTable.getRow(1).getColumn(1).getByText("Alice", { exact: true }).click()
  await expect(tablePage.ClickedRow).toHaveText("2")
})

test("double-click still selects words when the table has no double-click action", async ({ tablePage, page }) => {
  const name = tablePage.SecondarySelectableTable.getRow(1).getColumn(2).getByText("Alice", { exact: true })

  await name.dblclick({ position: { x: 8, y: 8 } })

  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe("Alice")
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

// ====================== [ HELPERS ] ======================

async function selectTextByDragging(page: Page, text: Locator): Promise<void> {
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  // Scrolling compacts the sticky header asynchronously, even with reduced motion.
  await text.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }))
  await expect(page.locator("[data-page-header]")).toHaveAttribute("data-compact")
  await text.hover()
  // Hover can scroll to an edge while checking actionability; center again afterwards.
  await text.evaluate(async (element) => {
    element.scrollIntoView({ block: "center", behavior: "instant" })
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
  })
  const bounds = await text.evaluate((element) => {
    const range = document.createRange()
    range.selectNodeContents(element)
    const { x, y, width, height } = range.getBoundingClientRect()
    return { x, y, width, height }
  })
  const y = bounds.y + bounds.height / 2
  await page.mouse.move(bounds.x + 1, y)
  await page.mouse.down()
  await page.mouse.move(bounds.x + bounds.width - 1, y, { steps: 10 })
  await page.mouse.up()
}
