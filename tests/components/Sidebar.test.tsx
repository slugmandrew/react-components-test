import { MantineProvider } from "@mantine/core"
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { AnchorHTMLAttributes } from "react"
import { Sidebar } from "components/Sidebar/Sidebar"
import { useGlobalStore } from "../../src/lib/hooks/useGlobalStore"
import { FormpipeSidebarItem } from "../../src/global/types"

let mobile = false
vi.mock("../../src/lib/hooks/useIsMobile", () => ({ useIsMobile: () => mobile }))

const navigate = vi.fn()
type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement>
const Link = ({ href, children, onClick, ...props }: LinkProps) => (
  <a
    href={href}
    {...props}
    onClick={(event) => {
      onClick?.(event)
      if (!event.defaultPrevented) navigate(href)
      event.preventDefault()
    }}>
    {children}
  </a>
)

const items: FormpipeSidebarItem[] = [
  { label: "Home", path: "/", icon: "house-chimney" },
  { label: "Reports", path: "/reports" },
  {
    label: "Teams",
    path: "/teams",
    icon: "users",
    subItems: [
      { label: "Alpha", path: "/teams/alpha", icon: "user" },
      { label: "Beta", path: "/teams/beta" },
    ],
  },
  { label: "Account", subItems: [{ label: "Profile", path: "/profile" }] },
]
const bottomLinkItem: FormpipeSidebarItem = { label: "Settings", path: "/settings", icon: "gears", subItems: [{ label: "Ignored", path: "/ignored" }] }
const sidebar = (activePath = "/reports") => (
  <MantineProvider env="test">
    <Sidebar items={items} activePath={activePath} LinkComponent={Link} linkPropName="href" bottomLinkItem={bottomLinkItem} />
  </MantineProvider>
)

