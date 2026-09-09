import { fireEvent, screen, waitFor } from "@testing-library/react"
import { ColorSchemeToggle } from "components/ColorSchemeToggle/ColorSchemeToggle"
import { renderWithMantine } from "./renderWithMantine"

describe("ColorSchemeToggle", () => {
  it.each([
    ["light", "dark"],
    ["dark", "light"],
  ] as const)("switches from %s to %s mode", async (initialScheme, expectedScheme) => {
    renderWithMantine(<ColorSchemeToggle />, { defaultColorScheme: initialScheme })
    fireEvent.click(screen.getByRole("button", { name: "Color Scheme Toggle" }))
    await waitFor(() => expect(document.documentElement).toHaveAttribute("data-mantine-color-scheme", expectedScheme))
  })
})
