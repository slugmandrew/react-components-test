import { act, fireEvent, screen } from "@testing-library/react"
import { SideDrawerTabbed } from "components/SideDrawerTabbed/SideDrawerTabbed"
import { useGlobalStore } from "../../src/lib/hooks/useGlobalStore"
import { renderWithMantine } from "./renderWithMantine"
import { registerIcons } from "../../src/global/icons"

registerIcons()

let mobile = false
let tablet = false
let widescreen = false

vi.mock("../../src/lib/hooks/useIsMobile", () => ({ useIsMobile: () => mobile }))
vi.mock("../../src/lib/hooks/useIsTablet", () => ({ useIsTablet: () => tablet }))
vi.mock("../../src/lib/hooks/useIsWidescreen", () => ({ useIsWidescreen: () => widescreen }))

describe("SideDrawerTabbed", () => {
  const tabs = [
    {
      id: "preview",
      title: "Preview",
      content: <span>Document preview</span>,
      footer: { content: "Preview footer", subtle: true },
    },
    {
      id: "properties",
      title: "Properties",
      content: <span>Document properties</span>,
      footer: { content: "Properties footer" },
    },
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
        expandLabel="Expand document preview panel"
        mainTabControl={<button>Selection control</button>}
        onTabChange={onTabChange}
      />,
    )

    act(() => vi.runOnlyPendingTimers())
    const propertiesTab = screen.getByRole("tab", { name: "Properties" })
    expect(propertiesTab).toHaveAttribute("aria-selected", "false")
    fireEvent.click(propertiesTab)
    expect(onTabChange).toHaveBeenCalledOnce()
    expect(propertiesTab).toHaveAttribute("aria-selected", "true")
    expect(screen.getByRole("tabpanel", { name: "Properties" })).toHaveTextContent("Document properties")
    expect(screen.getByText("Document properties")).toBeInTheDocument()
    expect(screen.getByText("Properties footer")).toBeInTheDocument()

    expect(screen.getByRole("button", { name: "Expand document preview panel" })).toHaveAttribute("aria-expanded", "false")
    fireEvent.click(screen.getByRole("button", { name: "Expand document preview panel" }))
    act(() => vi.runOnlyPendingTimers())
    expect(screen.getByTestId("side-drawer-right-secondary")).toHaveTextContent("Document preview")

    const collapse = screen.getByRole("button", { name: "Collapse panel" })
    expect(collapse).toHaveAttribute("aria-expanded", "true")
    const collapseIcon = collapse.querySelector("svg")
    if (!collapseIcon) throw new Error("Expected a collapse icon")
    fireEvent.mouseEnter(collapseIcon)
    act(() => vi.runOnlyPendingTimers())
    expect(screen.getByRole("tooltip")).toHaveTextContent("Collapse")
    fireEvent.mouseLeave(collapseIcon)
    fireEvent.keyDown(collapse, { key: "Enter" })
    act(() => vi.runOnlyPendingTimers())
    expect(screen.getByTestId("side-drawer-right-primary")).toHaveTextContent("Document preview")
    expect(screen.getByRole("button", { name: "Expand document preview panel" })).toHaveAttribute("aria-expanded", "false")
  })

  it("pins, unpins, and delegates closing", () => {
    const onClose = vi.fn((close: () => void) => close())
    useGlobalStore.getState().setActiveLeftPanel("inspector")
    renderWithMantine(<SideDrawerTabbed name="inspector" location="left" tabs={tabs} pinnable onClose={onClose} />)

    fireEvent.click(screen.getByRole("button", { name: "Pin panel" }))
    expect(useGlobalStore.getState().pinnedPanel.left).toBe("inspector")
    const unpin = screen.getByRole("button", { name: "Unpin panel" })
    fireEvent.click(unpin)
    expect(useGlobalStore.getState().pinnedPanel.left).toBeUndefined()

    fireEvent.click(screen.getByRole("button", { name: "Close side drawer" }))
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
    expect(screen.queryByRole("button", { name: "Pin panel" })).not.toBeInTheDocument()
    expect(screen.getByLabelText("Expand panel")).toHaveStyle({ visibility: "hidden" })
  })
})
