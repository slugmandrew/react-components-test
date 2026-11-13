import { MantineProvider } from "@mantine/core"
import { fireEvent, screen } from "@testing-library/react"
import { ExpandablePanel } from "components/ExpandablePanel/ExpandablePanel"
import { renderWithMantine } from "./renderWithMantine"

describe("ExpandablePanel", () => {
  it("reports checkbox and direct action interactions", () => {
    const onCheckboxChange = vi.fn()
    const action = vi.fn()
    renderWithMantine(
      <ExpandablePanel
        title="Delivery"
        showCheckbox
        isChecked={false}
        onCheckboxChange={onCheckboxChange}
        actions={[{ label: "Refresh", icon: "arrow-rotate-right", callback: action }]}
        showActionTooltips>
        Delivery details
      </ExpandablePanel>,
    )
    fireEvent.click(screen.getByRole("checkbox", { name: "Select Delivery" }))
    fireEvent.click(screen.getByLabelText("Delivery-Refresh-panel-action"))
    expect(onCheckboxChange).toHaveBeenCalledWith(true)
    expect(action).toHaveBeenCalledOnce()
  })

  it("toggles from its grid and runs actions from the compact menu", () => {
    const action = vi.fn()
    renderWithMantine(
      <ExpandablePanel
        title="Processing"
        subtitle="Three queued"
        icon="gears"
        toggleOpenOnGrid
        collapseOnClickAway
        panelCentreContent={<span>Running</span>}
        actions={[{ label: "Retry", icon: "arrow-rotate-right", callback: action }]}>
        Job details
      </ExpandablePanel>,
    )
    const gridToggle = screen.getByRole("button", { name: "Expand Processing panel header" })
    expect(gridToggle).toHaveAttribute("aria-expanded", "false")
    fireEvent.click(gridToggle)
    const region = screen.getByRole("region", { hidden: true })
    expect(region).toHaveAttribute("aria-label", "Processing")
    expect(region).toHaveAttribute("aria-hidden", "false")
    expect(screen.getByRole("button", { name: "Collapse Processing" })).toHaveAttribute("aria-expanded", "true")
    fireEvent.click(screen.getByLabelText("Processing-Retry-panel-action"))
    expect(action).toHaveBeenCalledOnce()
    fireEvent.click(screen.getByLabelText("Processing-panel-popover-action"))
    fireEvent.click(screen.getByText("Retry"))
    expect(action).toHaveBeenCalledTimes(2)
    fireEvent.mouseDown(document.body)
  })

  it("follows controlled open state and disables controls", () => {
    const action = vi.fn()
    const onCheckboxChange = vi.fn()
    const { rerender } = renderWithMantine(
      <ExpandablePanel
        title="Locked"
        isOpen
        disabled
        showCheckbox
        isChecked
        onCheckboxChange={onCheckboxChange}
        actions={[{ label: "Run", icon: "arrow-right", callback: action }]}>
        Locked details
      </ExpandablePanel>,
    )
    expect(screen.getByRole("region", { name: "Locked" })).toBeVisible()
    fireEvent.click(screen.getByRole("checkbox", { name: "Select Locked" }))
    fireEvent.click(screen.getByLabelText("Locked-Run-panel-action"))
    fireEvent.click(screen.getByRole("button", { name: "Collapse Locked" }))
    expect(action).not.toHaveBeenCalled()
    expect(onCheckboxChange).toHaveBeenCalledWith(false)

    rerender(
      <MantineProvider env="test">
        <ExpandablePanel title="Locked" isOpen={false}>
          Locked details
        </ExpandablePanel>
      </MantineProvider>,
    )
    const region = screen.getByRole("region", { hidden: true })
    expect(region).toHaveAttribute("aria-label", "Locked")
    expect(region).toHaveAttribute("aria-hidden", "true")
  })
})
