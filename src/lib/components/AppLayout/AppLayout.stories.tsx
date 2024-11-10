import { FC } from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { Avatar, Group, Text, TextInput, Tooltip } from "@mantine/core"
import { AppLayout } from "lib/components/AppLayout/AppLayout"
import { PageHeader } from "../PageHeader/PageHeader"
import { Title } from "../Title/Title"
import { NotificationDrawer } from "../NotificationDrawer/NotificationDrawer"
import { ColorSchemeToggle } from "../ColorSchemeToggle/ColorSchemeToggle"
import { ActionIcon } from "../ActionIcon/ActionIcon"
import { Button } from "../Button/Button"
import { AccountDrawer } from "../../../pages/AccountDrawer"
import { Icon } from "../Icon/Icon"
import { Header } from "../Header/Header"
import { Sidebar } from "../Sidebar/Sidebar"
import { sidebarNavItems } from "../../../storybook/mixins"
import { MockLink, mockLinkPropName, MockLinkProps, MockRouterProvider, useMockRouter } from "../../../storybook/mocks"

/** Mock action icon buttons for header */
const MockHeaderActions: FC = () =>
  <Group gap={20} pr={20}>
    <NotificationDrawer />
    <Tooltip label={"Theme Mode"}>
      <div>
        <ColorSchemeToggle />
      </div>
    </Tooltip>
    <ActionIcon variant="subtle" icon="grid-round-2" onClick={() => {}} size="md" />
    <Avatar size="45px" radius="xl" />
    <AccountDrawer />
  </Group>

/** Mock sign in button for header */
const MockHeaderSignIn: FC = () => <Button>Sign In</Button>

/** Mock footer */
const MockFooter: FC = () =>
  <Group h={"100%"} px={40} style={{alignContent: "center"}}>
    <Text size={"xs"}>Test footer | software version: X.XX.XX</Text>
  </Group>

/** Mock page content */
const MockPage: FC = () => {
  const { activePath}= useMockRouter()
  const pageTitle = activePath.split('/').pop()?.replace('-', " ") ?? ""
  return (
    <PageHeader
      title={<Title highlight={pageTitle.split(" ")[0] ?? ""}>{pageTitle.charAt(0).toUpperCase() + pageTitle.slice(1)}</Title>}
      leftSection={<TextInput leftSection={<Icon name={"magnifying-glass"}/>} placeholder={"Search..."}/>}
      rightSection={<Button>Test Button</Button>}
    />
  )
}

const meta = {
  title: "Formpipe/AppLayout",
  component: AppLayout,
  parameters: {
    layout: "center",
  },
  args: {
    header: "MockHeaderActionIcons",
    sidebar: "MockSidebar",
    footer: "MockFooter",
    children: "MockPage"
  },
  argTypes: {
    header: {
      control: { type: "select" },
      description: "Header component to be rendered",
      options: ["MockHeaderActionIcons", "MockHeaderSignIn"],
      mapping: {
        MockHeaderActionIcons: <Header title={"Formpipe.components"} rightSection={<MockHeaderActions />} />,
        MockHeaderSignIn: <Header title={"Formpipe.components"} rightSection={<MockHeaderSignIn />} />,
      },
      table: {
        type: { summary: "ReactNode" },
      },
    },
    sidebar: {
      control: { type: "select" },
      description: "Sidebar component to be rendered",
      options: ["None", "MockSidebar"],
      mapping: {
        None: undefined,
        MockSidebar: <Sidebar<MockLinkProps> LinkComponent={MockLink} linkPropName={mockLinkPropName} activePath={"/home"} items={sidebarNavItems} />,
      },
      table: {
        type: { summary: "ReactNode" },
      },
    },
    footer: {
      control: { type: "select" },
      description: "Footer component to be rendered",
      options: ["None", "MockFooter"],
      mapping: {
        None: undefined,
        MockFooter: <MockFooter />,
      },
      table: {
        type: { summary: "ReactNode" },
      },
    },
    children: {
      control: { type: "select" },
      options: ["None", "MockPage"],
      mapping: {
        None: undefined,
        MockPage: <MockPage />,
      },
      description: "The page content to be displayed within the App Shell",
      table: {
        type: { summary: "ReactNode" },
      },
    },
  },
  decorators: [
    (Story) => {
      return (
        <MockRouterProvider activePath={"/home"}>
          <Story />
        </MockRouterProvider>
      )
    },
  ],
} satisfies Meta<typeof AppLayout>

export default meta
type Story = StoryObj<typeof AppLayout>

/**
 * All Elements
 */
export const AllElements: Story = {
  args: {
    header: "MockHeaderActionIcons",
    sidebar: "MockSidebar",
    footer: "MockFooter",
    children: "MockPage"
  },
  decorators: [
    (Story, ctx) => {
      const { activePath } = useMockRouter()
      return <Story args={{ ...ctx.args, sidebar: ctx.args.sidebar ? <Sidebar LinkComponent={MockLink} linkPropName={mockLinkPropName} activePath={activePath} items={sidebarNavItems} /> : null }} />
    }
  ]
}

/**
 * Header Only
 */
export const HeaderOnly: Story = {
  args: {
    sidebar: "None",
    footer: "None",
    header: "MockHeaderSignIn",
    children: "MockPage"
  },
  decorators: [
    (Story, ctx) => {
      const { activePath } = useMockRouter()
      return <Story args={{ ...ctx.args, sidebar: ctx.args.sidebar ? <Sidebar LinkComponent={MockLink} linkPropName={mockLinkPropName} activePath={activePath} items={sidebarNavItems} /> : null }} />
    }
  ],
}

/**
 * Header And Sidebar
 */
export const HeaderAndSidebar: Story = {
  args: {
    sidebar: "MockSidebar",
    footer: "None",
    header: "MockHeaderActionIcons",
    children: "MockPage"
  },
  decorators: [
    (Story, ctx) => {
      const { activePath } = useMockRouter()
      return <Story args={{ ...ctx.args, sidebar: ctx.args.sidebar ? <Sidebar LinkComponent={MockLink} linkPropName={mockLinkPropName} activePath={activePath} items={sidebarNavItems} /> : null }} />
    }
  ],
}

/**
 * Header And Footer
 */
export const HeaderAndFooter: Story = {
  args: {
    sidebar: "None",
    footer: "MockFooter",
    header: "MockHeaderSignIn",
    children: "MockPage"
  },
  decorators: [
    (Story, ctx) => {
      const { activePath } = useMockRouter()
      return <Story args={{ ...ctx.args, sidebar: ctx.args.sidebar ? <Sidebar LinkComponent={MockLink} linkPropName={mockLinkPropName} activePath={activePath} items={sidebarNavItems} /> : null }} />
    }
  ],
}
