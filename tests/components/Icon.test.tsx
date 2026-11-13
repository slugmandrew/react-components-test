import { fireEvent, screen } from "@testing-library/react"
import { Icon } from "components/Icon/Icon"
import { renderWithMantine } from "./renderWithMantine"
import { registerIcons } from "../../src/global/icons"

beforeAll(() => registerIcons())

describe("Icon", () => {
  it("exposes and keyboard-operates an explicitly interactive icon", () => {
    const onClick = vi.fn()
    renderWithMantine(<Icon name="lock-keyhole" aria-label="Lock record" onClick={onClick} />)

    const icon = screen.getByRole("button", { name: "Lock record" })
    expect(icon).toHaveAttribute("tabindex", "0")
    fireEvent.keyDown(icon, { key: "Enter" })
    fireEvent.keyDown(icon, { key: " " })
    expect(onClick).toHaveBeenCalledTimes(2)
  })
})
