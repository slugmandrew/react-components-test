import React, { CSSProperties, FC, ReactElement, ReactNode } from "react"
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
import { FormpipeSpacing } from "global/types"
import classes from "./Table.module.css"
import { usePagination } from "@mantine/hooks"
import { Button } from "lib/components/Button/Button"
import { Icon } from "lib/components/Icon/Icon"
import { ActionIcon } from "lib/components/ActionIcon/ActionIcon"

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
  // Visibility is optional, but if passed in, it *must* include everything
  visibility?: TableVisibilityProps
  // Text shown at the bottom of the table
  caption?: string
  // whether the table is full-width
  fullWidth?: boolean
  // A subset of Mantine's table props, to allow different visual styles
  verticalSpacing?: FormpipeSpacing
  horizontalSpacing?: FormpipeSpacing
  stickyHeader: boolean
}

// Ensures the cell content never wraps onto multiple lines
const InternalCellDiv: FC<{ children: ReactNode; style?: CSSProperties; onClick?: (event: unknown) => void }> = ({ children, style, onClick }) => {
  const defaultStyle = { width: "max-content" }
  const combinedStyle = { ...defaultStyle, ...style }
  return (
    <div style={combinedStyle} onClick={onClick}>
      {children}
    </div>
  )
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
  visibility,
  caption,
  fullWidth = true,
  verticalSpacing = "sm",
  horizontalSpacing = "md",
  stickyHeader = false,
}: TableProps<T>): ReactElement => {
  // Time to set up tanstack table...
  const table = useReactTable<T>({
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
    columnResizeMode: "onChange",
  })

  return (
    <Stack w={fullWidth ? "100%" : undefined} gap={"md"}>
      <MantineTable.ScrollContainer minWidth={fullWidth ? "1000px" : "200px"}>
        <MantineTable
          stickyHeader={stickyHeader}
          withColumnBorders={true}
          withRowBorders={true}
          withTableBorder={true}
          verticalSpacing={verticalSpacing}
          horizontalSpacing={horizontalSpacing}
          highlightOnHover
          highlightOnHoverColor={"gray.0"}
          classNames={{
            thead: classes.thead,
            tbody: classes.tbody,
            th: classes.th,
            tr: classes.tr,
          }}>
          {caption && <MantineTable.Caption pos={"sticky"}>{caption}</MantineTable.Caption>}
          {/* header, including sorting functionality */}
          <MantineTable.Thead>
            {table.getHeaderGroups().map((headerGroup, index) => (
              <MantineTable.Tr key={`${headerGroup.id}-${index}`}>
                {headerGroup.headers.map((header, index) => (
                  <MantineTable.Th key={`${header.id}-${index}`}>
                    {/* If sorting has been passed in, we render a sortable column */}
                    {sorting ? (
                      <InternalCellDiv style={{ cursor: "pointer" }} onClick={header.column.getToggleSortingHandler()}>
                        <Group>
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {{
                            asc: <Icon name={"arrow-up"} />,
                            desc: <Icon name={"arrow-down"} />,
                          }[header.column.getIsSorted() as string] ?? null}
                        </Group>
                      </InternalCellDiv>
                    ) : (
                      // Otherwise, we just render the header
                      <InternalCellDiv>{flexRender(header.column.columnDef.header, header.getContext())}</InternalCellDiv>
                    )}
                  </MantineTable.Th>
                ))}
              </MantineTable.Tr>
            ))}
          </MantineTable.Thead>
          <MantineTable.Tbody>
            {/* If we have nothing to show, just render a single row to say so */}
            {table.getRowCount() === 0 ? (
              <MantineTable.Tr>
                <MantineTable.Td colSpan={table.getAllLeafColumns().length}>
                  <Center>No data available</Center>
                </MantineTable.Td>
              </MantineTable.Tr>
            ) : (
              // Print the table data
              table.getRowModel().rows.map((row, index) => (
                <MantineTable.Tr key={`${row.id}-${index}`} bg={selection && row.getIsSelected() ? "var(--mantine-color-gray-1)" : undefined}>
                  {row.getVisibleCells().map((cell, index) => (
                    <MantineTable.Td key={`${cell.id}-${index}`}>
                      <InternalCellDiv>{flexRender(cell.column.columnDef.cell, cell.getContext())}</InternalCellDiv>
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
 * A component that displays the table controls for a GenericTableMantine component.
 *
 * Is rendered when the pagination prop is passed to the GenericTableMantine component.
 *
 * @param pageSize - The number of items per page
 * @param pageIndex - The current page index
 * @param setPageIndex - The function to set the page index
 * @param fullResultCount - The total number of results. If omitted, the total will not be shown.
 */
const TableControls: FC<TableControlsProps> = ({ pageSize, pageIndex, setPageIndex, fullResultCount = 0 }) => {
  const pageCount = fullResultCount ? Math.ceil(fullResultCount / pageSize) : 0

  const selectValues = Array.from({ length: pageCount }, (_, i) => `Page ${i + 1}`)

  const pagination = usePagination({
    total: pageCount,
    page: pageIndex + 1,
    onChange: (page: number) => {
      console.log("Changing page to", page - 1)
      setPageIndex(page - 1)
    },
  })

  return (
    <Group align={"center"} justify={"space-between"}>
      <Group justify={"flex-start"} gap={"sm"}>
        {pageCount && (
          <>
            <ActionIcon icon={"arrow-left-to-line"} size={"md"} color={"secondary"} variant={"outline"} onClick={pagination.first} />
            <ActionIcon icon={"arrow-left"} size={"md"} color={"secondary"} variant={"outline"} onClick={pagination.previous} />
            <Select
              classNames={{
                wrapper: classes.select,
                input: classes.input,
              }}
              size={"xs"}
              w={110}
              value={`Page ${pageIndex + 1}`}
              onChange={(pageString) => pageString && setPageIndex(Number(pageString.slice(5)) - 1)}
              data={selectValues}
            />
            <ActionIcon icon={"arrow-right"} size={"md"} color={"secondary"} variant={"outline"} onClick={pagination.next} />
            <ActionIcon icon={"arrow-right-to-line"} size={"md"} color={"secondary"} variant={"outline"} onClick={pagination.last} />
          </>
        )}
      </Group>
      <Text>
        Showing{" "}
        <Text span fw={700}>
          {pageSize} of {fullResultCount}{" "}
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
const ColumnVisibility = <T,>({ columns }: ColumnVisibilityProps<T>) => (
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
