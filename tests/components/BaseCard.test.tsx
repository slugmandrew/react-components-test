import { createRef } from "react"
import { MantineProvider } from "@mantine/core"
import { fireEvent, screen } from "@testing-library/react"
import { BaseCard, BaseCardProps } from "components/BaseCard/BaseCard"
import { FormpipeMenuItem } from "../../src/global/types"
import { renderWithMantine } from "./renderWithMantine"

let mobile = false
vi.mock("../../src/lib/hooks/useIsMobile", () => ({ useIsMobile: () => mobile }))

describe("BaseCard", () => {
  const actionPositions: BaseCardProps["actionsPosition"][] = ["bottom", "end"]
  const actions = (): FormpipeMenuItem[] => [{ label: "Archive", icon: "file-plus", onClick: vi.fn() }]
  beforeEach(() => {
    mobile = false
  })

  it("preserves primary button semantics when the action is disabled", () => {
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
    const disabledCard = screen.getByRole("button", { name: "Disabled record" })
    expect(disabledCard).toBeDisabled()
    fireEvent.click(disabledCard)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it("keeps the forwarded ref on the primary button and clears it for non-clickable cards", () => {
    const ref = createRef<HTMLButtonElement>()
    const onClick = vi.fn()
    const { rerender } = renderWithMantine(
      <BaseCard ref={ref} onClick={onClick}>
        Record
      </BaseCard>,
    )
    expect(ref.current).toBe(screen.getByRole("button", { name: "Record" }))
    rerender(
      <MantineProvider env={"test"}>
        <BaseCard ref={ref}>Record</BaseCard>
      </MantineProvider>,
    )
    expect(ref.current).toBeNull()
    rerender(
      <MantineProvider env={"test"}>
        <BaseCard ref={ref} onClick={onClick} disabled>
          Record
        </BaseCard>
      </MantineProvider>,
    )
    expect(ref.current).toBeNull()
  })

  it.each(actionPositions)("runs a desktop action at %s without activating the card or nesting buttons", (actionsPosition) => {
    const onClick = vi.fn()
    const secondaryActions = actions()
    renderWithMantine(
      <BaseCard onClick={onClick} secondaryActions={secondaryActions} actionsPosition={actionsPosition} bottomSection="Details">
        Record
      </BaseCard>,
    )
    const primary = screen.getByRole("button", { name: "Record Details" })
    const archive = screen.getByRole("button", { name: "Archive" })
    expect(primary).not.toContainElement(archive)
    expect(archive.parentElement?.closest("button")).toBeNull()
    expect(screen.queryByRole("button", { name: "Secondary Actions" })).not.toBeInTheDocument()
    fireEvent.click(archive)
    expect(secondaryActions[0].onClick).toHaveBeenCalledOnce()
    expect(onClick).not.toHaveBeenCalled()
    fireEvent.click(primary)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it.each(actionPositions)("runs a mobile menu action at %s without activating the card", async (actionsPosition) => {
    mobile = true
    const onClick = vi.fn()
    const secondaryActions = actions()
    renderWithMantine(
      <BaseCard onClick={onClick} secondaryActions={secondaryActions} actionsPosition={actionsPosition} bottomSection="Details">
        Record
      </BaseCard>,
    )
    const trigger = screen.getByRole("button", { name: "Secondary Actions" })
    expect(trigger.parentElement?.closest("button")).toBeNull()
    fireEvent.click(trigger)
    fireEvent.click(await screen.findByRole("menuitem", { name: "Archive" }))
    expect(secondaryActions[0].onClick).toHaveBeenCalledOnce()
    expect(onClick).not.toHaveBeenCalled()
  })

  it("supports secondary actions without a primary action", () => {
    const secondaryActions = actions()
    renderWithMantine(<BaseCard secondaryActions={secondaryActions}>Record</BaseCard>)
    expect(screen.queryByRole("button", { name: "Record" })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Archive" }))
    expect(secondaryActions[0].onClick).toHaveBeenCalledOnce()
  })

  it.each([{ disabled: true }, { featured: true }, { secondaryActions: [] }])("omits unavailable actions: %j", (props) => {
    renderWithMantine(
      <BaseCard secondaryActions={actions()} {...props}>
        Record
      </BaseCard>,
    )
    expect(screen.queryByRole("group", { name: "Card actions" })).not.toBeInTheDocument()
  })
})
