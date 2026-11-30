import { fireEvent, screen } from "@testing-library/react"
import { ActionCard } from "components/ActionCard/ActionCard"
import { renderWithMantine } from "./renderWithMantine"

describe("ActionCard", () => {
  it("renders optional content and invokes its action", () => {
    const onClick = vi.fn()
    renderWithMantine(<ActionCard itemText="Create report" details="Start from scratch" icon="plus" tooltip="Create" onClick={onClick} />)

    fireEvent.click(screen.getByTestId("ActionCard-Create report"))
    expect(onClick).toHaveBeenCalledOnce()
    expect(screen.getByText("Start from scratch")).toBeInTheDocument()
  })

  it("renders without optional content", () => {
    renderWithMantine(<ActionCard itemText={"Action only"} icon={"plus"} />)
    expect(screen.getByText("Action only")).toBeInTheDocument()
  })

  it.each(["regular", "compact"] as const)("preserves primary and secondary actions at %s density", (density) => {
    const open = vi.fn()
    const edit = vi.fn()
    renderWithMantine(
      <ActionCard
        itemText={"Invoice"}
        icon={"file"}
        details={"Ready to review"}
        summary={"Ready"}
        density={density}
        modified
        onClick={open}
        secondaryActions={[{ label: "Edit", icon: "pen-to-square", onClick: edit }]}
      />,
    )
    const card = screen.getByRole("button", { name: "Invoice" })
    expect(screen.getByTestId("ActionCard-Invoice")).toHaveAttribute("data-density", density)
    expect(screen.getByTestId("ActionCard-Invoice")).toHaveAttribute("data-modified")
    expect(card).toHaveAccessibleDescription("Unsaved changes")
    if (density === "compact") {
      expect(screen.queryByText("Ready to review")).not.toBeInTheDocument()
      expect(screen.getByText("Ready", { exact: true })).toBeVisible()
    } else {
      expect(screen.getByText("Ready to review")).toBeVisible()
      expect(screen.queryByText("Ready", { exact: true })).not.toBeInTheDocument()
    }
    fireEvent.click(screen.getByTestId("CardAction-Edit"))
    expect(edit).toHaveBeenCalledOnce()
    expect(open).not.toHaveBeenCalled()
    fireEvent.click(card)
    expect(open).toHaveBeenCalledOnce()
  })
})
