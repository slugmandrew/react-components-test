import { Checkbox, MantineProvider } from "@mantine/core"
import { fireEvent, render, screen } from "@testing-library/react"
import { ColumnDef, ColumnPinningState, PaginationState, RowSelectionState, SortingState, VisibilityState } from "@tanstack/react-table"
import { ReactNode, useState } from "react"
import { PaginationTableControls, Table, TableProps } from "components/Table/Table"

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

const StatefulTable = ({
  onSelectionChange,
  onRowDoubleClick,
}: {
  onSelectionChange?: (selection: RowSelectionState) => void
  onRowDoubleClick?: TableProps<Person>["onRowDoubleClick"]
}) => {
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
      onRowDoubleClick={onRowDoubleClick}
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

const rangeData: Person[] = [...data, { id: "katherine", name: "Katherine", age: 31 }, { id: "dorothy", name: "Dorothy", age: 35 }]

const RangeSelectionTable = ({
  people = rangeData,
  enableMultiRowSelection = true,
  pageSize = 5,
  initialSorting = [],
}: {
  people?: Person[]
  enableMultiRowSelection?: boolean
  pageSize?: number
  initialSorting?: SortingState
}) => {
  const [selection, setSelection] = useState<RowSelectionState>({})
  const [sorting, setSorting] = useState<SortingState>(initialSorting)
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize })
  return (
    <Table
      columns={columns}
      data={people}
      selection={{
        state: selection,
        setRowSelectionState: setSelection,
        selectionColumn,
        enableClickToSelect: true,
        enableMultiRowSelection,
        getRowId: (person) => person.id,
      }}
      sorting={{ state: sorting, setSortingState: setSorting, manualSorting: false }}
      pagination={{ state: pagination, setPaginationState: setPagination, manualPagination: false, fullResultCount: people.length }}
    />
  )
}

