import React, { FC, useState } from "react"
import { Meta, StoryFn, StoryObj } from "@storybook/react"
import { ColumnDef, createColumnHelper, PaginationState, RowSelectionState, SortingState, Updater } from "@tanstack/react-table"
import { Checkbox, Flex } from "@mantine/core"
import { faker } from "@faker-js/faker"
import { Table, TableProps } from "lib/components/Table/Table"
import { spacingControl } from "storybook/mixins"

// region Columns and data

/* Column Setup Section */

// Why is this the helper if it creates types that literally break the type system? grr.
const columnHelper = createColumnHelper<Person>()

const allColumns: ColumnDef<Person>[] = [
  columnHelper.accessor("id", { header: "ID" }),
  columnHelper.accessor("name", { header: "Name" }),
  columnHelper.accessor("dob", { header: "Date of Birth", cell: (ctx) => ctx.getValue().toUTCString() }),
  columnHelper.accessor("favouriteNumber", { header: "Favourite Number" }),
  columnHelper.accessor("email", { header: "Email" }),
  columnHelper.accessor("bio", { header: "Bio" }),
] as ColumnDef<Person>[] // bit of a hack to make TypeScript Happy: https://github.com/TanStack/table/issues/4302

const someColumns = allColumns.slice(0, 3)

/* Test Data Section */

// set Faker to always return the same data
faker.seed(123)

// A simple type to represent the data in the table
type Person = {
  id: number
  name: string
  dob: Date
  favouriteNumber: number
  email: string
  bio: string
}

// Generate some fake data
const allData: Person[] = Array.from({ length: 100 }, (_, i) => ({
  id: i + 1,
  name: faker.person.fullName(),
  dob: faker.date.birthdate({ mode: "age", refDate: "2023-01-01T00:00:00.000Z" }), // sets a ref date to ensure consistency
  favouriteNumber: faker.number.int({ min: 1, max: 100 }),
  email: faker.internet.email(),
  bio: faker.person.bio(),
}))

const someData = allData.slice(0, 10)

// endregion

const meta = {
  title: "Components/Table",
  component: Table,
  argTypes: {
    columns: {
      control: "select",
      description: "The columns to display in the table",
      options: ["All Columns", "Some Columns", "No Columns"],
      mapping: {
        "All Columns": allColumns,
        "Some Columns": someColumns,
        "No Columns": [],
      },
      table: {
        type: { summary: "ColumnDef<T>[]", detail: "An array of Tanstack Table ColumnDef<T> objects" },
      },
    },
    data: {
      control: "select",
      description: "The data to display in the table",
      options: ["All Data", "Some Data", "No Data"],
      mapping: {
        "All Data": allData,
        "Some Data": someData,
        "No Data": [],
      },
      table: {
        type: { summary: "T[]", detail: "An array of type T, which must match T in columns" },
      },
    },
    pagination: {
      control: false,
      description: "The pagination configuration for the table. See the sub-items below for detail about each element.",
      table: {
        type: {
          summary: "TablePaginationProps",
          detail:
            "state: PaginationState\n" +
            "setPaginationState: (updater: Updater<PaginationState>) => void\n" +
            "fullResultCount?: number\n" +
            "manualPagination: boolean",
        },
        category: "State",
      },
    },
    sorting: {
      control: false,
      description: "The sorting configuration for the table. See the sub-items below for detail about each element.",
      table: {
        type: {
          summary: "TableSortingProps",
          detail:
            "state: SortingState\n" + "setSortingState: (updater: Updater<SortingState>) => void\n" + "manualSorting: boolean\n" + "enableMultiSort?: boolean",
        },
        category: "State",
      },
    },
    selection: {
      control: false,
      description: "The pagination configuration for the table. See the sub-items below for detail about each element.",
      table: {
        type: {
          summary: "TableSelectionProps<T>",
          detail:
            "state: RowSelectionState\n" +
            "setRowSelectionState: (updater: Updater<RowSelectionState>) => void\n" +
            "selectionColumn: ColumnDef<T>\n" +
            "enableRowSelection: true\n" +
            "enableMultiRowSelection?: boolean",
        },
        category: "State",
      },
    },
    visibility: {
      control: false,
      description: "The pagination configuration for the table. See the sub-items below for detail about each element.",
      table: {
        type: {
          summary: "TableVisibilityProps",
          detail: "state: VisibilityState\n" + "setVisibilityState: (updater: Updater<VisibilityState>) => void",
        },
        category: "State",
      },
    },
    caption: {
      control: "text",
      description: "The caption to display at the bottom of the table",
      table: { category: "Layout" },
    },
    stickyHeader: {
      control: "boolean",
      description: "Whether to make the header sticky",
      table: { category: "Layout" },
    },
    fullWidth: {
      control: "boolean",
      description: "Whether the table should be full width. In this mode the table will take up the full width of its container, and scroll horizontally.",
      table: { category: "Layout" },
    },
    verticalSpacing: {
      description: "The vertical spacing between elements in the table",
      table: spacingControl.table,
    },
    horizontalSpacing: {
      description: "The horizontal spacing between elements in the table",
      table: spacingControl.table,
    },
  },
  decorators: [
    (Story: StoryFn) => (
      <Flex h={600}>
        <Story />
      </Flex>
    ),
  ],
} satisfies Meta<typeof Table<Person>>

export default meta

type Story = StoryObj<typeof Table<Person>>

export const Basic: Story = {
  args: {
    columns: allColumns,
    data: allData,
  },
}

