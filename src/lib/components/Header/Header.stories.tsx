import type { Meta, StoryObj } from "@storybook/react"
import { Box } from "@mantine/core"
import { Header } from "./Header"
import {
  MockHeaderActions,
  MockHeaderSignIn, MockLink, mockLinkPropName, MockLinkProps,
  MockRouterProvider
} from "../../../storybook/mocks"

const meta = {
  title: "Formpipe/Header",
  component: Header,
  args: {
    title: "Formpipe.components",
    rightSection: "MockActions",
    LinkComponent: MockLink,
    linkPropName: mockLinkPropName,
    logoLinkPath: "/"
  },
  argTypes: {
    title: {
      description: "Header title text shown right of logo"
    },
    rightSection: {
      control: { type: "select" },
      description: "Header right section component to be rendered",
      options: ["None", "MockActions", "MockSignIn"],
      mapping: {
        None: undefined,
        MockActions: <MockHeaderActions />,
        MockSignIn: <MockHeaderSignIn />
      },
      table: {
        type: { summary: "ReactNode" },
      },
    },
    LinkComponent: {
      control: false, // Disable control for LinkComponent as it's defined automatically by the passed component
      description: "Implementation specific component to be used as Link component for logo link, i.e. Next.js Router's \"Link\" component, or React Router's \"Link\" component",
    },
    linkPropName: {
      control: false, // Disable control for linkNameProp as it's tied to the passed LinkComponent's "path" prop name
      description: "Implementation specific Link component's \"path\" prop name, i.e. Next.js Router's \"Link\" component uses \"href\", whereas, React Router's \"Link\" component uses \"to\"",
    },
    logoLinkPath: {
      description: "Route path string to where logo link should navigate to"
    },
  },
  decorators: [
    (Story) =>
      <Box h={65} w={"100%"} style={{ overflow: "hidden" }}>
        <MockRouterProvider activePath={"/"}>
          <Story />
        </MockRouterProvider>
      </Box>
  ]
} satisfies Meta<typeof Header<MockLinkProps>>

export default meta
type Story = StoryObj<typeof Header<MockLinkProps>>

/**
 * Default
 */
export const Default: Story = {
  args: {
    title: "Formpipe.components",
    rightSection: "MockActions",
  },
}
