import { screen } from "@testing-library/react"
import { Paper } from "components/Paper/Paper"
import { renderWithMantine } from "./renderWithMantine"

describe("Paper", () => {
  it("renders content with configured dimensions", () => {
    renderWithMantine(
      <Paper withBorder padding="lg" width="20rem" minWidth="10rem" maxWidth="30rem" height="12rem" minHeight="8rem" maxHeight="14rem">
        Paper content
      </Paper>,
    )
    expect(screen.getByText("Paper content")).toBeInTheDocument()
  })
})
