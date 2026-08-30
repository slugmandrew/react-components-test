import { fireEvent, screen } from "@testing-library/react"
import { StatCard } from "components/StatCard/StatCard"
import { renderWithMantine } from "./renderWithMantine"

describe("StatCard", () => {
  it("renders optional content and invokes its action", () => {
    const onClick = vi.fn()
    renderWithMantine(<StatCard text="42" secondaryText="Open jobs" icon="briefcase" onClick={onClick} />)

    fireEvent.click(screen.getByTestId("StatCard-42"))
    expect(onClick).toHaveBeenCalledOnce()
    expect(screen.getByText("Open jobs")).toBeInTheDocument()
  })

  it("renders without optional content", () => {
    renderWithMantine(<StatCard text="Statistic only" />)
    expect(screen.getByText("Statistic only")).toBeInTheDocument()
  })
})
