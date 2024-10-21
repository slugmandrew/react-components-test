import React, { FC, ReactElement, useEffect, useRef, useState } from "react"
import {
  Column,
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  PaginationState,
  RowSelectionState,
  SortingState,
  Updater,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table"
import { Center, Flex, Group, Menu, Select, Space, Stack, Table as MantineTable, Text } from "@mantine/core"
import classes from "./Table.module.css"
import { FormpipeSpacing } from "../../../global/types"
import { usePagination } from "@mantine/hooks"
import { Button } from "../Button/Button"
import { Icon } from "../Icon/Icon"
import { ActionIcon } from "../ActionIcon/ActionIcon"

type TablePaginationProps = {
  state: PaginationState
  setPaginationState: (updater: Updater<PaginationState>) => void
  fullResultCount?: number
  manualPagination: boolean
}

type TableSortingProps = {
  state: SortingState
  setSortingState: (updater: Updater<SortingState>) => void
  manualSorting: boolean
  enableMultiSort?: boolean
}

type TableSelectionProps<T> = {
  state: RowSelectionState
  setRowSelectionState: (updater: Updater<RowSelectionState>) => void
  selectionColumn: ColumnDef<T>
  enableRowSelection: true
  enableMultiRowSelection?: boolean
}

type TableVisibilityProps = {
  state: VisibilityState
  setVisibilityState: (updater: Updater<VisibilityState>) => void
}

export type TableProps<T> = {
  // Standard Tanstack Table stuff
  columns: ColumnDef<T>[]
  data: T[]
  // Pagination is optional, but if passed in, it *must* include everything except fullResultCount
  pagination?: TablePaginationProps
  // Sorting is optional, but if passed in, it *must* include everything except manualSorting
  sorting?: TableSortingProps
  // Selection is optional, but if passed in, it *must* include everything except enableRowSelection
  selection?: TableSelectionProps<T>
  // onRowClick is optional, to allow opening/redirection with context of the selected row 
  onRowClick?: (id: T extends { id: infer U } ? U : never) => void
  // Visibility is optional, but if passed in, it *must* include everything
  visibility?: TableVisibilityProps
  // Text shown at the bottom of the table.
  caption?: string
  // whether the table is full-width
  fullWidth?: boolean
  // whether the table should allow resizing
  enableColumnResizing?: boolean
  // whether the table should automatically set column width based on the content
  autoColumnWidth?: boolean
  // A subset of Mantine's table props, to allow different visual styles
  verticalSpacing?: FormpipeSpacing
  horizontalSpacing?: FormpipeSpacing
  stickyHeader: boolean
}

/**
 * A generic table component that uses the Mantine Table component with Tanstack Table. The table requires a type T of data to display.
 *
 * Props are a mixture of Mantine props and Tanstack Table props.
 *
 * @param columns - The columns to display in the table. Must be ColumnDef<T>.
 * @param data - The data to display in the table. Must be of type T[]. If data is empty, the table will not render.
 * @param pagination - The pagination state and updater.
 * @param sorting - The sorting state and updater. Sorting can be automatic or manual, so ensure the manualSorting prop is set accordingly.
 * @param selection - The selection state and updater. If setting selection, ensure a column to allow selection is included in the columns prop.
 * @param visibility - The visibility state and updater. This allows columns to be hidden or shown.
 * @param caption - The text to display at the bottom of the table
 * @param fullWidth - Whether the table should take up all available horizontal space. Defaults to true.
 * @param enableColumnResizing - Whether the table should allow resizing of columns. Defaults to false.
 * @param autoColumnWidth - Whether the table should automatically set column width based on the content. Defaults to false.
 * @param verticalSpacing - The vertical spacing between rows (MantineSpacing). Defaults to "md".
 * @param horizontalSpacing - The horizontal spacing between columns (MantineSpacing). Defaults to "md".
 * @param stickyHeader - Whether the header should be sticky (boolean). Defaults to false.
 */
export const Table = <T,>({
  columns,
  data,
  pagination,
  sorting,
  selection,
  onRowClick,
  visibility,
  caption,
  fullWidth = true,
  enableColumnResizing = false,
  autoColumnWidth = false,
  verticalSpacing = "sm",
  horizontalSpacing = "md",
  stickyHeader = false,
}: TableProps<T>): ReactElement => {
  // Store the column widths for resizing
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({})
  // Keep track of whether we are on the initial render (see useEffect below)
  const [initialRender, setInitialRender] = useState(true)

  // Time to set up tanstack table...
  const table = useReactTable<T>({
    defaultColumn: { size: 60, minSize: 60 },
    // if selection props were passed in, add the mandatory selection column as the first column. This MUST be the case as we slice off a column later on.
    columns: selection ? [selection.selectionColumn, ...columns] : columns,
    data,
    // always add the standard row models
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    // if pagination props were passed in, add the pagination row model
    getPaginationRowModel: pagination ? getPaginationRowModel() : undefined,
    state: {
      pagination: pagination?.state,
      sorting: sorting?.state,
      rowSelection: selection?.state,
      columnVisibility: visibility?.state,
      columnSizing: columnWidths,
    },
    // pagination
    onPaginationChange: pagination?.setPaginationState,
    manualPagination: pagination?.manualPagination,
    // sorting
    onSortingChange: sorting?.setSortingState,
    manualSorting: sorting?.manualSorting, // enable this if, for example, we are performing sorting server-side
    enableMultiSort: sorting?.enableMultiSort, // whether we can sort on multiple columns (SHIFT + click)
    enableMultiRemove: sorting?.enableMultiSort, // whether we can remove multiple sorts by clicking a new column
    // visibility
    onColumnVisibilityChange: visibility?.setVisibilityState,
    // selection
    onRowSelectionChange: selection?.setRowSelectionState,
    enableRowSelection: selection?.enableRowSelection,
    enableMultiRowSelection: selection?.enableMultiRowSelection,
    // resizing
    enableColumnResizing: enableColumnResizing,
    columnResizeMode: "onChange",
    onColumnSizingChange: setColumnWidths,
  })

  const tableRef = useRef<HTMLTableElement>(null)

  /**
   * Calculate the column widths on the initial render, if autoColumnWidth is set.
   * This is done by measuring the width of each header cell in the table, and setting values in columnWidths.
   * The columns are always set to `width: max-content` on the initial render, and then set to the correct width after the first render.
   * This ensures that column resizing works correctly, as each column knows its correct width.
   */
  useEffect(() => {
    if (autoColumnWidth && initialRender) {
      // create an object to store the widths of each column as we find them
      const widths: Record<string, number> = {}
      // grab the table from the ref
      const tableElement = tableRef.current
      if (tableElement) {
        // get all the header cells
        const headers = tableElement.querySelectorAll("th")
        headers.forEach((header) => {
          const clientWidth = header.offsetWidth
          // name is stored as a data attribute on the header
          const columnName = header.getAttribute("data-name")
          // set into our internal object
          widths[columnName!] = clientWidth
        })
        // set the column widths on our component state
        setColumnWidths(widths)
      }
    }
    // now we finished, any subsequent renders will not force the columns to fit all of the content
    setInitialRender(false)
  }, [])

  // Every cell has 16px padding on either side, and we need to compensate for this when setting the width of the internal divs.
  const cellPadding = 32

  return (
    <Stack w={fullWidth ? "100%" : undefined} gap={"md"}>
      <MantineTable.ScrollContainer minWidth={"100%"} type={"native"}>
        <MantineTable
          ref={tableRef}
          stickyHeader={stickyHeader}
          withColumnBorders={true}
          withRowBorders={true}
          withTableBorder={true}
          verticalSpacing={verticalSpacing}
          horizontalSpacing={horizontalSpacing}
          highlightOnHover
          highlightOnHoverColor={"gray.0"}
          captionSide={"bottom"}
          classNames={classes}>
          {caption && <MantineTable.Caption pos={"sticky"}>{caption}</MantineTable.Caption>}
          {/* header, including sorting functionality */}
          <MantineTable.Thead>
            {table.getHeaderGroups().map((headerGroup, index) => (
              <MantineTable.Tr key={`${headerGroup.id}-${index}`}>
                {headerGroup.headers.map((header, index) => (
                  <MantineTable.Th
                    key={`${header.id}-${index}`}
                    colSpan={header.colSpan}
                    /* On the initial render, we want to set max-content on the header, and after that we just render the exact size */
                    style={{ width: initialRender ? "max-content" : header.getSize() }}
                    data-name={header.id}>
                    <>
                      {/* If sorting has been passed in, we render a sortable column */}
                      {sorting ? (
                        <div
                          onClick={header.column.getToggleSortingHandler()}
                          style={{ width: initialRender ? "max-content" : header.getSize() - cellPadding }}
                          data-truncation={true}>
                          <Group>
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            {{
                              asc: <Icon name={"arrow-up"} />,
                              desc: <Icon name={"arrow-down"} />,
                            }[header.column.getIsSorted() as string] ?? null}
                          </Group>
                        </div>
                      ) : (
                        // Otherwise, we just render the header
                        <div style={{ width: initialRender ? "max-content" : header.getSize() - cellPadding }} data-truncation={true}>
                          {flexRender(header.column.columnDef.header, header.getContext())}
                        </div>
                      )}
                      {enableColumnResizing && (
                        <div
                          className={classes.resizer}
                          data-resizing={header.column.getIsResizing()}
                          onMouseDown={header.getResizeHandler()}
                          onTouchStart={header.getResizeHandler()}
                          onDoubleClick={() => header.column.resetSize()}
                        />
                      )}
                    </>
                  </MantineTable.Th>
                ))}
              </MantineTable.Tr>
            ))}
          </MantineTable.Thead>
          <MantineTable.Tbody>
            {/* If we have nothing to show, just render a single row to say so */}
            {table.getRowCount() === 0 ? (
              <MantineTable.Tr>
                <MantineTable.Td colSpan={table.getAllColumns().length}>
                  <Center>No data available</Center>
                </MantineTable.Td>
              </MantineTable.Tr>
            ) : (
              // Print the table data
              table.getRowModel().rows.map((row, index) => (
                <MantineTable.Tr
                key={`${row.id}-${index}`}
                onClick={() => {
                  if (typeof row.original === 'object' && row.original !== null && 'id' in row.original) {
                    onRowClick?.(row.original.id as T extends { id: infer U } ? U : never)
                  }
                }}
                data-selected={selection && row.getIsSelected()}>
                  {row.getVisibleCells().map((cell, index) => (
                    /* On the initial render, we want to set max-content on the content as well, and after that we just render the exact size */
                    <MantineTable.Td key={`${cell.id}-${index}`} style={{ width: initialRender ? "max-content" : cell.column.getSize() }}>
                      <div style={{ width: initialRender ? "max-content" : cell.column.getSize() - cellPadding }} data-truncation={true}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </div>
                    </MantineTable.Td>
                  ))}
                </MantineTable.Tr>
              ))
            )}
          </MantineTable.Tbody>
        </MantineTable>
      </MantineTable.ScrollContainer>
      {/* TODO: Probably merge TableControls with ColumnVisibility to improve rendering */}
      <Group justify={"space-between"}>
        {/* If pagination was set, table controls are rendered outside the scrollable area, so they always stay on screen. */}
        {pagination ? (
          <TableControls
            pageSize={table.getState().pagination.pageSize}
            pageIndex={table.getState().pagination.pageIndex}
            setPageIndex={table.setPageIndex}
            fullResultCount={pagination.fullResultCount}
          />
        ) : (
          <Space /> // If no pagination, we need to keep the visibility button on the right
        )}
        {/* If visibility was set, show the column visibility button, slicing off the first column if we have a selection column */}
        {visibility && <ColumnVisibility columns={selection ? table.getAllLeafColumns().slice(1) : table.getAllLeafColumns()} />}
      </Group>
    </Stack>
  )
}

type TableControlsProps = {
  pageSize: number
  pageIndex: number
  setPageIndex: (index: number) => void
  fullResultCount?: number
}

/**
 * A component that displays the table controls for a Table component.
 *
 * Is rendered when the pagination prop is passed to the Table component.
 *
 * @param pageSize - The number of items per page
 * @param pageIndex - The current page index
 * @param setPageIndex - The function to set the page index
 * @param fullResultCount - The total number of results. If omitted, the total will not be shown.
 */
export const TableControls: FC<TableControlsProps> = ({ pageSize, pageIndex, setPageIndex, fullResultCount = 0 }) => {
  const pageCount = fullResultCount ? Math.ceil(fullResultCount / pageSize) : 0

  const selectValues = Array.from({ length: pageCount }, (_, i) => `Page ${i + 1}`)

  const pagination = usePagination({
    total: pageCount,
    page: pageIndex + 1,
    onChange: (page: number) => {
      setPageIndex(page - 1)
    },
  })

  return (
    <Group align={"center"} justify={"space-between"}>
      <Group justify={"flex-start"} gap={"sm"}>
        {pageCount && (
          <>
            <ActionIcon matchFormSize icon={"arrow-left-to-line"} size={"xs"} variant={"outline"} onClick={pagination.first} aria-label={"Go to first page"} />
            <ActionIcon matchFormSize icon={"arrow-left"} size={"xs"} variant={"outline"} onClick={pagination.previous} aria-label={"Go to previous page"} />
            <Select
              variant={"outline"}
              size={"xs"}
              value={`Page ${pageIndex + 1}`}
              onChange={(pageString) => pageString && setPageIndex(Number(pageString.slice(5)) - 1)}
              data={selectValues}
              width={100}
              aria-label={"Select page"}
            />
            <ActionIcon matchFormSize icon={"arrow-right"} size={"xs"} variant={"outline"} onClick={pagination.next} aria-label={"Go to next page"} />
            <ActionIcon matchFormSize icon={"arrow-right-to-line"} size={"xs"} variant={"outline"} onClick={pagination.last} aria-label={"Go to last page"} />
          </>
        )}
      </Group>
      <Text>
        Showing{" "}
        <Text span fw={700}>
          {Math.min(pageSize, fullResultCount)} of {fullResultCount}{" "}
        </Text>{" "}
        results
      </Text>
    </Group>
  )
}

type ColumnVisibilityProps<T> = {
  columns: Column<T>[]
}

/**
 * A component that displays a menu to show or hide columns in a GenericTableMantine component.
 *
 * Shows all columns in a dropdown menu, with a checkmark or cross to indicate visibility. Columns that do not have visibility enabled are disabled.
 *
 * @param columns All columns in the table. Should be called with getAllLeafColumns() from the useReactTable hook.
 */
export const ColumnVisibility = <T,>({ columns }: ColumnVisibilityProps<T>) => (
  <Flex justify={"flex-end"}>
    <Menu id={"column-visibility-menu"} closeOnItemClick={false} position={"bottom-start"}>
      <Menu.Target>
        <Button variant={"outline"} size={"xs"}>
          Show / Hide Columns
        </Button>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>Columns</Menu.Label>
        <Menu.Divider />
        {columns.map((column) => (
          <Menu.Item
            disabled={!column.getCanHide()}
            key={column.id + "-toggle"}
            leftSection={<Icon name={column.getIsVisible() ? "check" : "xmark"} />}
            onClick={column.getToggleVisibilityHandler()}>
            {column.columnDef.header?.toString()}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  </Flex>
)
