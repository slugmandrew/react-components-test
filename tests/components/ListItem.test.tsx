import { fireEvent, screen } from "@testing-library/react"
import { ListItem } from "components/ListItem/ListItem"
import { renderWithMantine } from "./renderWithMantine"

describe("ListItem", () => {
  it("renders its content in item mode and invokes the primary action", () => {
    const onClick = vi.fn()
    renderWithMantine(<ListItem itemText={"Invoice"} icon={"file"} simpleDetails={"Ready to review"} onClick={onClick} active modified />)
    const item = screen.getByRole("button", { name: "Invoice Ready to review" })
    expect(item).toHaveAttribute("data-type", "item")
    expect(item).toHaveAttribute("data-active")
    expect(item).toHaveAttribute("data-modified")
    expect(screen.getByRole("heading", { name: "Invoice" })).toBeInTheDocument()
    fireEvent.click(item)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it("renders minimal display-only content without actions", () => {
    renderWithMantine(<ListItem itemText={"Invoice"} icon={"file"} />)
    expect(screen.getByRole("heading", { name: "Invoice" })).toBeInTheDocument()
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })

  it("does not invoke a disabled primary action", () => {
    const onClick = vi.fn()
    renderWithMantine(<ListItem itemText={"Invoice"} icon={"file"} disabled onClick={onClick} />)
    fireEvent.click(screen.getByRole("heading", { name: "Invoice" }))
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
    expect(onClick).not.toHaveBeenCalled()
  })

  it.each(["regular", "compact"] as const)("keeps the title, simple details and action (density: %s)", (density) => {
    const onClick = vi.fn()
    renderWithMantine(<ListItem itemText={"Invoice"} icon={"file"} simpleDetails={"Ready to review"} density={density} onClick={onClick} />)
    const item = screen.getByRole("button", { name: "Invoice Ready to review" })
    expect(item).toHaveAttribute("data-density", density)
    expect(screen.getByText("Ready to review")).toBeVisible()
    expect(screen.getByRole("heading", { name: "Invoice" })).toBeVisible()
    fireEvent.click(item)
    expect(onClick).toHaveBeenCalledOnce()
  })
})
