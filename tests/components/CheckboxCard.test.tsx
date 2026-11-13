import { MantineProvider } from "@mantine/core"
import { fireEvent, screen } from "@testing-library/react"
import { CheckboxCard } from "components/CheckboxCard/CheckboxCard"
import { renderWithMantine } from "./renderWithMantine"
import { registerIcons } from "../../src/global/icons"

beforeAll(() => registerIcons())

describe("CheckboxCard", () => {
  it("toggles from its default state and follows controlled updates", () => {
    const onChange = vi.fn()
    const { rerender } = renderWithMantine(<CheckboxCard label="Feature" description="Enable feature" defaultChecked onChange={onChange} />)
    const checkbox = screen.getByRole("checkbox", { name: "Feature-CheckboxCard" })
    expect(screen.getAllByRole("checkbox")).toHaveLength(1)
    fireEvent.click(checkbox)
    expect(onChange).toHaveBeenCalledWith(false)

    rerender(
      <MantineProvider env="test">
        <CheckboxCard label="Feature" checked onChange={onChange} />
      </MantineProvider>,
    )
    expect(screen.getByRole("checkbox", { name: "Feature-CheckboxCard" })).toBeChecked()
  })

  it("shows an external checked state without exposing another checkbox", () => {
    renderWithMantine(<CheckboxCard label="Feature" externalChecked externalCheckedIcon="plus" />)

    expect(screen.getAllByRole("checkbox")).toHaveLength(1)
    expect(screen.getByRole("checkbox", { name: "Feature-CheckboxCard" })).toBeChecked()
    expect(screen.getByTestId("icon-plus")).toBeInTheDocument()
  })
})
