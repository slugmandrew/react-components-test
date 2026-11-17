import type { Meta, StoryObj } from "@storybook/react-vite"
import { Box } from "@mantine/core"
import { Header } from "./Header"
import { MockBreadcrumbs, MockHeaderActions, MockHeaderSignIn, MockRouterProvider, MockLink, mockLinkPropName, MockLinkProps } from "../../../storybook/mocks"
import LasernetLogoLightMode from "../../../storybook/assets/Lasernet-Logo-Primary-Dark.svg"
import LasernetLogoDarkMode from "../../../storybook/assets/Lasernet-Logo-Off-White.svg"
import { Title } from "components/Title/Title"

const meta = {
  title: "Lasernet/Header",
  component: Header,
  args: {
    customConfig: {
      logoLightModeSrc: LasernetLogoLightMode,
      logoDarkModeSrc: LasernetLogoDarkMode,
      logoAlt: "Lasernet Logo",
    },
    LinkComponent: MockLink,
    linkPropName: mockLinkPropName,
    logoLinkPath: "/",
  },
  argTypes: {
    customConfig: {
      control: "object",
      description: "Complete light-mode, dark-mode, and accessible-label configuration for custom branding",
      table: {
        type: { summary: "CustomLogoConfig" },
        category: "Customisable",
      },
    },
    LinkComponent: {
      control: false, // Disable control for LinkComponent as it's defined automatically by the passed component
      description:
        'Implementation specific component to be used as Link component for logo link, i.e. Next.js Router\'s "Link" component, or React Router\'s "Link" component',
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
    logoLinkPath: {
      description: "Route path string to where logo link should navigate to",
      table: {
        category: "Customisable",
      },
    },
    title: {
      control: { type: "select" },
      description: "Fallback/secondary option for displaying a logo component",
      options: ["None", "MockTitleComponent"],
      mapping: {
        None: undefined,
        MockTitleComponent: <Title subtitle>Components</Title>,
      },
      table: {
        type: { summary: "ReactNode" },
        category: "Customisable",
      },
    },
    rightSection: {
      control: { type: "select" },
      description: "Header right section component to be rendered",
      options: ["None", "MockActions", "MockSignIn"],
      mapping: {
        None: undefined,
        MockActions: MockHeaderActions,
        MockSignIn: MockHeaderSignIn,
      },
      table: {
        type: { summary: "ReactNode" },
        category: "Customisable",
      },
    },
    leftSection: {
      control: { type: "select" },
      description: "Header left section component to be rendered, to the right of logo & title",
      options: ["None", "MockBreadcrumbs"],
      mapping: {
        None: undefined,
        MockBreadcrumbs: <MockBreadcrumbs />,
      },
      table: {
        type: { summary: "ReactNode" },
        category: "Customisable",
      },
    },
  },
  decorators: [
    (Story) => (
      <Box h={65} w={"100%"} style={{ overflow: "hidden" }}>
        <MockRouterProvider activePath={"/"}>
          <Story />
        </MockRouterProvider>
      </Box>
    ),
  ],
} satisfies Meta<typeof Header<MockLinkProps>>

export default meta
type Story = StoryObj<typeof Header<MockLinkProps>>

/**
 * Default
 */
export const Default: Story = {
  args: {
    customConfig: {
      logoLightModeSrc: LasernetLogoLightMode,
      logoDarkModeSrc: LasernetLogoDarkMode,
      logoAlt: "Lasernet.online Logo",
    },
    leftSection: "MockBreadcrumbs",
    rightSection: MockHeaderActions,
  },
}

/**
 * With Right Section
 */
export const WithRightSection: Story = {
  args: {
    customConfig: {
      logoLightModeSrc: LasernetLogoLightMode,
      logoDarkModeSrc: LasernetLogoDarkMode,
      logoAlt: "Keep Logo",
    },
    leftSection: "None",
    rightSection: MockHeaderActions,
  },
}

/**
 * With Left Section
 */
export const WithLeftSection: Story = {
  args: {
    customConfig: {
      logoLightModeSrc: LasernetLogoLightMode,
      logoDarkModeSrc: LasernetLogoDarkMode,
      logoAlt: "Keep Logo",
    },
    leftSection: "MockBreadcrumbs",
  },
}

/**
 * Fallback Title Component
 */
export const FallbackTitleComponent: Story = {
  args: {
    customConfig: undefined,
    leftSection: "MockBreadcrumbs",
    rightSection: MockHeaderActions,
    title: "MockTitleComponent",
  },
}
