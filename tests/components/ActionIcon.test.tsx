import { fireEvent, screen } from "@testing-library/react"
import { ActionIcon } from "components/ActionIcon/ActionIcon"
import { renderWithMantine } from "./renderWithMantine"

describe("ActionIcon", () => {
  it("uses form sizing, transformed icons, and invokes its action", () => {
    const onClick = vi.fn()
    renderWithMantine(
      <ActionIcon
        aria-label="Layer actions"
        size="sm"
        matchFormSize
        tooltip="Layers"
        onClick={onClick}
        icon={[{ name: "check", transform: { size: 8 } }, { name: "xmark" }]}
      />,
    )
    const button = screen.getByRole("button", { name: "Layer actions" })
    expect(button).toHaveAttribute("data-size", "input-sm")
    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it("uses ordinary sizing and prevents disabled actions", () => {
    const onClick = vi.fn()
    renderWithMantine(<ActionIcon aria-label="Disabled layers" disabled onClick={onClick} icon={[{ name: "check" }]} />)
    const button = screen.getByRole("button", { name: "Disabled layers" })
    expect(button).toHaveAttribute("data-size", "lg")
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })
})
