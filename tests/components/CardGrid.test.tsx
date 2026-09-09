import { screen } from "@testing-library/react"
import { CardGrid } from "components/CardGrid/CardGrid"
import { renderWithMantine } from "./renderWithMantine"

describe("CardGrid", () => {
  it("lays out its children", () => {
    renderWithMantine(
      <CardGrid>
        <span>First card</span>
        <span>Second card</span>
      </CardGrid>,
    )
    expect(screen.getByText("First card")).toBeInTheDocument()
    expect(screen.getByText("Second card")).toBeInTheDocument()
  })
})