export const NoColumnsOrData: Story = {
  args: {
    columns: [],
    data: [],
  },
}

export const ColumnsWithNoData: Story = {
  args: {
    columns: allColumns,
    data: [],
  },
}

// local state management, that we pass into the table to use
type SortingProps = Pick<TableProps<Person>, "sorting">

const useSortingState: (initialState: SortingState) => SortingProps = (initialState: SortingState) => {
  const [state, setState] = useState(initialState)
  const setSortingState = (updater: Updater<SortingState>) => {
    const newSorting = typeof updater === "function" ? updater(state ?? []) : updater
    console.debug("Setting table sorting from", state, "to", newSorting)
    setState(newSorting)
  }
  return { sorting: { state, setSortingState, enableMultiSort: true, manualSorting: false } }
}

// Helper component to wrap the GenericTableMantine component with sorting state
const TableWithSorting: FC<TableProps<Person>> = (args) => {
  const { sorting } = useSortingState([{ id: "dob", desc: true }])
  return <Table<Person> {...args} sorting={sorting} />
}

export const Sorting: Story = {
  render: (args) => <TableWithSorting {...args} />,
  args: {
    columns: allColumns,
    data: allData,
  },
}

type PaginationProps = Pick<TableProps<Person>, "pagination">

const usePaginationState: (initialState: PaginationState) => PaginationProps = (initialState: PaginationState) => {
  const [state, setState] = useState(initialState)
  const setPaginationState = (updater: Updater<PaginationState>) => {
    const newPagination = typeof updater === "function" ? updater(state) : updater
    console.debug("Setting table pagination from", state, "to", newPagination)
    setState(newPagination)
  }
  return { pagination: { state, setPaginationState, fullResultCount: allData.length, manualPagination: false } }
}

const TableWithPagination: FC<TableProps<Person>> = (args) => {
  const { pagination } = usePaginationState({ pageIndex: 0, pageSize: 5 })
  return <Table<Person> {...args} pagination={pagination} />
}

export const Pagination: Story = {
  render: (args) => <TableWithPagination {...args} />,
  args: {
    columns: allColumns,
    data: allData,
  },
}

type SelectionProps = Pick<TableProps<Person>, "selection">

const selectionColumn: ColumnDef<Person> = {
  id: "select",
  header: ({ table }) => (
    <div style={{ textAlign: "center" }}>
      <Checkbox checked={table.getIsAllRowsSelected()} indeterminate={table.getIsSomeRowsSelected()} onChange={table.getToggleAllRowsSelectedHandler()} />
    </div>
  ),
  cell: ({ row }) => <Checkbox color={"grape.6"} checked={row.getIsSelected()} onChange={row.getToggleSelectedHandler()} />,
}

const useSelectionState: () => SelectionProps = () => {
  const [state, setState] = useState({})
  const setRowSelectionState = (updater: Updater<RowSelectionState>) => {
    const newRowSelection = typeof updater === "function" ? updater(state) : updater
    console.debug("Setting row selection from", state, "to", newRowSelection)
    setState(newRowSelection)
  }
  return { selection: { state, setRowSelectionState, selectionColumn, enableRowSelection: true, enableMultiRowSelection: true } }
}

const TableWithSelection: FC<TableProps<Person>> = (args) => {
  const { selection } = useSelectionState()
  return <Table<Person> {...args} selection={selection} />
}

export const Selection: Story = {
  render: (args) => <TableWithSelection {...args} />,
  args: {
    columns: allColumns,
    data: allData,
  },
}

type VisibilityProps = Pick<TableProps<Person>, "visibility">

function useVisibilityState(): VisibilityProps {
  const [state, setState] = useState({})
  const setVisibilityState = (updater: Updater<RowSelectionState>) => {
    const newVisibility = typeof updater === "function" ? updater(state) : updater
    console.debug("Setting row visibility from", state, "to", newVisibility)
    setState(newVisibility)
  }
  return { visibility: { state, setVisibilityState } }
}

const TableWithVisibility: FC<TableProps<Person>> = (args) => {
  const { visibility } = useVisibilityState()

  return <Table<Person> {...args} visibility={visibility} />
}

export const Visibility: Story = {
  render: (args) => <TableWithVisibility {...args} />,
  args: {
    columns: allColumns,
    data: allData,
  },
}

export const StickyHeader: Story = {
  args: {
    columns: allColumns,
    data: allData,
    stickyHeader: true,
  },
}

export const NotFullWidth: Story = {
  args: {
    columns: allColumns,
    data: allData,
    fullWidth: false,
  },
}

export const CustomSpacing: Story = {
  args: {
    columns: allColumns,
    data: allData,
    verticalSpacing: "xs",
    horizontalSpacing: "xl",
    caption: "This is a custom caption",
  },
}

const TableWithEverything: FC<TableProps<Person>> = (args) => {
  const { sorting } = useSortingState([{ id: "age", desc: true }])
  const { pagination } = usePaginationState({ pageIndex: 0, pageSize: 5 })
  const { selection } = useSelectionState()
  const { visibility } = useVisibilityState()
  const caption = selection?.state ? `${Object.keys(selection.state).length} rows selected` : "No rows selected"
  return <Table<Person> {...args} sorting={sorting} pagination={pagination} selection={selection} visibility={visibility} caption={caption} />
}

export const KitchenSink: Story = {
  render: (args) => <TableWithEverything {...args} />,
  args: {
    columns: allColumns,
    data: allData,
  },
}
