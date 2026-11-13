import { act, fireEvent, screen } from "@testing-library/react"
import { SideDrawer } from "components/SideDrawer/SideDrawer"
import { useGlobalStore } from "../../src/lib/hooks/useGlobalStore"
import { renderWithMantine } from "./renderWithMantine"

let mobile = false
let tablet = false
let widescreen = false

vi.mock("../../src/lib/hooks/useIsMobile", () => ({ useIsMobile: () => mobile }))
vi.mock("../../src/lib/hooks/useIsTablet", () => ({ useIsTablet: () => tablet }))
vi.mock("../../src/lib/hooks/useIsWidescreen", () => ({ useIsWidescreen: () => widescreen }))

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
    const pin = screen.getByRole("button", { name: "Pin" })
    expect(pin).toHaveAttribute("aria-pressed", "false")
    fireEvent.click(pin)
    expect(useGlobalStore.getState().pinnedPanel.right).toBe("settings")
    expect(screen.getByRole("button", { name: "Close side drawer" })).toBeDisabled()

    const unpin = screen.getByRole("button", { name: "Unpin" })
    expect(unpin).toHaveAttribute("aria-pressed", "true")
    fireEvent.click(unpin)
    expect(useGlobalStore.getState().pinnedPanel.right).toBeUndefined()
  })

  it("closes through its callback and ignores Escape while a popup is expanded", () => {
    const onClose = vi.fn()
    useGlobalStore.getState().setActiveTopPanel("filters")
    renderWithMantine(
      <SideDrawer name="filters" location="top" title="Filters" onClose={onClose}>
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
    fireEvent.click(screen.getByRole("button", { name: "Close side drawer" }))
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it("closes its registered region when no callback is supplied", () => {
    useGlobalStore.getState().setActiveLeftPanel("navigation")
    renderWithMantine(
      <SideDrawer name="navigation" location="left" title="Navigation">
        Links
      </SideDrawer>,
    )

    fireEvent.click(screen.getByRole("button", { name: "Close side drawer" }))
    expect(useGlobalStore.getState().activeLeftPanel).toBeUndefined()
  })
})
