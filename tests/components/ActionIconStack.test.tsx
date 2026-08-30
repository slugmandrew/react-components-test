import { fireEvent, screen } from "@testing-library/react"
import { ActionIconStack } from "components/ActionIconStack/ActionIconStack"
import { renderWithMantine } from "./renderWithMantine"

describe("ActionIconStack", () => {
  it("uses form sizing, transformed icons, and invokes its action", () => {
    const onClick = vi.fn()
    renderWithMantine(
      <ActionIconStack
        aria-label="Layer actions"
        size="sm"
        matchFormSize
        tooltip="Layers"
        onClick={onClick}
        icons={[{ icon: "check", transform: { size: 8 } }, { icon: "xmark" }]}
      />,
    )
    const button = screen.getByRole("button", { name: "Layer actions" })
    expect(button).toHaveAttribute("data-size", "input-sm")
    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it("uses ordinary sizing and prevents disabled actions", () => {
    const onClick = vi.fn()
    renderWithMantine(<ActionIconStack aria-label="Disabled layers" disabled onClick={onClick} icons={[{ icon: "check" }]} />)
    const button = screen.getByRole("button", { name: "Disabled layers" })
    expect(button).toHaveAttribute("data-size", "lg")
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })
})
