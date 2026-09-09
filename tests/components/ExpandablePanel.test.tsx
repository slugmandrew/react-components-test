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
    fireEvent.click(screen.getByRole("checkbox"))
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
    fireEvent.click(screen.getByText("Processing"))
    expect(screen.getByLabelText("Processing-panel-content")).toHaveAttribute("aria-hidden", "false")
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
    expect(screen.getByLabelText("Locked-panel-content")).toBeVisible()
    fireEvent.click(screen.getByRole("checkbox"))
    fireEvent.click(screen.getByLabelText("Locked-Run-panel-action"))
    fireEvent.click(screen.getByLabelText("Locked-panel-button"))
    expect(action).not.toHaveBeenCalled()
    expect(onCheckboxChange).toHaveBeenCalledWith(false)

    rerender(
      <MantineProvider env="test">
        <ExpandablePanel title="Locked" isOpen={false}>
          Locked details
        </ExpandablePanel>
      </MantineProvider>,
    )
    expect(screen.getByLabelText("Locked-panel-content")).toHaveAttribute("aria-hidden", "true")
  })
})
