import { MantineProvider } from "@mantine/core"
import { fireEvent, screen } from "@testing-library/react"
import { BaseCard } from "components/BaseCard/BaseCard"
import { renderWithMantine } from "./renderWithMantine"

describe("BaseCard", () => {
  const actions = (withIcon = true) => [{ label: "Archive", icon: withIcon ? ("file-plus" as const) : undefined, onClick: vi.fn() }]

  it("uses button semantics only for an enabled clickable card", () => {
    const onClick = vi.fn()
    const { rerender } = renderWithMantine(<BaseCard onClick={onClick}>Open record</BaseCard>)
    fireEvent.click(screen.getByRole("button", { name: "Open record" }))
    expect(onClick).toHaveBeenCalledOnce()

    rerender(
      <MantineProvider env="test">
        <BaseCard onClick={onClick} disabled>
          Disabled record
        </BaseCard>
      </MantineProvider>,
    )
    expect(screen.queryByRole("button", { name: "Disabled record" })).not.toBeInTheDocument()
    fireEvent.click(screen.getByText("Disabled record"))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it.each([true, false])("runs a secondary action without activating the card (icon: %s)", async (withIcon) => {
    const onClick = vi.fn()
    const secondaryActions = actions(withIcon)
    renderWithMantine(
      <BaseCard onClick={onClick} secondaryActions={secondaryActions}>
        Record
      </BaseCard>,
    )
    fireEvent.click(screen.getByLabelText("Secondary Actions"))
    fireEvent.click(await screen.findByRole("menuitem", { name: "Archive" }))
    expect(secondaryActions[0].onClick).toHaveBeenCalledOnce()
    expect(onClick).not.toHaveBeenCalled()
  })

  it("opens its secondary actions from the keyboard", async () => {
    renderWithMantine(<BaseCard secondaryActions={actions()}>Record</BaseCard>)
    fireEvent.keyDown(screen.getByLabelText("Secondary Actions"), { key: "Enter" })
    expect(await screen.findByRole("menuitem", { name: "Archive" })).toBeInTheDocument()
  })
})
