import { MantineProvider } from "@mantine/core"
import { act, fireEvent, render, screen } from "@testing-library/react"
import { AnchorHTMLAttributes, ReactNode } from "react"
import { Sidebar } from "components/Sidebar/Sidebar"
import { useGlobalStore } from "../../src/lib/hooks/useGlobalStore"
import { FormpipeSidebarItem } from "../../src/global/types"

let mobile = false

vi.mock("../../src/lib/hooks/useIsMobile", () => ({ useIsMobile: () => mobile }))

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href?: string }
const Link = ({ href, children, onClick, ...props }: LinkProps) => (
  <a
    href={href}
    onClick={(event) => {
      event.preventDefault()
      onClick?.(event)
    }}
    {...props}>
    {children}
  </a>
)

const items: FormpipeSidebarItem[] = [
  { label: "Home", path: "/", icon: "house-chimney" },
  { label: "Reports", path: "/reports" },
  {
    label: "Teams",
    icon: "users",
    subItems: [
      { label: "Alpha", path: "/teams/alpha", icon: "user" },
      { label: "Beta", path: "/teams/beta" },
    ],
  },
  { label: "Account", path: "/account" },
]

const bottomLinkItem: FormpipeSidebarItem = { label: "Settings", path: "/settings", icon: "gears", subItems: [{ label: "Ignored", path: "/ignored" }] }

const renderSidebar = (activePath = "/reports", extra?: { bottomLinkItem?: FormpipeSidebarItem }) =>
  render(
    <MantineProvider env="test">
      <Sidebar items={items} activePath={activePath} LinkComponent={Link} linkPropName="href" {...extra} />
    </MantineProvider>,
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
    localStorage.clear()
    document.body.style.overflow = ""
    useGlobalStore.setState(useGlobalStore.getInitialState(), true)
  })

  it("renders collapsed links, marks matching routes, and opens a submenu popover", () => {
    renderSidebar("/application/reports", { bottomLinkItem })

    expect(screen.getByTestId("Reports-menu-item")).toHaveAttribute("data-active", "true")
    expect(screen.getByTestId("Home-menu-item")).toHaveAttribute("data-active", "false")
    expect(screen.getByTestId("Teams-menu-item").closest("a")).toHaveAttribute("href", "/teams/alpha")
    expect(screen.getByTestId("Settings-bottom-link-item")).toHaveAttribute("data-active", "false")

    fireEvent.mouseEnter(screen.getByTestId("Teams-menu-item"))
    expect(screen.getByTestId("Teams-popover-menu-dropdown")).toBeInTheDocument()
    expect(screen.getByTestId("Alpha-popover-menu-item")).toHaveAttribute("data-active", "false")

    fireEvent.click(screen.getByTestId("Alpha-popover-menu-item"))
    expect(screen.queryByTestId("Teams-popover-menu-dropdown")).not.toBeInTheDocument()
  })

  it("expands on desktop, displays nested routes, and persists collapse changes", () => {
    localStorage.setItem("formpipe-sidebar-expanded", "true")
    renderSidebar("/workspace/teams/alpha", { bottomLinkItem })

    expect(screen.getByTestId("Teams-menu-item")).toHaveAttribute("data-submenuheader", "true")
    expect(screen.getByTestId("Alpha-sub-menu-item")).toHaveAttribute("data-active", "true")
    expect(screen.getByTestId("Beta-sub-menu-item")).toHaveAttribute("data-active", "false")
    expect(screen.getByText("Settings")).toBeInTheDocument()

    fireEvent.mouseEnter(screen.getByTestId("Teams-menu-item"))
    fireEvent.mouseLeave(screen.getByTestId("Teams-menu-item"))
    fireEvent.click(screen.getByRole("button"))

    expect(localStorage.getItem("formpipe-sidebar-expanded")).toBe("false")
  })

  it("expands from the desktop control and handles an exact parent route", () => {
    renderSidebar("/account")

    expect(screen.getByTestId("Account-menu-item")).toHaveAttribute("data-active", "true")
    fireEvent.click(screen.getByRole("button"))

    expect(localStorage.getItem("formpipe-sidebar-expanded")).toBe("true")
    expect(screen.getByText("Reports")).toBeInTheDocument()
  })

  it("uses global expansion on mobile, locks scrolling, and closes when the route changes", () => {
    mobile = true
    const { rerender } = renderSidebar("/teams/beta", { bottomLinkItem })

    act(() => useGlobalStore.getState().setSidebarExpanded(true))
    expect(screen.getByText("Reports")).toBeInTheDocument()
    expect(screen.getByTestId("Teams-menu-item")).toHaveAttribute("data-submenuheader", "true")
    expect(screen.getByTestId("Settings-bottom-link-item")).toHaveAttribute("data-active", "false")
    expect(document.body.style.overflow).toBe("hidden")

    rerender(
      <MantineProvider env="test">
        <Sidebar items={items} activePath="/settings/profile" LinkComponent={Link} linkPropName="href" bottomLinkItem={bottomLinkItem} />
      </MantineProvider>,
    )

    expect(useGlobalStore.getState().sidebarExpanded).toBe(false)
    expect(document.body.style.overflow).toBe("")
    expect(screen.getByTestId("Settings-bottom-link-item")).toHaveAttribute("data-active", "true")
  })
})
