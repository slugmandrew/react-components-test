import { FC, ReactNode, useState } from "react"
import { Checkbox, Stack, Title } from "@mantine/core"
import { ColumnDef, createColumnHelper, PaginationState, RowSelectionState, SortingState, Updater } from "@tanstack/react-table"
import { Page } from "components/Page/Page"
import { Table, TableProps } from "components/Table/Table"

type ShowcasePerson = {
  id: string
  name: string
  role: string
  score: number
}

const people: ShowcasePerson[] = [
  { id: "1", name: "Charlie", role: "Designer", score: 31 },
  { id: "2", name: "Alice", role: "Engineer", score: 42 },
  { id: "3", name: "Bob", role: "Analyst", score: 27 },
  { id: "4", name: "Dana", role: "Manager", score: 35 },
  { id: "5", name: "Evan", role: "Engineer", score: 29 },
]

const showcasePeople = people.slice(0, 3)

const columnHelper = createColumnHelper<ShowcasePerson>()

const columns = [
  columnHelper.accessor("id", { header: "ID", size: 40 }),
  columnHelper.accessor("name", { header: "Name", size: 120 }),
  columnHelper.accessor("role", { header: "Role", size: 120 }),
  columnHelper.accessor("score", { header: "Score", size: 80 }),
] as ColumnDef<ShowcasePerson>[]

const resolveUpdater = <T,>(updater: Updater<T>, current: T): T => {
  return typeof updater === "function" ? (updater as (current: T) => T)(current) : updater
}

const SortableTable: FC = () => {
  const [sortingState, setSortingState] = useState<SortingState>([])

  const sorting: TableProps<ShowcasePerson>["sorting"] = {
    state: sortingState,
    setSortingState: (updater) => setSortingState((current) => resolveUpdater(updater, current)),
    manualSorting: false,
  }

  return <Table columns={columns} data={showcasePeople} caption="Sortable people" sorting={sorting} />
}

const selectionColumn: ColumnDef<ShowcasePerson> = {
  id: "select",
  header: ({ table }) => (
    <Checkbox checked={table.getIsAllRowsSelected()} indeterminate={table.getIsSomeRowsSelected()} onChange={table.getToggleAllRowsSelectedHandler()} />
  ),
  cell: ({ row }) => <Checkbox checked={row.getIsSelected()} onChange={row.getToggleSelectedHandler()} />,
}

type SelectableTableProps = {
  caption: string
  enableDoubleClick?: boolean
}

const SelectableTable: FC<SelectableTableProps> = ({ caption, enableDoubleClick = false }) => {
  const [openedPerson, setOpenedPerson] = useState<string>()
  const [rowSelectionState, setRowSelectionState] = useState<RowSelectionState>({})

  const selection: TableProps<ShowcasePerson>["selection"] = {
    state: rowSelectionState,
    setRowSelectionState: (updater) => setRowSelectionState((current) => resolveUpdater(updater, current)),
    selectionColumn,
    enableMultiRowSelection: true,
    enableClickToSelect: true,
    getRowId: (row) => row.id,
  }

  return (
    <>
      {enableDoubleClick ? (
        <Table columns={columns} data={showcasePeople} caption={caption} selection={selection} onRowDoubleClick={(row) => setOpenedPerson(row.original.name)} />
      ) : (
        <Table columns={columns} data={showcasePeople} caption={caption} selection={selection} />
      )}
      {enableDoubleClick && <output aria-label="Opened row">{openedPerson ?? "No row opened"}</output>}
    </>
  )
}

const ClickableTable: FC = () => {
  const [openedPerson, setOpenedPerson] = useState<string>()

  return (
    <>
      <Table columns={columns} data={showcasePeople} caption="Clickable people" onRowClick={setOpenedPerson} />
      <output aria-label="Clicked row">{openedPerson ?? "No row clicked"}</output>
    </>
  )
}

const PaginatedTable: FC = () => {
  const [paginationState, setPaginationState] = useState<PaginationState>({ pageIndex: 0, pageSize: 2 })

  const pagination: TableProps<ShowcasePerson>["pagination"] = {
    state: paginationState,
    setPaginationState: (updater) => setPaginationState((current) => resolveUpdater(updater, current)),
    fullResultCount: people.length,
    manualPagination: false,
    pageSizes: ["2", "5"],
  }

  return <Table columns={columns} data={people} caption="Paginated people" pagination={pagination} />
}

type TableShowcaseSectionProps = {
  label: string
  children: ReactNode
}

const TableShowcaseSection: FC<TableShowcaseSectionProps> = ({ label, children }) => (
  <section aria-label={label}>
    <Stack gap="sm">
      <Title order={2}>{label}</Title>
      {children}
    </Stack>
  </section>
)

export const TablePage: FC = () => {
  return (
    <Page
      header={{
        title: "Table Showcase",
        description: "This page showcases the table component.",
        highlight: "Table",
      }}>
      <Stack gap="xl">
        <TableShowcaseSection label="Basic table">
          <Table columns={columns} data={showcasePeople} caption="Basic people" />
        </TableShowcaseSection>
        <TableShowcaseSection label="Empty table">
          <Table columns={columns} data={[]} caption="Empty people" />
        </TableShowcaseSection>
        <TableShowcaseSection label="Sortable table">
          <SortableTable />
        </TableShowcaseSection>
        <TableShowcaseSection label="Selectable table">
          <SelectableTable caption="Selectable people" enableDoubleClick />
          <SelectableTable caption="Other selectable people" />
        </TableShowcaseSection>
        <TableShowcaseSection label="Clickable table">
          <ClickableTable />
        </TableShowcaseSection>
        <TableShowcaseSection label="Paginated table">
          <PaginatedTable />
        </TableShowcaseSection>
      </Stack>
    </Page>
  )
}
