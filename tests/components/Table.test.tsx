import { Checkbox, MantineProvider } from "@mantine/core"
import { fireEvent, render, screen } from "@testing-library/react"
import { ColumnDef, ColumnPinningState, PaginationState, RowSelectionState, SortingState, VisibilityState } from "@tanstack/react-table"
import { ReactNode, useState } from "react"
import { PaginationTableControls, Table } from "components/Table/Table"

type Person = { id: string; name: string; age: number }

const data: Person[] = [
  { id: "ada", name: "Ada", age: 36 },
  { id: "grace", name: "Grace", age: 40 },
  { id: "margaret", name: "Margaret", age: 33 },
]

const columns: ColumnDef<Person>[] = [
  { accessorKey: "name", header: "Name", size: 70, minSize: 80, maxSize: 120, enableHiding: false },
  { accessorKey: "age", header: "Age", size: 60, cell: ({ getValue }) => <span>{getValue<number>()} years</span> },
]

const selectionColumn: ColumnDef<Person> = {
  id: "selection",
  header: "Select",
  size: 40,
  cell: ({ row }) => <Checkbox aria-label={`Select ${row.original.name}`} checked={row.getIsSelected()} onChange={row.getToggleSelectedHandler()} />,
}

const renderWithMantine = (ui: ReactNode) => render(<MantineProvider env="test">{ui}</MantineProvider>)

const StatefulTable = ({ onSelectionChange }: { onSelectionChange?: (selection: RowSelectionState) => void }) => {
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 2 })
  const [sorting, setSorting] = useState<SortingState>([])
  const [selection, setSelection] = useState<RowSelectionState>({})
  const [visibility, setVisibility] = useState<VisibilityState>({})
  const [pinning, setPinning] = useState<ColumnPinningState>({ left: ["name"], right: ["age"] })

  return (
    <Table
      columns={columns}
      data={data}
      caption="People directory"
      pagination={{ state: pagination, setPaginationState: setPagination, manualPagination: false, fullResultCount: data.length, pageSizes: ["1", "2"] }}
      sorting={{ state: sorting, setSortingState: setSorting, manualSorting: false, enableMultiSort: true }}
      selection={{
        state: selection,
        setRowSelectionState: (updater) =>
          setSelection((current) => {
            const next = typeof updater === "function" ? updater(current) : updater
            onSelectionChange?.(next)
            return next
          }),
        selectionColumn,
        enableMultiRowSelection: true,
        enableClickToSelect: true,
        getRowId: (person) => person.id,
      }}
      visibility={{
        state: visibility,
        setVisibilityState: (updater) => {
          setVisibility(updater)
          setPinning({ left: [], right: [] })
        },
      }}
      pinning={{ state: pinning, setPinningState: setPinning }}
      enableColumnResizing
      autoColumnWidth
      stickyHeader
      verticalSpacing="xs"
      horizontalSpacing="md"
    />
  )
}

