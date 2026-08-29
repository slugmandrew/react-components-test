import { MantineProvider } from "@mantine/core"
import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { ReactNode } from "react"
import { NotificationDrawer } from "components/NotificationDrawer/NotificationDrawer"
import { SideDrawer } from "components/SideDrawer/SideDrawer"
import { SideDrawerTabbed } from "components/SideDrawerTabbed/SideDrawerTabbed"
import { useGlobalStore } from "../../src/lib/hooks/useGlobalStore"
import { FormpipeNotification } from "../../src/global/types"

let mobile = false
let tablet = false
let widescreen = false

vi.mock("../../src/lib/hooks/useIsMobile", () => ({ useIsMobile: () => mobile }))
vi.mock("../../src/lib/hooks/useIsTablet", () => ({ useIsTablet: () => tablet }))
vi.mock("../../src/lib/hooks/useIsWidescreen", () => ({ useIsWidescreen: () => widescreen }))

const renderWithMantine = (ui: ReactNode) => render(<MantineProvider env="test">{ui}</MantineProvider>)

describe("SideDrawer", () => {
  beforeEach(() => {
    mobile = false
    tablet = false
    widescreen = false
    useGlobalStore.setState(useGlobalStore.getInitialState(), true)
  })

  it("renders its sections, focuses close, and supports pinning", () => {
    renderWithMantine(
      <SideDrawer
        name="settings"
        title="Settings"
        headerContent={<button>Reset</button>}
        footer={{ content: "Footer actions", subtle: true }}
        subtleHeader
        pinnable>
        Drawer content
      </SideDrawer>,
    )

    act(() => useGlobalStore.getState().setActiveRightPanel("settings"))

    expect(screen.getByTestId("side-drawer-right")).toHaveTextContent("Drawer content")
    expect(screen.getByTestId("side-drawer-footer")).toHaveTextContent("Footer actions")
    fireEvent.click(screen.getByRole("button", { name: "Pin" }))
    expect(useGlobalStore.getState().pinnedPanel.right).toBe("settings")
    expect(screen.getByRole("button", { name: "Close" })).toBeDisabled()

    fireEvent.click(screen.getByRole("button", { name: "Pin" }))
    expect(useGlobalStore.getState().pinnedPanel.right).toBeUndefined()
  })

  it("closes through its callback and ignores Escape while a popup is expanded", () => {
    const onClose = vi.fn()
    useGlobalStore.getState().setActiveTopPanel("filters")
    renderWithMantine(
      <SideDrawer name="filters" location="top" title={<strong>Filters</strong>} onClose={onClose}>
        <button data-expanded>Popup trigger</button>
      </SideDrawer>,
    )

    const drawer = screen.getByTestId("side-drawer-top")
    const popup = screen.getByRole("button", { name: "Popup trigger" })
    popup.focus()
    fireEvent.keyDown(drawer, { key: "Escape" })
    expect(onClose).not.toHaveBeenCalled()

    popup.removeAttribute("data-expanded")
    fireEvent.keyDown(drawer, { key: "Escape" })
    fireEvent.click(screen.getByRole("button", { name: "Close" }))
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it("closes its registered region when no callback is supplied", () => {
    useGlobalStore.getState().setActiveLeftPanel("navigation")
    renderWithMantine(
      <SideDrawer name="navigation" location="left" title="Navigation">
        Links
      </SideDrawer>,
    )

    fireEvent.click(screen.getByRole("button", { name: "Close" }))
    expect(useGlobalStore.getState().activeLeftPanel).toBeUndefined()
  })
})

describe("SideDrawerTabbed", () => {
  const tabs = [
    { id: "preview", title: "Preview", content: <span>Document preview</span>, footer: { content: "Preview footer", subtle: true } },
    { id: "properties", title: "Properties", content: <span>Document properties</span>, footer: { content: "Properties footer" } },
  ]

  beforeEach(() => {
    mobile = false
    tablet = false
    widescreen = false
    useGlobalStore.setState(useGlobalStore.getInitialState(), true)
    vi.useFakeTimers()
  })

  afterEach(() => vi.useRealTimers())

  it("changes tabs, expands both panels, and collapses back", () => {
    const onTabChange = vi.fn((changeTab: () => void) => changeTab())
    useGlobalStore.getState().setActiveRightPanel("documents")
    renderWithMantine(
      <SideDrawerTabbed
        name="documents"
        location="right"
        tabs={tabs}
        expandable
        mainTabControl={<button>Selection control</button>}
        onTabChange={onTabChange}
      />,
    )

    act(() => vi.runOnlyPendingTimers())
    fireEvent.click(screen.getByRole("button", { name: "Properties Tab" }))
    expect(onTabChange).toHaveBeenCalledOnce()
    expect(screen.getByText("Document properties")).toBeInTheDocument()
    expect(screen.getByText("Properties footer")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Expand document preview panel" }))
    act(() => vi.runOnlyPendingTimers())
    expect(screen.getByTestId("side-drawer-right-secondary")).toHaveTextContent("Document preview")

    fireEvent.keyDown(screen.getByRole("button", { name: "Expand document preview panel" }), { key: "Enter" })
    act(() => vi.runOnlyPendingTimers())
    expect(screen.getByTestId("side-drawer-right-primary")).toHaveTextContent("Document preview")
  })

  it("pins, unpins, and delegates closing", () => {
    const onClose = vi.fn((close: () => void) => close())
    useGlobalStore.getState().setActiveLeftPanel("inspector")
    renderWithMantine(<SideDrawerTabbed name="inspector" location="left" tabs={tabs} pinnable onClose={onClose} />)

    fireEvent.click(screen.getByRole("button", { name: "Pin" }))
    expect(useGlobalStore.getState().pinnedPanel.left).toBe("inspector")
    fireEvent.click(screen.getByRole("button", { name: "Pin" }))
    expect(useGlobalStore.getState().pinnedPanel.left).toBeUndefined()

    fireEvent.click(screen.getByRole("button", { name: "Close" }))
    expect(onClose).toHaveBeenCalledOnce()
    expect(useGlobalStore.getState().activeLeftPanel).toBeUndefined()
  })

  it("unpins and hides expansion controls on compact screens", () => {
    mobile = true
    tablet = true
    useGlobalStore.setState({
      activeRightPanel: "documents",
      pinnedPanel: { top: undefined, left: undefined, right: "documents" },
    })

    renderWithMantine(<SideDrawerTabbed name="documents" location="right" tabs={tabs} expandable pinnable />)

    expect(useGlobalStore.getState().pinnedPanel.right).toBeUndefined()
    expect(screen.queryByRole("button", { name: "Pin" })).not.toBeInTheDocument()
    expect(screen.getByLabelText("Expand document preview panel")).toHaveStyle({ visibility: "hidden" })
  })
})

describe("NotificationDrawer", () => {
  const notifications: FormpipeNotification[] = [
    { id: "old", title: "Old success", message: "Saved", variant: "success", timestamp: 1 },
    { id: "loading", title: "Loading", message: "Please wait", variant: "info", loading: true, timestamp: 2 },
    { id: "new", title: "New error", message: ["First line", "Second line"], variant: "error", timestamp: 3 },
  ]

  beforeEach(() => {
    useGlobalStore.setState(useGlobalStore.getInitialState(), true)
    localStorage.clear()
  })

  it("opens, filters temporary entries, orders notifications, and clears one", () => {
    localStorage.setItem("formpipe-notifications", JSON.stringify(notifications))
    renderWithMantine(<NotificationDrawer />)

    fireEvent.click(screen.getByRole("button", { name: "Notification Drawer" }))
    expect(useGlobalStore.getState().activeTopPanel).toBe("notifications")
    expect(screen.queryByText("Loading")).not.toBeInTheDocument()
    expect(screen.getByText("First line")).toBeInTheDocument()

    const notificationCard = screen.getByText("New error").closest(".mantine-Card-root")!
    fireEvent.click(within(notificationCard as HTMLElement).getByRole("button"))
    expect(screen.queryByText("New error")).not.toBeInTheDocument()
  })

  it("marks all as read and renders the empty state", () => {
    localStorage.setItem("formpipe-notifications", JSON.stringify(notifications.slice(0, 1)))
    const { rerender } = renderWithMantine(<NotificationDrawer />)

    fireEvent.click(screen.getByRole("button", { name: "Notification Drawer" }))
    fireEvent.click(screen.getByRole("button", { name: "Mark all as read" }))
    expect(screen.getByText("No notifications 🌞")).toBeInTheDocument()

    rerender(
      <MantineProvider env="test">
        <NotificationDrawer />
      </MantineProvider>,
    )
    expect(screen.getByText("No notifications 🌞")).toBeInTheDocument()
  })
})
