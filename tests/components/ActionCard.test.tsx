import { fireEvent, screen } from "@testing-library/react"
import { ActionCard } from "components/ActionCard/ActionCard"
import { renderWithMantine } from "./renderWithMantine"

describe("ActionCard", () => {
  it("renders optional content and invokes its action", () => {
    const onClick = vi.fn()
    renderWithMantine(<ActionCard itemText="Create report" secondaryText="Start from scratch" icon="plus" tooltip="Create" onClick={onClick} />)

    fireEvent.click(screen.getByTestId("ActionCard-Create report"))
    expect(onClick).toHaveBeenCalledOnce()
    expect(screen.getByText("Start from scratch")).toBeInTheDocument()
  })

  it("renders without optional content", () => {
    renderWithMantine(<ActionCard itemText={"Action only"} icon={"plus"} />)
    expect(screen.getByText("Action only")).toBeInTheDocument()
  })
})