describe("Table", () => {
  beforeAll(() => {
    Object.defineProperty(HTMLElement.prototype, "offsetWidth", { configurable: true, value: 100 })
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  })

  it("renders empty data and optional presentation", () => {
    const { rerender } = renderWithMantine(<Table columns={columns} data={[]} caption="Empty directory" fullWidth={false} />)

    expect(screen.getByText("No data available")).toBeInTheDocument()
    expect(screen.getByText("Empty directory")).toBeInTheDocument()

    rerender(
      <MantineProvider env="test">
        <Table columns={columns} data={data.slice(0, 1)} />
      </MantineProvider>,
    )
    expect(screen.getByText("Ada")).toBeInTheDocument()
  })

  it.each(["xs", "sm", "md", "lg", "xl", "xxl"] as const)("supports %s cell spacing", (spacing) => {
    renderWithMantine(<Table columns={columns} data={data.slice(0, 1)} verticalSpacing={spacing} horizontalSpacing={spacing} />)
    const expectedPadding = { xs: 8, sm: 16, md: 32, lg: 64, xl: 128, xxl: 256 }[spacing]

    expect(screen.getByText("Ada")).toBeInTheDocument()
    expect(screen.getByRole("columnheader", { name: "Name" })).toHaveStyle({ padding: `${expectedPadding}px ${expectedPadding}px` })
  })

  it("sorts, resizes, pins, paginates, and changes visible columns", () => {
    renderWithMantine(<StatefulTable />)

    expect(screen.getByText("People directory")).toBeInTheDocument()
    expect(screen.getByText("1-2 of 3").parentElement).toHaveTextContent("Showing 1-2 of 3 results")

    const nameHeader = screen.getByRole("columnheader", { name: /Name/ })
    fireEvent.click(nameHeader)
    fireEvent.click(nameHeader)
    expect(screen.getAllByRole("row")[1]).toHaveTextContent("Margaret")

    const resizer = nameHeader.querySelector("div[class*='resizer']") as HTMLElement
    expect(resizer).toHaveAttribute("data-resizing", "false")
    fireEvent.mouseDown(resizer, { clientX: 10 })
    expect(resizer).toHaveAttribute("data-resizing", "true")
    fireEvent.mouseMove(document, { clientX: 30 })
    fireEvent.mouseUp(document, { clientX: 30 })
    expect(resizer).toHaveAttribute("data-resizing", "false")
    fireEvent.touchStart(resizer, { touches: [{ clientX: 10 }] })
    fireEvent.touchMove(document, { touches: [{ clientX: 20 }] })
    fireEvent.touchEnd(document, { touches: [] })
    fireEvent.doubleClick(resizer)

    expect(nameHeader).toHaveStyle({ position: "sticky", left: "-1px" })
    expect(screen.getByRole("columnheader", { name: /Age/ })).toHaveStyle({ position: "sticky" })

    fireEvent.click(screen.getByRole("button", { name: "Go to next page" }))
    expect(screen.getByText("3-3 of 3")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Go to first page" }))
    expect(screen.getByText("Margaret")).toBeInTheDocument()

    const visibilityButton = screen.getAllByRole("button").find((button) => !button.getAttribute("aria-label"))!
    fireEvent.click(visibilityButton)
    expect(screen.getByRole("menuitem", { name: "Name" })).toHaveAttribute("data-disabled", "true")
    fireEvent.click(screen.getByRole("menuitem", { name: "Age" }))
    expect(screen.queryByRole("columnheader", { name: /Age/ })).not.toBeInTheDocument()
  })

  it("selects rows from clicks, modifiers, and checkbox controls", () => {
    const changed = vi.fn()
    renderWithMantine(<StatefulTable onSelectionChange={changed} />)

    const adaRow = screen.getByText("Ada").closest("tr")!
    const graceRow = screen.getByText("Grace").closest("tr")!

    fireEvent.mouseDown(adaRow, { clientX: 10, clientY: 10 })
    fireEvent.click(adaRow, { clientX: 10, clientY: 10 })
    expect(adaRow).toHaveAttribute("data-selected", "true")

    fireEvent.mouseDown(graceRow, { clientX: 10, clientY: 10 })
    fireEvent.click(graceRow, { clientX: 10, clientY: 10, ctrlKey: true })
    expect(graceRow).toHaveAttribute("data-selected", "true")

    fireEvent.click(adaRow, { ctrlKey: true })
    expect(adaRow).toHaveAttribute("data-selected", "false")

    fireEvent.click(screen.getByRole("checkbox", { name: "Select Ada" }))
    expect(adaRow).toHaveAttribute("data-selected", "true")
    expect(changed).toHaveBeenCalled()
  })

  it("does not select after dragging or while text is selected", () => {
    renderWithMantine(<StatefulTable />)
    const adaRow = screen.getByText("Ada").closest("tr")!

    fireEvent.mouseDown(adaRow, { clientX: 0, clientY: 0 })
    fireEvent.click(adaRow, { clientX: 10, clientY: 0 })
    expect(adaRow).toHaveAttribute("data-selected", "false")

    const selectionSpy = vi.spyOn(window, "getSelection").mockReturnValue({ isCollapsed: false, toString: () => "Ada" } as Selection)
    fireEvent.click(adaRow)
    expect(adaRow).toHaveAttribute("data-selected", "false")
    selectionSpy.mockRestore()
  })

  it("opens rows by their model id when selection is disabled", () => {
    const onRowClick = vi.fn()
    renderWithMantine(<Table columns={columns} data={data.slice(0, 1)} onRowClick={onRowClick} />)

    fireEvent.click(screen.getByText("Ada").closest("tr")!)
    expect(onRowClick).toHaveBeenCalledWith("ada")
  })
})

describe("PaginationTableControls", () => {
  it("navigates known pages and changes page size", () => {
    const setPageIndex = vi.fn()
    const setPageSize = vi.fn()
    renderWithMantine(
      <PaginationTableControls
        pageSize={10}
        setPageSize={setPageSize}
        pageIndex={1}
        setPageIndex={setPageIndex}
        fullResultCount={25}
        showPageSizeControls
        pageSizes={["5", "25"]}
      />,
    )

    expect(screen.getByText("11-20 of 25").parentElement).toHaveTextContent("Showing 11-20 of 25 results")
    fireEvent.click(screen.getByRole("button", { name: "Go to first page" }))
    fireEvent.click(screen.getByRole("button", { name: "Go to previous page" }))
    fireEvent.click(screen.getByRole("button", { name: "Go to next page" }))
    fireEvent.click(screen.getByRole("button", { name: "Go to last page" }))
    expect(setPageIndex).toHaveBeenCalledWith(0)
    expect(setPageIndex).toHaveBeenCalledWith(2)

    const pageSelect = screen.getByRole("combobox", { name: "Select page" })
    fireEvent.click(pageSelect)
    fireEvent.click(screen.getByRole("option", { name: "Page 3" }))
    expect(setPageIndex).toHaveBeenCalledWith(2)

    const sizeSelect = screen.getByRole("combobox", { name: "Select page size" })
    fireEvent.click(sizeSelect)
    fireEvent.click(screen.getByRole("option", { name: "25" }))
    expect(setPageSize).toHaveBeenCalledWith(25)
  })

  it("supports unknown totals, loading, and hidden page-size controls", () => {
    const { rerender } = renderWithMantine(
      <PaginationTableControls pageSize={10} setPageSize={vi.fn()} pageIndex={0} setPageIndex={vi.fn()} nextPage={2} pageSizes={["10"]} />,
    )

    expect(screen.getByText("Page 1")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Go to last page" })).not.toBeInTheDocument()

    rerender(
      <MantineProvider env="test">
        <PaginationTableControls
          pageSize={10}
          setPageSize={vi.fn()}
          pageIndex={0}
          setPageIndex={vi.fn()}
          isFetching
          showPageSizeControls={false}
          pageSizes={["10"]}
        />
      </MantineProvider>,
    )
    expect(screen.queryByText("Page 1")).not.toBeInTheDocument()
    expect(screen.queryByRole("combobox", { name: "Select page size" })).not.toBeInTheDocument()
  })
})
