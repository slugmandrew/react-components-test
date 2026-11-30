import { fireEvent, screen } from "@testing-library/react"
import { MantineProvider } from "@mantine/core"
import { ToggleButtons } from "components/ToggleButtons/ToggleButtons"
import { renderWithMantine } from "./renderWithMantine"

const options = [
  { value: "grid", label: "Grid" },
  { value: "list", label: "List" },
]
describe("ToggleButtons", () => {
  it("emits values and follows the controlled selection", () => {
    const onChange = vi.fn()
    const { rerender } = renderWithMantine(<ToggleButtons label={"View"} value={"grid"} options={options} onChange={onChange} />)
    expect(screen.getByRole("button", { name: "Grid", pressed: true })).toBeEnabled()
    expect(screen.getByRole("button", { name: "List", pressed: false })).toBeEnabled()
    fireEvent.click(screen.getByRole("button", { name: "Grid" }))
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: "List" }))
    expect(onChange).toHaveBeenCalledWith("list")
    expect(screen.getByRole("button", { name: "Grid" })).toHaveAttribute("aria-pressed", "true")
    rerender(
      <MantineProvider env={"test"}>
        <ToggleButtons label={"View"} value={"list"} options={options} onChange={onChange} />
      </MantineProvider>,
    )
    expect(screen.getByRole("button", { name: "List", pressed: true })).toBeEnabled()
    fireEvent.click(screen.getByRole("button", { name: "List" }))
    expect(screen.getByRole("button", { name: "Grid", pressed: false })).toBeEnabled()
    expect(onChange).toHaveBeenCalledTimes(1)
  })
})