const expectSelectedPeople = (...names: string[]) => {
  expect(screen.queryAllByRole("checkbox", { checked: true }).map((checkbox) => checkbox.getAttribute("aria-label"))).toEqual(
    names.map((name) => `Select ${name}`),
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
    const nameSort = screen.getByRole("button", { name: "Name" })
    expect(nameHeader).toHaveAttribute("aria-sort", "none")
    fireEvent.click(nameSort)
    expect(nameHeader).toHaveAttribute("aria-sort", "ascending")
    fireEvent.click(nameSort)
    expect(nameHeader).toHaveAttribute("aria-sort", "descending")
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

    expect(nameHeader).toHaveStyle({ position: "sticky", left: "0px" })
    expect(screen.getByRole("columnheader", { name: /Age/ })).toHaveStyle({ position: "sticky", right: "0px" })

    fireEvent.click(screen.getByRole("button", { name: "Go to next page" }))
    expect(screen.getByText("3-3 of 3")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Go to first page" }))
    expect(screen.getByText("Margaret")).toBeInTheDocument()

    const visibilityButton = screen.getByRole("button", { name: "Show / Hide Columns" })
    fireEvent.click(visibilityButton)
    expect(screen.getByRole("menuitem", { name: "Name" })).toHaveAttribute("data-disabled", "true")
    fireEvent.click(screen.getByRole("menuitem", { name: "Age" }))
    expect(screen.queryByRole("columnheader", { name: /Age/ })).not.toBeInTheDocument()
  })

  it("selects rows from clicks, modifiers, and checkbox controls", () => {
    const changed = vi.fn()
    renderWithMantine(<StatefulTable onSelectionChange={changed} />)

    const adaRow = screen.getByText("Ada").closest("tr")

    if (!adaRow) throw new Error("Expected adaRow to exist")
    const graceRow = screen.getByText("Grace").closest("tr")
    if (!graceRow) throw new Error("Expected graceRow to exist")

    fireEvent.mouseDown(adaRow, { clientX: 10, clientY: 10 })
    fireEvent.click(adaRow, { clientX: 10, clientY: 10 })
    expect(adaRow).toHaveAttribute("data-selected", "true")
    expect(adaRow).toHaveAttribute("aria-selected", "true")

    fireEvent.mouseDown(graceRow, { clientX: 10, clientY: 10 })
    fireEvent.click(graceRow, { clientX: 10, clientY: 10, ctrlKey: true })
    expect(graceRow).toHaveAttribute("data-selected", "true")

    fireEvent.click(adaRow, { ctrlKey: true })
    expect(adaRow).toHaveAttribute("data-selected", "false")

    fireEvent.click(screen.getByRole("checkbox", { name: "Select Ada" }))
    expect(adaRow).toHaveAttribute("data-selected", "true")
    expect(changed).toHaveBeenCalled()
  })

  it("selects ranges in both directions and keeps the anchor while shrinking a range", () => {
    renderWithMantine(<RangeSelectionTable />)

    fireEvent.click(screen.getByText("Ada"))
    fireEvent.click(screen.getByText("Margaret"), { shiftKey: true })
    expectSelectedPeople("Ada", "Grace", "Margaret")
    fireEvent.click(screen.getByText("Grace"), { shiftKey: true })
    expectSelectedPeople("Ada", "Grace")

    fireEvent.click(screen.getByText("Dorothy"))
    fireEvent.click(screen.getByText("Grace"), { shiftKey: true })
    expectSelectedPeople("Grace", "Margaret", "Katherine", "Dorothy")
    fireEvent.click(screen.getByText("Katherine"), { shiftKey: true })
    expectSelectedPeople("Katherine", "Dorothy")
  })

  it.each(["ctrlKey", "metaKey"])("adds a range to existing selections with Shift and %s", (modifier) => {
    renderWithMantine(<RangeSelectionTable />)

    fireEvent.click(screen.getByText("Ada"))
    fireEvent.click(screen.getByText("Dorothy"), { [modifier]: true })
    fireEvent.click(screen.getByText("Margaret"), { shiftKey: true, [modifier]: true })
    expectSelectedPeople("Ada", "Margaret", "Katherine", "Dorothy")
  })

  it("starts a range at the clicked row when Shift-click has no anchor", () => {
    renderWithMantine(<RangeSelectionTable />)

    fireEvent.click(screen.getByText("Margaret"), { shiftKey: true })
    expectSelectedPeople("Margaret")
    fireEvent.click(screen.getByText("Dorothy"), { shiftKey: true })
    expectSelectedPeople("Margaret", "Katherine", "Dorothy")
  })

  it("keeps Shift-click as a single selection when multi-row selection is disabled", () => {
    renderWithMantine(<RangeSelectionTable enableMultiRowSelection={false} />)

    fireEvent.click(screen.getByText("Ada"))
    fireEvent.click(screen.getByText("Margaret"), { shiftKey: true })
    expectSelectedPeople("Margaret")
    fireEvent.click(screen.getByText("Dorothy"), { shiftKey: true, ctrlKey: true })
    expectSelectedPeople("Dorothy")
  })

  it("selects the displayed range after sorting, preserving the anchor by row id", () => {
    renderWithMantine(<RangeSelectionTable initialSorting={[{ id: "name", desc: false }]} />)

    fireEvent.click(screen.getByText("Dorothy"))
    fireEvent.click(screen.getByText("Katherine"), { shiftKey: true })
    expectSelectedPeople("Dorothy", "Grace", "Katherine")

    fireEvent.click(screen.getByRole("button", { name: "Name" }))
    fireEvent.click(screen.getByText("Grace"), { shiftKey: true })
    expectSelectedPeople("Grace", "Dorothy")
  })

  it("starts a fresh range after changing page", () => {
    renderWithMantine(<RangeSelectionTable pageSize={2} />)

    fireEvent.click(screen.getByText("Ada"))
    fireEvent.click(screen.getByRole("button", { name: "Go to next page" }))
    fireEvent.click(screen.getByText("Katherine"), { shiftKey: true })
    expectSelectedPeople("Katherine")
    fireEvent.click(screen.getByText("Margaret"), { shiftKey: true })
    expectSelectedPeople("Margaret", "Katherine")
    fireEvent.click(screen.getByRole("button", { name: "Go to first page" }))
    expectSelectedPeople()
  })

  it("resets the range anchor when a new result set replaces the data", () => {
    const { rerender } = renderWithMantine(<RangeSelectionTable />)
    fireEvent.click(screen.getByText("Ada"))

    rerender(
      <MantineProvider env="test">
        <RangeSelectionTable people={rangeData.slice(0, 3)} />
      </MantineProvider>,
    )
    fireEvent.click(screen.getByText("Margaret"), { shiftKey: true })
    expectSelectedPeople("Margaret")
  })

  it("does not turn checkbox Shift-clicks into row ranges or move the row-click anchor", () => {
    renderWithMantine(<RangeSelectionTable />)

    fireEvent.click(screen.getByText("Ada"))
    fireEvent.click(screen.getByRole("checkbox", { name: "Select Dorothy" }), { shiftKey: true })
    expectSelectedPeople("Ada", "Dorothy")
    fireEvent.click(screen.getByText("Margaret"), { shiftKey: true })
    expectSelectedPeople("Ada", "Grace", "Margaret")
  })

  it("does not select after dragging or while text is selected", () => {
    renderWithMantine(<StatefulTable onRowDoubleClick={vi.fn()} />)
    const adaRow = screen.getByText("Ada").closest("tr")
    if (!adaRow) throw new Error("Expected adaRow to exist")

    fireEvent.mouseDown(adaRow, { clientX: 0, clientY: 0 })
    fireEvent.click(adaRow, { clientX: 10, clientY: 0 })
    expect(adaRow).toHaveAttribute("data-selected", "false")

    const selection = window.getSelection()
    if (!selection) throw new Error("Selection API is unavailable")
    selection.selectAllChildren(screen.getByText("Ada"))
    fireEvent.click(adaRow)
    expect(adaRow).toHaveAttribute("data-selected", "false")
    selection.removeAllRanges()
  })

  it.each<{ name: string; props: Partial<TableProps<Person>>; cursor: string }>([
    { name: "single-click action", props: { onRowClick: vi.fn() }, cursor: "pointer" },
    { name: "double-click action", props: { onRowDoubleClick: vi.fn() }, cursor: "pointer" },
    {
      name: "click-to-select",
      props: { selection: { state: {}, setRowSelectionState: vi.fn(), selectionColumn, enableClickToSelect: true } },
      cursor: "pointer",
    },
    {
      name: "checkbox selection only",
      props: { selection: { state: {}, setRowSelectionState: vi.fn(), selectionColumn } },
      cursor: "default",
    },
    { name: "no row actions", props: {}, cursor: "default" },
  ])("uses the appropriate row cursor with $name", ({ props, cursor }) => {
    renderWithMantine(<Table columns={columns} data={data} {...props} />)

    expect(screen.getByRole("cell", { name: "Grace" })).toHaveStyle({ cursor })
    expect(screen.getByRole("columnheader", { name: "Name" })).toHaveStyle({ cursor })
  })

  it("updates the cursor when row actions are enabled or removed", () => {
    const { rerender } = renderWithMantine(<Table columns={columns} data={data} />)
    expect(screen.getByRole("cell", { name: "Grace" })).toHaveStyle({ cursor: "default" })

    rerender(
      <MantineProvider env="test">
        <Table columns={columns} data={data} onRowDoubleClick={vi.fn()} />
      </MantineProvider>,
    )
    expect(screen.getByRole("cell", { name: "Grace" })).toHaveStyle({ cursor: "pointer" })

    rerender(
      <MantineProvider env="test">
        <Table columns={columns} data={data} />
      </MantineProvider>,
    )
    expect(screen.getByRole("cell", { name: "Grace" })).toHaveStyle({ cursor: "default" })
  })

  it("suppresses only repeated primary presses outside controls when double-click is enabled without selection", () => {
    renderWithMantine(
      <Table columns={[...columns, { id: "input", cell: () => <input aria-label="Editable value" /> }]} data={data.slice(0, 1)} onRowDoubleClick={vi.fn()} />,
    )
    const cell = screen.getByText("Ada")

    expect(fireEvent.mouseDown(cell, { detail: 1, button: 0 })).toBe(true)
    expect(fireEvent.mouseDown(cell, { detail: 2, button: 0 })).toBe(false)
    expect(fireEvent.mouseDown(cell, { detail: 2, button: 2 })).toBe(true)
    expect(fireEvent.mouseDown(screen.getByLabelText("Editable value"), { detail: 2, button: 0 })).toBe(true)
  })

  it("passes the complete row and mouse event without requiring a top-level model id", () => {
    const document = { properties: { id: 101 }, name: "Invoice" }
    const onRowDoubleClick = vi.fn()
    renderWithMantine(<Table columns={[{ accessorKey: "name", header: "Name" }]} data={[document]} onRowDoubleClick={onRowDoubleClick} />)

    fireEvent.doubleClick(screen.getByRole("columnheader", { name: "Name" }))
    expect(onRowDoubleClick).not.toHaveBeenCalled()

    const cell = screen.getByText("Invoice")
    fireEvent.doubleClick(cell, { detail: 2, ctrlKey: true })
    expect(onRowDoubleClick).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ id: "0", original: document }),
      expect.objectContaining({ type: "dblclick", target: cell, detail: 2, ctrlKey: true }),
    )
  })

  it("calls double-click independently of the two click-to-select events", () => {
    const onRowDoubleClick = vi.fn()
    renderWithMantine(<StatefulTable onRowDoubleClick={onRowDoubleClick} />)
    const row = screen.getByText("Grace").closest("tr")
    if (!row) throw new Error("Expected row to exist")

    fireEvent.click(row, { detail: 1 })
    expect(row).toHaveAttribute("data-selected", "true")
    expect(onRowDoubleClick).not.toHaveBeenCalled()
    fireEvent.click(row, { detail: 2 })
    // A native double-click can select cell text; that must not suppress activation.
    const textSelection = window.getSelection()
    if (!textSelection) throw new Error("Selection API is unavailable")
    textSelection.selectAllChildren(screen.getByText("Grace"))
    try {
      fireEvent.doubleClick(row, { detail: 2 })
      expect(row).toHaveAttribute("data-selected", "true")
      expect(onRowDoubleClick).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ id: "grace", original: data[1] }), expect.anything())
    } finally {
      textSelection.removeAllRanges()
    }
  })

  it.each([
    ["checkbox", <input type="checkbox" aria-label="Control" readOnly />],
    [
      "button",
      <button>
        <span data-testid="control-child">Control</span>
      </button>,
    ],
    [
      "button SVG",
      <button aria-label="Control">
        <svg>
          <path data-testid="control-child" />
        </svg>
      </button>,
    ],
    [
      "link",
      <a href="#document">
        <span data-testid="control-child">Control</span>
      </a>,
    ],
    [
      "label",
      <label>
        <span data-testid="control-child">Control</span>
        <input type="checkbox" />
      </label>,
    ],
    [
      "custom checkbox",
      <span role="checkbox" aria-checked="false">
        <span data-testid="control-child">Control</span>
      </span>,
    ],
    [
      "select",
      <select aria-label="Control">
        <option>Choice</option>
      </select>,
    ],
    ["textarea", <textarea aria-label="Control" />],
  ])("does not activate a row when double-clicking a %s", (_name, control) => {
    const onRowDoubleClick = vi.fn()
    renderWithMantine(<Table columns={[{ id: "control", cell: () => control }]} data={[data[0]]} onRowDoubleClick={onRowDoubleClick} />)

    fireEvent.doubleClick(screen.queryByTestId("control-child") ?? screen.getByLabelText("Control"))
    expect(onRowDoubleClick).not.toHaveBeenCalled()
  })

  it("runs separate click and double-click actions in browser event order", () => {
    const actions: string[] = []
    const onRowClick = vi.fn((id: string) => actions.push(`click:${id}`))
    const onRowDoubleClick = vi.fn<NonNullable<TableProps<Person>["onRowDoubleClick"]>>((row) => {
      actions.push(`double-click:${row.original.id}`)
    })
    renderWithMantine(<Table columns={columns} data={data} onRowClick={onRowClick} onRowDoubleClick={onRowDoubleClick} />)
    const row = screen.getByText("Grace").closest("tr")
    if (!row) throw new Error("Expected row to exist")

    fireEvent.click(row, { detail: 1 })
    fireEvent.click(row, { detail: 2 })
    fireEvent.doubleClick(row, { detail: 2 })

    expect(actions).toEqual(["click:grace", "click:grace", "double-click:grace"])
    expect(onRowClick).toHaveBeenCalledTimes(2)
    expect(onRowDoubleClick).toHaveBeenCalledTimes(1)
  })

  it("does not invoke the row click action after dragging", () => {
    const onRowClick = vi.fn()
    renderWithMantine(<Table columns={columns} data={data} onRowClick={onRowClick} />)
    const cell = screen.getByText("Ada")

    fireEvent.mouseDown(cell, { clientX: 10, clientY: 10 })
    fireEvent.click(cell, { clientX: 40, clientY: 10 })
    expect(onRowClick).not.toHaveBeenCalled()

    fireEvent.mouseDown(cell, { clientX: 10, clientY: 10 })
    fireEvent.click(cell, { clientX: 10, clientY: 10 })
    expect(onRowClick).toHaveBeenCalledExactlyOnceWith("ada")
  })

  it("does not invoke the row click action while text is selected", () => {
    const onRowClick = vi.fn()
    renderWithMantine(<Table columns={columns} data={data} onRowClick={onRowClick} />)
    const cell = screen.getByText("Ada")
    const range = document.createRange()
    range.selectNodeContents(cell)
    const selection = window.getSelection()
    if (!selection) throw new Error("Expected browser text selection")
    selection.addRange(range)
    try {
      fireEvent.click(cell)
      expect(onRowClick).not.toHaveBeenCalled()
    } finally {
      selection.removeAllRanges()
    }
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
