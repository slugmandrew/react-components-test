import { fireEvent, screen } from "@testing-library/react"
import { Dropdown } from "components/Dropdown/Dropdown"
import { renderWithMantine } from "./renderWithMantine"

describe("Dropdown", () => {
  it("selects an option and clears it when selected again", () => {
    const onChange = vi.fn()
    const data = [
      { value: "active", label: "Active" },
      { value: "paused", label: "Paused" },
    ]
    renderWithMantine(<Dropdown label="Status" data={data} onChange={onChange} />)
    const target = screen.getByRole("button", { name: /Status/ })
    fireEvent.click(target)
    fireEvent.click(screen.getByRole("option", { name: "Active" }))
    expect(onChange).toHaveBeenLastCalledWith(data[0])
    expect(target).toHaveTextContent("Active")
    fireEvent.click(target)
    fireEvent.click(screen.getByRole("option", { name: "Active" }))
    expect(onChange).toHaveBeenLastCalledWith(undefined)
    expect(target).not.toHaveTextContent("Active")
  })
})
