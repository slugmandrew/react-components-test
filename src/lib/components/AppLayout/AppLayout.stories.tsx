import { FC } from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { Group, List, Stack, Text, TextInput } from "@mantine/core"
import { AppLayout } from "lib/components/AppLayout/AppLayout"
import { PageHeader } from "../PageHeader/PageHeader"
import { Title } from "../Title/Title"
import { Button } from "../Button/Button"
import { Icon } from "../Icon/Icon"
import { Header } from "../Header/Header"
import { Sidebar } from "../Sidebar/Sidebar"
import { sidebarNavItems } from "../../../storybook/mixins"
import {
  mockBottomLinkItem,
  MockBreadcrumbs,
  MockHeaderActions,
  MockHeaderSignIn,
  MockLink,
  mockLinkPropName,
  MockLinkProps,
  MockRouterProvider,
  useMockRouter,
} from "../../../storybook/mocks"
import MockLogoLightMode from "../../../storybook/assets/autoform-dm-symbol.svg"
import MockLogoDarkMode from "../../../storybook/assets/autoform-dm-symbol-white.svg"

/** Mock footer */
const MockFooter: FC = () => (
  <Group h={"100%"} px={40} style={{ alignContent: "center" }}>
    <Text size={"xs"}>Test footer | software version: X.XX.XX</Text>
  </Group>
)

/** Mock page content */
const MockPage: FC = () => {
  const { activePath } = useMockRouter()
  const pageTitle = activePath.split("/").pop()?.replace("-", " ") ?? ""
  return (
    <Stack>
      <PageHeader
        title={<Title highlight={1}>{pageTitle.charAt(0).toUpperCase() + pageTitle.slice(1)}</Title>}
        leftSection={[
          <TextInput leftSection={<Icon name={"magnifying-glass"} />} placeholder={"Search..."} />,
          <Button size={"sm"} variant={"subtle"}>
            Edit
          </Button>,
        ]}
        rightSection={[
          <Button size={"sm"} variant={"outline"}>
            Another Button
          </Button>,
          <Button size={"sm"} variant={"outline"}>
            And Another Button
          </Button>,
          <Button size={"sm"}>Main Button</Button>,
        ]}
      />
      <List>
        <List.Item>Content goes here</List.Item>
        <List.Item>Content goes here</List.Item>
        <List.Item>Content goes here</List.Item>
        <List.Item>Content goes here</List.Item>
        <List.Item>Content goes here</List.Item>
        <List.Item>Content goes here</List.Item>
        <List.Item>Content goes here</List.Item>
        <List.Item>Content goes here</List.Item>
        <List.Item>Content goes here</List.Item>
        <List.Item>Content goes here</List.Item>
        <List.Item>Content goes here</List.Item>
        <List.Item>Content goes here</List.Item>
        <List.Item>Content goes here</List.Item>
        <List.Item>Content goes here</List.Item>
        <List.Item>Content goes here</List.Item>
        <List.Item>Content goes here</List.Item>
        <List.Item>Content goes here</List.Item>
        <List.Item>Content goes here</List.Item>
        <List.Item>Content goes here</List.Item>
        <List.Item>Content goes here</List.Item>
        <List.Item>Content goes here</List.Item>
      </List>
    </Stack>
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
    children: "MockPage",
  },
  argTypes: {
    header: {
      control: { type: "select" },
      description: "Header component to be rendered",
      options: ["MockHeaderActionIcons", "MockHeaderSignIn"],
      mapping: {
        MockHeaderActionIcons: (
          <Header<MockLinkProps>
            LinkComponent={MockLink}
            linkPropName={mockLinkPropName}
            logoLinkPath={"/home"}
            logoLightModeSrc={MockLogoLightMode}
            logoDarkModeSrc={MockLogoDarkMode}
            leftSection={<MockBreadcrumbs />}
            rightSection={<MockHeaderActions />}
          />
        ),
        MockHeaderSignIn: (
          <Header<MockLinkProps>
            LinkComponent={MockLink}
            linkPropName={mockLinkPropName}
            logoLinkPath={"/home"}
            logoLightModeSrc={MockLogoLightMode}
            logoDarkModeSrc={MockLogoDarkMode}
            rightSection={<MockHeaderSignIn />}
          />
        ),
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
        MockSidebar: (
          <Sidebar<MockLinkProps>
            LinkComponent={MockLink}
            linkPropName={mockLinkPropName}
            activePath={"/home"}
            items={sidebarNavItems}
            bottomLinkItem={mockBottomLinkItem}
          />
        ),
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
    children: "MockPage",
  },
  decorators: [
    (Story, ctx) => {
      const { activePath } = useMockRouter()
      return (
        <Story
          args={{
            ...ctx.args,
            sidebar: ctx.args.sidebar ? (
              <Sidebar
                LinkComponent={MockLink}
                linkPropName={mockLinkPropName}
                activePath={activePath}
                items={sidebarNavItems.slice(0, 5)}
                bottomLinkItem={mockBottomLinkItem}
              />
            ) : null,
          }}
        />
      )
    },
  ],
}

/**
 * Header Only
 */
export const HeaderOnly: Story = {
  args: {
    sidebar: "None",
    footer: "None",
    header: "MockHeaderSignIn",
    children: "MockPage",
  },
  decorators: [
    (Story, ctx) => {
      const { activePath } = useMockRouter()
      return (
        <Story
          args={{
            ...ctx.args,
            sidebar: ctx.args.sidebar ? (
              <Sidebar LinkComponent={MockLink} linkPropName={mockLinkPropName} activePath={activePath} items={sidebarNavItems.slice(0, 5)} />
            ) : null,
          }}
        />
      )
    },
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
    children: "MockPage",
  },
  decorators: [
    (Story, ctx) => {
      const { activePath } = useMockRouter()
      return (
        <Story
          args={{
            ...ctx.args,
            sidebar: ctx.args.sidebar ? (
              <Sidebar
                LinkComponent={MockLink}
                linkPropName={mockLinkPropName}
                activePath={activePath}
                items={sidebarNavItems.slice(0, 5)}
                bottomLinkItem={mockBottomLinkItem}
              />
            ) : null,
          }}
        />
      )
    },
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
    children: "MockPage",
  },
  decorators: [
    (Story, ctx) => {
      const { activePath } = useMockRouter()
      return (
        <Story
          args={{
            ...ctx.args,
            sidebar: ctx.args.sidebar ? (
              <Sidebar LinkComponent={MockLink} linkPropName={mockLinkPropName} activePath={activePath} items={sidebarNavItems.slice(0, 5)} />
            ) : null,
          }}
        />
      )
    },
  ],
}
