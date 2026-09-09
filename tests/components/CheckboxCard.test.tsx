import { MantineProvider } from "@mantine/core"
import { fireEvent, screen } from "@testing-library/react"
import { CheckboxCard } from "components/CheckboxCard/CheckboxCard"
import { renderWithMantine } from "./renderWithMantine"

describe("CheckboxCard", () => {
  it("toggles from its default state and follows controlled updates", () => {
    const onChange = vi.fn()
    const { rerender } = renderWithMantine(<CheckboxCard label="Feature" description="Enable feature" defaultChecked onChange={onChange} />)
    const card = screen.getByLabelText("Feature-CheckboxCard")
    fireEvent.click(card)
    expect(onChange).toHaveBeenCalledWith(false)

    rerender(
      <MantineProvider env="test">
        <CheckboxCard label="Feature" checked externalChecked externalCheckedIcon="plus" onChange={onChange} />
      </MantineProvider>,
    )
    expect(card).toHaveAttribute("data-checked")
  })
})
