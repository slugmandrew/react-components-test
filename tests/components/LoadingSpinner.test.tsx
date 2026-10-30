import { screen } from "@testing-library/react"
import { LoadingSpinner } from "components/LoadingSpinner/LoadingSpinner"
import { renderWithMantine } from "./renderWithMantine"

describe("LoadingSpinner", () => {
  it("announces loading and supports a contextual label", () => {
    const { unmount } = renderWithMantine(<LoadingSpinner />)
    expect(screen.getByRole("status", { name: "Loading content" })).toBeVisible()
    unmount()
    renderWithMantine(<LoadingSpinner label="Loading preview" color="orange" />)
    expect(screen.getByRole("status", { name: "Loading preview" })).toBeVisible()
  })
})
