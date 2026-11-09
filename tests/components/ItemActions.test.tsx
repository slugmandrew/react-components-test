import { fireEvent, screen } from "@testing-library/react"
import { BaseActionCard } from "components/BaseActionCard/BaseActionCard"
import { ActionCard } from "components/ActionCard/ActionCard"
import { ListItem } from "components/ListItem/ListItem"
import { UserCard } from "components/UserCard/UserCard"
import { registerIcons } from "../../src/global/icons"
import { CommonCardProps } from "../../src/global/types"
import { renderWithMantine } from "./renderWithMantine"

beforeAll(() => registerIcons())

// jsdom has no layout; UserCard overflow is exercised by its browser stories.
beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})
afterEach(() => vi.unstubAllGlobals())

const viewport = vi.hoisted(() => ({ mobile: false }))
vi.mock("../../src/lib/hooks/useIsMobile", () => ({ useIsMobile: () => viewport.mobile }))

const surfaces = [
  { name: "BaseActionCard", render: (props: CommonCardProps) => <BaseActionCard topSection={"Record"} {...props} /> },
  { name: "ActionCard", render: (props: CommonCardProps) => <ActionCard itemText={"Record"} icon={"file"} {...props} /> },
  { name: "ListItem", render: (props: CommonCardProps) => <ListItem itemText={"Record"} icon={"file"} {...props} /> },
  { name: "UserCard", render: (props: CommonCardProps) => <UserCard username={"Record"} {...props} /> },
]

describe.each(surfaces)("$name secondary actions", ({ render }) => {
  beforeEach(() => {
    viewport.mobile = false
  })

  it.each([false, true])("runs secondary actions without invoking the primary action (mobile: %s)", async (mobile) => {
    viewport.mobile = mobile
    const onClick = vi.fn()
    const archive = vi.fn()
    renderWithMantine(render({ onClick, secondaryActions: [{ label: "Archive", icon: "file", onClick: archive }] }))
    if (mobile) {
      fireEvent.click(screen.getByRole("button", { name: "Secondary Actions" }))
      fireEvent.click(await screen.findByRole("menuitem", { name: "Archive" }))
    } else {
      fireEvent.click(screen.getByRole("button", { name: "Archive" }))
    }
    expect(archive).toHaveBeenCalledOnce()
    expect(onClick).not.toHaveBeenCalled()
    fireEvent.click(screen.getByText("Record"))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it("supports secondary actions without a primary action", () => {
    const archive = vi.fn()
    renderWithMantine(render({ secondaryActions: [{ label: "Archive", icon: "file", onClick: archive }] }))
    expect(screen.queryByRole("button", { name: "Record" })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Archive" }))
    expect(archive).toHaveBeenCalledOnce()
  })

  // Preserve the former BaseCard regression check now that each surface owns its actions.
  it.each([false, true])("keeps secondary buttons outside the primary button (mobile: %s)", (mobile) => {
    viewport.mobile = mobile
    renderWithMantine(render({ onClick: vi.fn(), secondaryActions: [{ label: "Archive", icon: "file", onClick: vi.fn() }] }))
    const action = screen.getByRole("button", { name: mobile ? "Secondary Actions" : "Archive" })
    expect(action.parentElement?.closest("button")).toBeNull()
  })
})
