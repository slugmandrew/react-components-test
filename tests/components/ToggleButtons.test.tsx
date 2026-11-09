import { fireEvent, screen } from "@testing-library/react"
import { MantineProvider } from "@mantine/core"
import { ToggleButtons } from "components/ToggleButtons/ToggleButtons"
import { renderWithMantine } from "./renderWithMantine"

const options = [
  { value: "grid", label: "Grid" },
  { value: "list", label: "List" },
  { value: "disabled", label: "Unavailable", disabled: true },
]
describe("ToggleButtons", () => {
  it("emits values and follows the controlled selection", () => {
    const onChange = vi.fn()
    const { rerender } = renderWithMantine(<ToggleButtons label="View" value="grid" options={options} onChange={onChange} />)
    expect(screen.getByRole("button", { name: "Grid" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "List" })).toBeEnabled()
    fireEvent.click(screen.getByRole("button", { name: "Grid" }))
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: "List" }))
    expect(onChange).toHaveBeenCalledWith("list")
    expect(screen.getByRole("button", { name: "Grid" })).toHaveAttribute("aria-pressed", "true")
    rerender(
      <MantineProvider env="test">
        <ToggleButtons label="View" value="list" options={options} onChange={onChange} />
      </MantineProvider>,
    )
    expect(screen.getByRole("button", { name: "List" })).toHaveAttribute("aria-pressed", "true")
    expect(screen.getByRole("button", { name: "List" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Grid" })).toBeEnabled()
    expect(screen.getByRole("button", { name: "Unavailable" })).toBeDisabled()
    fireEvent.click(screen.getByRole("button", { name: "Unavailable" }))
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it("disables the whole control", () => {
    const onChange = vi.fn()
    renderWithMantine(<ToggleButtons label="View" value="grid" options={options} onChange={onChange} disabled />)
    fireEvent.click(screen.getByRole("button", { name: "List" }))
    expect(onChange).not.toHaveBeenCalled()
  })
})
