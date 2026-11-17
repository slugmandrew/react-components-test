import { screen } from "@testing-library/react"
import { NotFound } from "components/NotFound/NotFound"
import { renderWithMantine } from "./renderWithMantine"

describe("NotFound", () => {
  it.each(["page", "object"] as const)("describes a missing %s", (level) => {
    renderWithMantine(<NotFound level={level} />)
    expect(screen.getByRole("heading", { name: level === "page" ? "Page Not Found" : "Not Found" })).toBeVisible()
    expect(screen.getByText(new RegExp(`requested ${level === "page" ? "page" : "item"} does not exist`))).toBeVisible()
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument()
  })

  it("supports custom copy and diagnostics", () => {
    renderWithMantine(<NotFound title="Missing document" message="Select another document." reference={{ message: "Missing", timestamp: "fixed" }} />)
    expect(screen.getByRole("heading", { name: "Missing document" })).toBeVisible()
    expect(screen.getByText("Select another document.")).toBeVisible()
    expect(screen.getByLabelText("Error Reference")).toBeVisible()
  })
})
