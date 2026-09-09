import { fireEvent, screen } from "@testing-library/react"
import { InfoCard } from "components/InfoCard/InfoCard"
import { renderWithMantine } from "./renderWithMantine"

describe("InfoCard", () => {
  it("renders optional content and invokes its action", () => {
    const onClick = vi.fn()
    renderWithMantine(
      <InfoCard text="Healthy" secondaryText="System status" icon="circle-info" color="green" tooltip="All services available" onClick={onClick} />,
    )

    fireEvent.click(screen.getByTestId("InfoCard-Healthy"))
    expect(onClick).toHaveBeenCalledOnce()
    expect(screen.getByText("System status")).toBeInTheDocument()
  })

  it("renders without optional content", () => {
    renderWithMantine(<InfoCard text="Information only" />)
    expect(screen.getByText("Information only")).toBeInTheDocument()
  })
})
