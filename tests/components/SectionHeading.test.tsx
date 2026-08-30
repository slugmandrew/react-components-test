import { screen } from "@testing-library/react"
import { SectionHeading } from "components/SectionHeading/SectionHeading"
import { renderWithMantine } from "./renderWithMantine"

describe("SectionHeading", () => {
  it("renders its heading content", () => {
    renderWithMantine(<SectionHeading>Recent activity</SectionHeading>)
    expect(screen.getByText("Recent activity")).toBeInTheDocument()
  })
})
