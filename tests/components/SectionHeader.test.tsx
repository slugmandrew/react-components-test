import { screen } from "@testing-library/react"
import { SectionHeader } from "components/SectionHeader/SectionHeader"
import { renderWithMantine } from "./renderWithMantine"

describe("SectionHeader", () => {
  it("renders every region and optional combinations", () => {
    renderWithMantine(
      <>
        <SectionHeader description="Filters" leftSection={[<span key="left">Status</span>]} rightSection={[<button key="right">Reset</button>]} />
        <SectionHeader leftSection={[<span key="only">Left only</span>]} />
        <SectionHeader />
      </>,
    )
    expect(screen.getByText("Filters")).toBeInTheDocument()
    expect(screen.getByText("Status")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument()
  })
})
