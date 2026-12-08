import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, waitFor, within } from "storybook/test"
import { Box } from "@mantine/core"
import { Sidebar } from "./Sidebar"
import { sidebarNavItems } from "../../../storybook/mixins"
import { mockBottomLinkItem, MockLink, mockLinkPropName, MockLinkProps, MockRouterProvider, useMockRouter } from "../../../storybook/mocks"

const meta = {
  title: "Lasernet/Sidebar",
  component: Sidebar,
  args: {
    items: sidebarNavItems.slice(0, 5),
    LinkComponent: MockLink,
    linkPropName: mockLinkPropName,
    activePath: "/home",
    bottomLinkItem: mockBottomLinkItem,
  },
  argTypes: {
    items: {
      control: { type: "select" },
      description: "Sidebar items to be rendered",
      options: ["MenuItems", "MenuItemsWithSubMenus", "LongMenuItemsList"],
      mapping: {
        MenuItems: sidebarNavItems.slice(0, 5),
        MenuItemsWithSubMenus: sidebarNavItems.slice(5, 10),
        LongMenuItemsList: sidebarNavItems,
      },
      table: {
        type: { summary: "FormpipeSidebarItem[]" },
        category: "Customisable",
      },
    },
    activePath: {
      description: "Active path string, used for indicating the currently active nav item",
      table: {
        category: "Customisable",
      },
    },
    LinkComponent: {
      control: false, // Disable control for LinkComponent as it's defined automatically by the passed component
      description:
        'Implementation specific component to be used as Link component for nav items, i.e. Next.js Router\'s "Link" component, or React Router\'s "Link" component',
      table: {
        category: "Implementation Specific",
      },
    },
    linkPropName: {
      control: false, // Disable control for linkNameProp as it's tied to the passed LinkComponent's "path" prop name
      description:
        'Implementation specific Link component\'s "path" prop name, i.e. Next.js Router\'s "Link" component uses "href", whereas, React Router\'s "Link" component uses "to"',
      table: {
        category: "Implementation Specific",
      },
    },
    bottomLinkItem: {
      control: { type: "select" },
      description: 'Bottom link item to be rendered at bottom of sidebar, intended to be used for items such as "System Settings"',
      options: ["None", "MockBottomLinkItem"],
      mapping: {
        None: undefined,
        MockBottomLinkItem: mockBottomLinkItem,
      },
      table: {
        type: { summary: "FormpipeSidebarItem" },
        category: "Customisable",
      },
    },
  },
  beforeEach: () => {
    localStorage.removeItem("formpipe-sidebar-expanded")
    return () => localStorage.removeItem("formpipe-sidebar-expanded")
  },
  render: (args) => {
    const { activePath } = useMockRouter()
    return <Sidebar {...args} activePath={activePath} />
  },
  decorators: [
    (Story, ctx) => (
      <Box h={700} w={300}>
        <MockRouterProvider activePath={ctx.args.activePath}>
          <Story />
        </MockRouterProvider>
      </Box>
    ),
  ],
} satisfies Meta<typeof Sidebar<MockLinkProps>>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Expanded: Story = {
  beforeEach: () => {
    localStorage.setItem("formpipe-sidebar-expanded", "true")
    return () => localStorage.removeItem("formpipe-sidebar-expanded")
  },
  args: { activePath: "/invoices/settings" },
}

export const WithMenuScroll: Story = {
  // Keep this example constrained so it exercises scrolling at the theme's default item size.
  decorators: [
    (Story) => (
      <Box h={400}>
        <Story />
      </Box>
    ),
  ],
  args: { items: sidebarNavItems, bottomLinkItem: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Expand sidebar" }))
    await userEvent.click(canvas.getByRole("link", { name: "Invoices" }))
    await waitFor(() => expect(canvas.getByRole("link", { name: "Invoice Settings" })).toBeVisible())
    await userEvent.click(canvas.getByRole("link", { name: "Profile" }))
    const profile = await canvas.findByRole("link", { name: "Profile Settings" })
    await userEvent.click(profile)
    await expect(profile).toHaveAttribute("aria-current", "page")
    const viewport = canvas.getByTestId("navigation-menu").querySelector(".mantine-ScrollArea-viewport")
    if (!viewport) throw new Error("Expected viewport to exist")
    await waitFor(() => expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight))
  },
}

