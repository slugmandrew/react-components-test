import { FC, PropsWithChildren } from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { Link } from "wouter"
import { Avatar, Group, TextInput } from "@mantine/core"
import { AppShell } from "lib/components/AppShell/AppShell"
import { PageHeader } from "../PageHeader/PageHeader"
import { Title } from "../Title/Title"
import { NotificationDrawer } from "../NotificationDrawer/NotificationDrawer"
import { ColorSchemeToggle } from "../ColorSchemeToggle/ColorSchemeToggle"
import { ActionIcon } from "../ActionIcon/ActionIcon"
import { Button } from "../Button/Button"
import { AccountDrawer } from "../../../pages/AccountDrawer"
import { Icon } from "../Icon/Icon"
import { FormpipeSidebarItem } from "../../../global/types"

/** Dummy page content */
const TestPage1: FC = () => <PageHeader title={<Title highlight={"Test"}>Test Page</Title>} leftSection={<TextInput leftSection={<Icon name={"magnifying-glass"}/>} placeholder={"Search..."}/>} rightSection={<Button>Test Button</Button>}/>

/** Example action icon buttons for header */
const MockHeaderActions: FC = () => <Group visibleFrom="xs" gap={20} pr={20}>
  <NotificationDrawer />
  <ColorSchemeToggle />
  <ActionIcon variant="subtle" icon="grid-round-2" onClick={() => {}} size="md" />
  <Avatar size="45px" radius="xl" />
  <AccountDrawer />
</Group>

/** Dummy sign in button */
const MockHeaderSignIn: FC = () => <Button>Sign In</Button>

/** Mock link component */
const MockLink: FC<{href: string} & PropsWithChildren> = (props) => <span>{props.children}</span>

/** Mock sidebar menu items */
const sidebarItems: FormpipeSidebarItem[] = [
  {
    label: 'Home',
    icon: <Icon name="house-chimney" />,
    Component: <Link href="/">Home</Link>,
  },
  {
    label: 'Profile',
    icon: <Icon name="user" />,
    Component: <MockLink href="/profile">Profile</MockLink>,
    subItems: [
      {
        label: 'Settings',
        icon: <Icon name="gears" />,
        Component: <MockLink href="/profile/settings">Settings</MockLink>,
      },
      {
        label: 'Logout',
        icon: <Icon name="sign-in" />,
        Component: <MockLink href="/logout">Logout</MockLink>,
      },
    ],
  },
  {
    label: 'Dashboard',
    icon: <Icon name="object-group" />,
    Component: <MockLink href="/dashboard">Dashboard</MockLink>,
  },
];

const meta = {
  title: "Formpipe/AppShell",
  component: AppShell,
  parameters: {
    layout: "center",
  },
  args: {
    appName: "Lasernet.shared-components",
    children: <TestPage1 />,
    sidebarItems: sidebarItems
  },
  argTypes: {
    appName: {
      control: { type: "text" },
      description: "Displayed app name in header",
      table: {
        type: { summary: "string" },
      },
    },
    headerRightSection: {
      control: { type: "select" },
      description: "Component to be rendered in right hand side of header",
      options: ["None", "MockHeaderActionIcons", "MockHeaderSignIn"],
      mapping: {
        None: undefined,
        MockHeaderActionIcons: <MockHeaderActions />,
        MockHeaderSignIn: <MockHeaderSignIn />,
      },
      table: {
        type: { summary: "ReactNode" },
      },
    },
    sidebarItems: {
      control: { type: "select" },
      description: "Sidebar items to be rendered",
      options: ["MenuItems", "MenuItemsWithSubMenus"],
      mapping: {
        MenuItems: sidebarItems,
        MenuItemsWithSubMenus: sidebarItems,
      },
      table: {
        type: { summary: "ReactNode" },
      },
    },
    children: {
      control: { type: "select" },
      options: ["None", "TestPage1"],
      mapping: {
        None: undefined,
        TestPage1: <TestPage1 />,
      },
      description: "The page content to be displayed within the App Shell",
      table: {
        type: { summary: "ReactNode" },
      },
    },
  },
} satisfies Meta<typeof AppShell>

export default meta
type Story = StoryObj<typeof AppShell>

/**
 * Default
 */
export const Default: Story = {}
