import { fireEvent, screen } from "@testing-library/react"
import { ListItem } from "components/ListItem/ListItem"
import { renderWithMantine } from "./renderWithMantine"

describe("ListItem", () => {
  it("renders its content in item mode and invokes the primary action", () => {
    const onClick = vi.fn()
    renderWithMantine(<ListItem itemText={"Invoice"} icon={"file"} summary={"Ready to review"} onClick={onClick} active modified />)
    const item = screen.getByRole("button", { name: "Invoice Ready to review" })
    expect(item).toHaveAttribute("data-type", "item")
    expect(item).toHaveAttribute("data-active")
    // This implementation renders an Indicator; forwarding modified state is tracked separately.
    expect(item.querySelector(".mantine-Indicator-root")).toBeInTheDocument()
    expect(screen.getByText("Invoice")).toBeInTheDocument()
    fireEvent.click(item)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it("renders minimal display-only content without actions", () => {
    renderWithMantine(<ListItem itemText={"Invoice"} icon={"file"} />)
    expect(screen.getByText("Invoice")).toBeInTheDocument()
    expect(screen.queryByRole("heading")).not.toBeInTheDocument()
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })

  it("does not invoke a disabled primary action", () => {
    const onClick = vi.fn()
    renderWithMantine(<ListItem itemText={"Invoice"} icon={"file"} disabled onClick={onClick} />)
    fireEvent.click(screen.getByRole("button", { name: "Invoice" }))
    expect(screen.getByRole("button", { name: "Invoice" })).toBeDisabled()
    expect(onClick).not.toHaveBeenCalled()
  })

  it.each(["regular", "compact"] as const)("keeps the title, simple details and action (density: %s)", (density) => {
    const onClick = vi.fn()
    renderWithMantine(<ListItem itemText={"Invoice"} icon={"file"} summary={"Ready to review"} density={density} onClick={onClick} />)
    const item = screen.getByRole("button", { name: "Invoice Ready to review" })
    expect(item).toHaveAttribute("data-density", density)
    expect(screen.getByText("Ready to review")).toBeVisible()
    expect(screen.getByText("Invoice")).toBeVisible()
    fireEvent.click(item)
    expect(onClick).toHaveBeenCalledOnce()
  })
})
