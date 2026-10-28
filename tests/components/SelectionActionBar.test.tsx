import { MantineProvider } from "@mantine/core"
import { fireEvent, screen } from "@testing-library/react"
import { SelectionActionBar } from "components/SelectionActionBar/SelectionActionBar"
import { renderWithMantine } from "./renderWithMantine"

describe("SelectionActionBar", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        disconnect() {}
      },
    )
  })
  afterEach(() => vi.unstubAllGlobals())

  it("appears only while the controlled selection is non-empty", () => {
    const onClear = vi.fn()
    const { rerender } = renderWithMantine(<SelectionActionBar selectedCount={0} onClear={onClear} actions={[]} />)
    expect(screen.queryByRole("group", { name: "Selection actions" })).not.toBeInTheDocument()
    rerender(
      <MantineProvider env="test">
        <SelectionActionBar selectedCount={2} onClear={onClear} actions={[]} />
      </MantineProvider>,
    )
    expect(screen.getByRole("status")).toHaveTextContent("2 selected")
    fireEvent.click(screen.getByRole("button", { name: "Clear selection" }))
    expect(onClear).toHaveBeenCalledOnce()
    // Clearing is owned by the consuming app; the bar does not mutate selection itself.
    expect(screen.getByRole("status")).toHaveTextContent("2 selected")
    rerender(
      <MantineProvider env="test">
        <SelectionActionBar selectedCount={0} onClear={onClear} actions={[]} />
      </MantineProvider>,
    )
    expect(screen.queryByRole("group", { name: "Selection actions" })).not.toBeInTheDocument()
    rerender(
      <MantineProvider env="test">
        <SelectionActionBar selectedCount={1} onClear={onClear} actions={[]} />
      </MantineProvider>,
    )
    expect(screen.getByRole("status")).toHaveTextContent("1 selected")
  })

  it("uses consumer-provided selection and control labels", () => {
    renderWithMantine(
      <SelectionActionBar
        selectedCount={1}
        selectionLabel="One invoice selected"
        ariaLabel="Invoice actions"
        clearLabel="Clear invoices"
        onClear={vi.fn()}
        actions={[]}
      />,
    )
    expect(screen.getByRole("group", { name: "Invoice actions" })).toBeInTheDocument()
    expect(screen.getByRole("status")).toHaveTextContent("One invoice selected")
    expect(screen.getByRole("button", { name: "Clear invoices" })).toBeInTheDocument()
  })
})
