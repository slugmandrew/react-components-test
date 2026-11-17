import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { spotlight } from "@mantine/spotlight"
import { Icon } from "../Icon/Icon"
import { Button } from "../Button/Button"
import { QuickNavigation } from "./QuickNavigation"

const meta = {
  title: "Lasernet/QuickNavigation",
  component: QuickNavigation,
  parameters: {
    layout: "centered",
  },
  args: {
    actions: [
      {
        group: "Pages",
        actions: [
          { id: "dashboard", label: "Dashboard", description: "Overview", leftSection: <Icon name={"house-chimney"} size={"lg"} />, onClick: fn() },
          { id: "settings", label: "Settings", description: "Application preferences", leftSection: <Icon name={"gears"} size={"lg"} />, onClick: fn() },
        ],
      },
    ],
  },
  render: (args) => (
    <>
      <Button onClick={() => spotlight.open()} variant={"outline"}>
        Open navigation
      </Button>
      <QuickNavigation {...args} />
    </>
  ),
} satisfies Meta<typeof QuickNavigation>

export default meta
type Story = StoryObj<typeof QuickNavigation>

/**
 * Variants
 */
export const Default: Story = {}
