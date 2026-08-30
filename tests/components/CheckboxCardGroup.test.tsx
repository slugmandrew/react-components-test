import { screen } from "@testing-library/react"
import { CheckboxCardGroup } from "components/CheckboxCardGroup/CheckboxCardGroup"
import { renderWithMantine } from "./renderWithMantine"

describe("CheckboxCardGroup", () => {
  it("lays out its children", () => {
    renderWithMantine(
      <CheckboxCardGroup>
        <span>First option</span>
        <span>Second option</span>
      </CheckboxCardGroup>,
    )
    expect(screen.getByText("First option")).toBeInTheDocument()
    expect(screen.getByText("Second option")).toBeInTheDocument()
  })
})