export const WithSubMenu: Story = {
  args: { bottomLinkItem: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const item = canvas.getByRole("link", { name: "Profile" })
    const home = canvas.getByRole("link", { name: "Home" })
    home.focus()
    await userEvent.hover(item)
    const dropdown = await body.findByTestId("Profile-popover-menu-dropdown")
    await waitFor(() => {
      expect(dropdown).toBeVisible()
      expect(dropdown.getBoundingClientRect().left).toBeGreaterThanOrEqual(item.getBoundingClientRect().right)
    })
    await userEvent.hover(dropdown)
    await expect(dropdown).toBeVisible()
    await expect(home).toHaveFocus()
    await userEvent.click(body.getByRole("menuitem", { name: "Profile Settings" }))
    await waitFor(() => expect(body.queryByRole("menu")).not.toBeInTheDocument())
    await expect(item).toHaveAttribute("data-active", "true")
    await userEvent.click(canvas.getByRole("button", { name: "Expand sidebar" }))
    await expect(canvas.getByRole("link", { name: "Profile Settings" })).toBeVisible()
    await userEvent.hover(canvas.getByRole("link", { name: "Profile" }))
    await expect(body.queryByRole("menu")).not.toBeInTheDocument()
  },
}

export const KeyboardNavigation: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const home = canvas.getByRole("link", { name: "Home" })
    const invoices = canvas.getByRole("link", { name: "Invoices" })
    invoices.focus()
    await userEvent.keyboard("{ArrowRight}")
    const child = await body.findByRole("menuitem", { name: "Invoice Settings" })
    await waitFor(() => expect(child).toHaveFocus())
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(body.queryByRole("menu")).not.toBeInTheDocument())
    await waitFor(() => expect(invoices).toHaveFocus())
    const profile = canvas.getByRole("link", { name: "Profile" })
    profile.focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(body.getByRole("menuitem", { name: "Profile Settings" })).toHaveFocus())
    await expect(profile).toHaveAttribute("aria-expanded", "true")
    await expect(profile).toHaveAttribute("data-active", "true")
    await expect(home).toHaveAttribute("aria-current", "page")
  },
}

export const SpaceActivatesLeafParentLink: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const environments = canvas.getByRole("link", { name: "Manage Environments" })
    environments.focus()
    await userEvent.keyboard(" ")
    await waitFor(() => expect(environments).toHaveAttribute("aria-current", "page"))
  },
}

export const SpaceDisclosesParentWithChildren: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const home = canvas.getByRole("link", { name: "Home" })
    const invoices = canvas.getByRole("link", { name: "Invoices" })
    invoices.focus()
    await userEvent.keyboard(" ")
    await waitFor(() => expect(body.getByRole("menuitem", { name: "Invoice Settings" })).toHaveFocus())
    await expect(home).toHaveAttribute("aria-current", "page")
    await expect(invoices).not.toHaveAttribute("aria-current")
  },
}

export const SpaceActivatesMenuItemLink: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const profile = canvas.getByRole("link", { name: "Profile" })
    profile.focus()
    await userEvent.keyboard("{ArrowRight}")
    const settings = await body.findByRole("menuitem", { name: "Profile Settings" })
    await waitFor(() => expect(settings).toHaveFocus())
    await userEvent.keyboard(" ")
    await waitFor(() => expect(body.queryByRole("menu")).not.toBeInTheDocument())
    await userEvent.click(canvas.getByRole("button", { name: "Expand sidebar" }))
    await expect(await canvas.findByRole("link", { name: "Profile Settings" })).toHaveAttribute("aria-current", "page")
  },
}

export const ExpandedCategories: Story = {
  ...Expanded,
  args: { activePath: "/home" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const invoices = canvas.getByRole("link", { name: "Invoices" })
    await userEvent.click(invoices)
    await expect(invoices).toHaveAttribute("aria-expanded", "true")
    await waitFor(() => expect(canvas.getByRole("link", { name: "Invoice Settings" })).toBeVisible())
    await expect(invoices).toHaveAttribute("aria-current", "page")
    invoices.focus()
    await userEvent.keyboard("{Enter}")
    await expect(invoices).toHaveAttribute("aria-expanded", "false")
    await waitFor(() => expect(canvas.queryByRole("link", { name: "Invoice Settings" })).not.toBeInTheDocument())
  },
}

export const SubMenuItemActive: Story = { args: { activePath: "/logout", bottomLinkItem: undefined } }
export const WithBottomLinkPath: Story = { args: { activePath: "/system-settings" } }

/** Tab order must follow the visual navigation order, including floating sub-items. */
export const TabNavigation: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const home = canvas.getByRole("link", { name: "Home" })
    const profile = canvas.getByRole("link", { name: "Profile" })
    home.focus()
    await userEvent.tab()
    await expect(profile).toHaveFocus()
    await userEvent.keyboard(" ")
    const settings = await body.findByRole("menuitem", { name: "Profile Settings" })
    const logout = body.getByRole("menuitem", { name: "Logout" })
    await waitFor(() => expect(settings).toHaveFocus())
    await expect(home).toHaveAttribute("aria-current", "page")
    await userEvent.tab()
    await expect(logout).toHaveFocus()
    await userEvent.tab({ shift: true })
    await expect(settings).toHaveFocus()
    await userEvent.tab({ shift: true })
    await expect(profile).toHaveFocus()
    await userEvent.tab()
    await expect(settings).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(logout).toHaveFocus()
    await userEvent.tab()
    await expect(canvas.getByRole("link", { name: "Manage Environments" })).toHaveFocus()
    await waitFor(() => expect(body.queryByRole("menu")).not.toBeInTheDocument())
    await userEvent.tab()
    await expect(canvas.getByRole("link", { name: "Invoices" })).toHaveFocus()
    await userEvent.tab()
    await expect(canvas.getByRole("link", { name: "All Users" })).toHaveFocus()
    await userEvent.tab()
    await expect(canvas.getByRole("link", { name: "System Settings" })).toHaveFocus()
    await userEvent.tab()
    await expect(canvas.getByRole("button", { name: "Expand sidebar" })).toHaveFocus()
    await userEvent.tab()
    await expect(canvas.getByRole("button", { name: "Expand sidebar" })).not.toHaveFocus()
  },
}

