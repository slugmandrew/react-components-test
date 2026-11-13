import { fireEvent, screen, waitFor } from "@testing-library/react"
import { ColorSchemeToggle } from "components/ColorSchemeToggle/ColorSchemeToggle"
import { renderWithMantine } from "./renderWithMantine"

describe("ColorSchemeToggle", () => {
  it.each([
    ["light", "dark"],
    ["dark", "light"],
  ] as const)("switches from %s to %s mode", async (initialScheme, expectedScheme) => {
    renderWithMantine(<ColorSchemeToggle />, { defaultColorScheme: initialScheme })
    const toggle = screen.getByRole("button", { name: `Switch to ${expectedScheme} mode` })
    expect(toggle).toHaveAttribute("aria-pressed", initialScheme === "dark" ? "true" : "false")
    fireEvent.click(toggle)
    await waitFor(() => expect(document.documentElement).toHaveAttribute("data-mantine-color-scheme", expectedScheme))
    expect(screen.getByRole("button", { name: `Switch to ${initialScheme} mode` })).toHaveAttribute(
      "aria-pressed",
      expectedScheme === "dark" ? "true" : "false",
    )
  })
})