describe("Sidebar", () => {
  beforeAll(() => {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  })
  beforeEach(() => {
    mobile = false
    navigate.mockClear()
    localStorage.clear()
    document.body.style.overflow = ""
    useGlobalStore.setState(useGlobalStore.getInitialState(), true)
  })

  it("preserves router links and opens collapsed sub-items on hover", async () => {
    render(sidebar("/application/reports"))
    expect(screen.getByRole("link", { name: "Reports" })).toHaveAttribute("aria-current", "page")
    expect(screen.getByTestId("Home-menu-item")).not.toHaveAttribute("data-active")
    expect(screen.getByRole("link", { name: "Teams" })).toHaveAttribute("href", "/teams")
    const account = screen.getByRole("link", { name: "Account" })
    expect(account).toHaveAttribute("href", "/profile")
    fireEvent.click(account)
    expect(navigate).toHaveBeenLastCalledWith("/profile")
    fireEvent.mouseEnter(screen.getByTestId("Teams-menu-item"))
    expect(await screen.findByTestId("Teams-popover-menu-dropdown")).toBeInTheDocument()
    fireEvent.click(screen.getByTestId("Alpha-popover-menu-item"))
    expect(navigate).toHaveBeenLastCalledWith("/teams/alpha")
    await waitFor(() => expect(screen.queryByTestId("Teams-popover-menu-dropdown")).not.toBeInTheDocument())
    expect(screen.queryByText("Ignored")).not.toBeInTheDocument()
  })

  it("navigates to the category overview and opens its children from the same row", async () => {
    localStorage.setItem("formpipe-sidebar-expanded", "true")
    render(sidebar())
    const section = screen.getByRole("link", { name: "Teams" })
    expect(section).toHaveAttribute("aria-expanded", "false")
    fireEvent.click(section)
    expect(section).toHaveAttribute("aria-expanded", "true")
    expect(await screen.findByRole("link", { name: "Alpha" })).toHaveAttribute("href", "/teams/alpha")
    expect(navigate).toHaveBeenLastCalledWith("/teams")
    fireEvent.mouseEnter(section)
    expect(screen.queryByTestId("Teams-popover-menu-dropdown")).not.toBeInTheDocument()
    fireEvent.click(section)
    expect(section).toHaveAttribute("aria-expanded", "false")
  })

  it("opens the active branch and follows external route changes", () => {
    localStorage.setItem("formpipe-sidebar-expanded", "true")
    const { rerender } = render(sidebar("/workspace/teams/alpha"))
    expect(screen.getByRole("link", { name: "Teams" })).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByTestId("Alpha-sub-menu-item")).toHaveAttribute("aria-current", "page")
    expect(screen.getByTestId("Beta-sub-menu-item")).not.toHaveAttribute("data-active")
    fireEvent.click(screen.getByRole("link", { name: "Teams" }))
    rerender(sidebar("/workspace/teams/beta"))
    expect(screen.getByRole("link", { name: "Teams" })).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByTestId("Beta-sub-menu-item")).toHaveAttribute("aria-current", "page")
  })

  it("navigates pathless categories to their first child and persists the desktop mode", async () => {
    render(sidebar())
    fireEvent.click(screen.getByRole("button", { name: "Expand sidebar" }))
    expect(localStorage.getItem("formpipe-sidebar-expanded")).toBe("true")
    fireEvent.click(screen.getByRole("link", { name: "Account" }))
    expect(await screen.findByRole("link", { name: "Profile" })).toBeInTheDocument()
    expect(navigate).toHaveBeenLastCalledWith("/profile")
    fireEvent.click(screen.getByRole("button", { name: "Collapse sidebar" }))
    expect(localStorage.getItem("formpipe-sidebar-expanded")).toBe("false")
  })

  it("supports opening collapsed category menus from the keyboard without navigating", async () => {
    render(sidebar())
    const category = screen.getByRole("link", { name: "Teams" })
    fireEvent.keyDown(category, { key: "ArrowRight" })
    expect(await screen.findByRole("menu")).toBeInTheDocument()
    expect(navigate).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("menuitem", { name: "Beta" }))
    expect(navigate).toHaveBeenCalledWith("/teams/beta")
  })

  it.each([
    ["Enter", "Enter"],
    ["Space", " "],
  ])("opens a pathless category with %s instead of navigating to its first child", async (_label, key) => {
    render(sidebar())
    const category = screen.getByRole("link", { name: "Account" })
    fireEvent.keyDown(category, { key })
    expect(await screen.findByRole("menuitem", { name: "Profile" })).toHaveFocus()
    expect(category).toHaveAttribute("data-active", "true")
    expect(navigate).not.toHaveBeenCalled()
  })

  it.each([
    ["Enter", "Enter"],
    ["Space", " "],
  ])("toggles an expanded pathless category with %s without navigating", async (_label, key) => {
    localStorage.setItem("formpipe-sidebar-expanded", "true")
    render(sidebar())
    const category = screen.getByRole("link", { name: "Account" })
    fireEvent.keyDown(category, { key })
    expect(category).toHaveAttribute("aria-expanded", "true")
    expect(category).toHaveAttribute("data-active", "true")
    expect(await screen.findByRole("link", { name: "Profile" })).toBeVisible()
    expect(navigate).not.toHaveBeenCalled()
  })

  it("only highlights the most recently opened expanded category", () => {
    localStorage.setItem("formpipe-sidebar-expanded", "true")
    const { rerender } = render(sidebar())
    const teams = screen.getByRole("link", { name: "Teams" })
    const account = screen.getByRole("link", { name: "Account" })

    fireEvent.keyDown(teams, { key: "Enter" })
    expect(teams).toHaveAttribute("aria-expanded", "true")
    expect(teams).toHaveAttribute("data-active", "true")

    fireEvent.keyDown(account, { key: "Enter" })
    expect(account).toHaveAttribute("data-active", "true")
    expect(teams).toHaveAttribute("aria-expanded", "true")
    expect(teams).not.toHaveAttribute("data-active")

    rerender(sidebar("/workspace/teams/alpha"))
    expect(teams).toHaveAttribute("data-active", "true")
    expect(account).toHaveAttribute("aria-expanded", "true")
    expect(account).not.toHaveAttribute("data-active")
  })

  it("does not mark partial route names as active", () => {
    render(sidebar("/teams/alpha-extra"))
    expect(screen.getByTestId("Teams-menu-item")).not.toHaveAttribute("data-active")
  })

  it("locks mobile scrolling and closes on navigation, including the current route", () => {
    mobile = true
    const { rerender } = render(sidebar("/teams/beta"))
    act(() => useGlobalStore.getState().setSidebarExpanded(true))
    expect(document.body.style.overflow).toBe("hidden")
    expect(screen.getByRole("link", { name: "Beta" })).toBeInTheDocument()
    fireEvent.click(screen.getByRole("link", { name: "Beta" }))
    expect(useGlobalStore.getState().sidebarExpanded).toBe(false)
    expect(document.body.style.overflow).toBe("")
    act(() => useGlobalStore.getState().setSidebarExpanded(true))
    rerender(sidebar("/settings/profile"))
    expect(useGlobalStore.getState().sidebarExpanded).toBe(false)
    expect(screen.getByTestId("Settings-bottom-link-item")).toHaveAttribute("data-active")
  })
})
