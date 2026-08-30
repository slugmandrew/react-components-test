import { screen } from "@testing-library/react"
import { ListCard } from "components/ListCard/ListCard"
import { renderWithMantine } from "./renderWithMantine"

describe("ListCard", () => {
  it("renders optional content", () => {
    renderWithMantine(<ListCard text="Invoice" secondaryText="Ready" icon="file" tooltip="Invoice details" />)
    expect(screen.getByText("Invoice")).toBeInTheDocument()
    expect(screen.getByText("Ready")).toBeInTheDocument()
  })

  it("renders without optional content", () => {
    renderWithMantine(<ListCard text="List only" />)
    expect(screen.getByText("List only")).toBeInTheDocument()
  })
})
