import type { Meta, StoryObj } from "@storybook/react"
import { Link as WouterLink, LinkProps as WouterLinkProps } from "wouter"
import { Sidebar } from "./Sidebar"
import { sidebarNavItems } from "../../../storybook/mixins"

const meta = {
  title: "Formpipe/Sidebar",
  component: Sidebar,
  tags: ['autodocs'],
  args: {
    items: sidebarNavItems.slice(0, 5),
    LinkComponent: WouterLink,
    linkPropName: "to",
    activePath: "/home"
  },
  argTypes: {
    items: {
      control: { type: "select" },
      description: "Sidebar items to be rendered",
      options: ["MenuItems", "MenuItemsWithSubMenus", "LongMenuItemsList"],
      mapping: {
        MenuItems: sidebarNavItems.slice(0, 5),
        MenuItemsWithSubMenus: sidebarNavItems.slice(5, 10),
        LongMenuItemsList: sidebarNavItems
      },
      table: {
        type: { summary: "FormpipeSidebarItem[]" },
      },
    },
    activePath: {
      control: { type: "select" },
      description: "Active path string, used for indicating the currently active nav item",
      options: ["Home", "ProfileSettings", "ProfileLogout", "AllUsers", "ManageUsers", "SecurityRoles"],
      mapping: {
        Home: "/home",
        ProfileSettings: "/profile/settings",
        ProfileLogout: "/logout",
        AllUsers: "/all-users",
        ManageUsers: "/manage-users",
        SecurityRoles: "/security-roles"
      },
    },
    LinkComponent: {
      control: false, // Disable control for LinkComponent as it's defined by imported component
      description: "Implementation specific component to be used as Link component for nav items, i.e. Next.js Router's \"Link\" component, or React Router's \"Link\" component",
    },
    linkPropName: {
      control: false, // Disable control for linkNameProp as it's defined by imported LinkComponent
      description: "Implementation specific Link component's \"path\" prop name, i.e. Next.js Router's \"Link\" component uses \"href\", whereas, React Router's \"Link\" component uses \"to\"",
    },
  },
} satisfies Meta<typeof Sidebar<WouterLinkProps>>

export default meta
type Story = StoryObj<typeof Sidebar<WouterLinkProps>>

/**
 * Default
 */
export const Default: Story = {
  args: {
    items: sidebarNavItems.slice(0, 5),
    LinkComponent: WouterLink,
    linkPropName: "to",
    activePath: "/home"
  }
}

/**
 * WithMenuScroll
 */
export const WithMenuScroll: Story = {
  args: {
    items: sidebarNavItems,
    LinkComponent: WouterLink,
    linkPropName: "to",
    activePath: "/home"
  }
}