export const ExpandedKeyboardNavigation: Story = {
  ...Expanded,
  args: { activePath: "/home" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const home = canvas.getByRole("link", { name: "Home" })
    const profile = canvas.getByRole("link", { name: "Profile" })
    home.focus()
    await userEvent.tab()
    await expect(profile).toHaveFocus()
    await userEvent.keyboard(" ")
    await expect(profile).toHaveAttribute("aria-expanded", "true")
    const settings = await canvas.findByRole("link", { name: "Profile Settings" })
    await userEvent.tab()
    await expect(settings).toHaveFocus()
    await userEvent.tab()
    await expect(canvas.getByRole("link", { name: "Logout" })).toHaveFocus()
    await userEvent.tab({ shift: true })
    await expect(settings).toHaveFocus()
    await userEvent.keyboard("{Escape}")
    await expect(profile).toHaveFocus()
    await waitFor(() => expect(canvas.queryByRole("link", { name: "Profile Settings" })).not.toBeInTheDocument())
    await userEvent.tab()
    await expect(canvas.getByRole("link", { name: "Manage Environments" })).toHaveFocus()
    await userEvent.tab()
    const invoices = canvas.getByRole("link", { name: "Invoices" })
    await expect(invoices).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(invoices).toHaveAttribute("aria-expanded", "true")
    await waitFor(() => expect(canvas.getByRole("link", { name: "Invoice Settings" })).toBeVisible())
    await userEvent.keyboard("{ArrowLeft}")
    await expect(invoices).toHaveAttribute("aria-expanded", "false")
    await expect(home).toHaveAttribute("aria-current", "page")
  },
}

/** Rapid rail switching must remove the previous panel without waiting for its close timer. */
export const InstantMenuSwitching: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const profile = canvas.getByRole("link", { name: "Profile" })
    const invoices = canvas.getByRole("link", { name: "Invoices" })
    let previousPanel: HTMLElement | null = null
    for (const target of [profile, invoices, profile, invoices]) {
      await userEvent.hover(target)
      if (previousPanel) expect(previousPanel).not.toBeInTheDocument()
      const label = target.getAttribute("aria-label")
      await waitFor(() => expect(canvas.getByTestId(`${label}-popover-menu-dropdown`)).toBeVisible())
      previousPanel = canvas.getByTestId(`${label}-popover-menu-dropdown`)
      expect(canvasElement.querySelectorAll('[data-testid$="-popover-menu-dropdown"]')).toHaveLength(1)
    }
    const dropdown = canvas.getByTestId("Invoices-popover-menu-dropdown")
    await userEvent.hover(dropdown)
    // Let the previous menu's delayed mouse-leave callback run.
    await new Promise((resolve) => setTimeout(resolve, 150))
    expect(dropdown).toBeVisible()
    expect(canvasElement.querySelectorAll('[data-testid$="-popover-menu-dropdown"]')).toHaveLength(1)
    await userEvent.hover(canvas.getByRole("link", { name: "Home" }))
    expect(canvasElement.querySelectorAll('[data-testid$="-popover-menu-dropdown"]')).toHaveLength(0)
    await userEvent.hover(profile)
    await userEvent.hover(canvas.getByRole("link", { name: "System Settings" }))
    expect(canvas.queryByRole("menu")).not.toBeInTheDocument()
  },
}

/** Leaving a submenu normally keeps its exit transition, unlike switching rail buttons. */
export const MenuLeaveTransition: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.hover(canvas.getByRole("link", { name: "Profile" }))
    const dropdown = await canvas.findByTestId("Profile-popover-menu-dropdown")
    await waitFor(() => expect(dropdown).toBeVisible())
    await userEvent.hover(dropdown)
    await waitFor(() => expect(getComputedStyle(dropdown).opacity).toBe("1"))
    await userEvent.unhover(dropdown)
    await waitFor(() => expect(dropdown).toHaveAttribute("inert"))
    // Once closing has begun, the panel should still exist for its normal fade.
    expect(dropdown).toBeInTheDocument()
    await waitFor(() => expect(dropdown).not.toBeInTheDocument())
  },
}
