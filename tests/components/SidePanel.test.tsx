import { fireEvent, screen, within } from "@testing-library/react"
import { SidePanel } from "components/SidePanel/SidePanel"
import { renderWithMantine } from "./renderWithMantine"

describe("SidePanel", () => {
  it("collapses and expands in uncontrolled mode", () => {
    const onCollapsedChange = vi.fn()
    renderWithMantine(
      <SidePanel title="Filters" footer={{ content: "Footer", subtle: true }} onCollapsedChange={onCollapsedChange}>
        Filter content
      </SidePanel>,
    )
    const collapse = screen.getByRole("button", { name: "Collapse Filters" })
    expect(collapse).toHaveAttribute("aria-expanded", "true")
    fireEvent.click(collapse)
    expect(screen.getByTestId("side-panel-left")).toHaveAttribute("data-collapsed")
    expect(onCollapsedChange).toHaveBeenCalledWith(true)
    const expand = screen.getByRole("button", { name: "Expand Filters" })
    expect(expand).toHaveAttribute("aria-expanded", "false")
    fireEvent.click(expand)
    expect(screen.getByTestId("side-panel-left")).not.toHaveAttribute("data-collapsed")
    expect(onCollapsedChange).toHaveBeenCalledWith(false)
  })

  it("respects controlled state and non-string titles", () => {
    const onCollapsedChange = vi.fn()
    renderWithMantine(
      <SidePanel
        title={<strong>Inspector</strong>}
        collapsedTitle="Inspect"
        side="right"
        width="30rem"
        collapsedWidth="4rem"
        collapsed
        onCollapsedChange={onCollapsedChange}>
        Details
      </SidePanel>,
    )
    const panel = screen.getByTestId("side-panel-right")
    fireEvent.click(screen.getByRole("button", { name: "Expand Inspect" }))
    expect(panel).toHaveAttribute("data-collapsed")
    expect(onCollapsedChange).toHaveBeenCalledWith(false)
    expect(within(panel).getByText("Inspect")).toBeInTheDocument()
  })
})
