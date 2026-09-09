import { MantineProvider } from "@mantine/core"
import { fireEvent, screen } from "@testing-library/react"
import { ConfirmationModal } from "components/ConfirmationModal/ConfirmationModal"
import { renderWithMantine } from "./renderWithMantine"

describe("ConfirmationModal", () => {
  it("supports messages and custom confirm text", () => {
    const onConfirm = vi.fn()
    const onCancel = vi.fn()
    const { rerender } = renderWithMantine(
      <ConfirmationModal title="Delete" opened message="This cannot be undone" onConfirm={onConfirm} onCancel={onCancel} confirmTextOverride="Delete now" />,
    )

    fireEvent.click(screen.getByRole("button", { name: "Delete now" }))
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }))
    expect(onConfirm).toHaveBeenCalledOnce()
    expect(onCancel).toHaveBeenCalledOnce()

    rerender(
      <MantineProvider env="test">
        <ConfirmationModal title="Disabled" opened onConfirm={onConfirm} onCancel={onCancel} disableConfirm loading confirmTextOverride="">
          Child confirmation
        </ConfirmationModal>
      </MantineProvider>,
    )
    expect(screen.getByText("Child confirmation")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled()
  })
})
