import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconStack } from "./IconStack"
import { Icon } from "../Icon/Icon"
import { Group } from "@mantine/core"

const meta = {
  title: "Lasernet/IconStack",
  component: IconStack,
  argTypes: {
    size: {
      control: { type: "inline-radio" },
      options: ["2xs", "xs", "sm", "md", "lg", "xl", "2xl"],
      description: "The size of the icon stack",
      table: {
        type: { summary: "FormpipeIconSize" },
      },
    },
  },
  args: {
    children: (
      <>
        <Icon name="folder" />
        <Icon name="user" transform={{ y: 2, size: 8 }} />
      </>
    ),
  },
  parameters: {
    layout: "centered",
  },
} satisfies Meta<typeof IconStack>

export default meta
type Story = StoryObj<typeof IconStack>

export const Default: Story = {}

export const Null: Story = {
  args: {
    children: (
      <>
        <Icon name="circle" />
        <Icon name="slash" transform={{ flipY: true }} />
      </>
    ),
  },
}

export const NotNull: Story = {
  args: {
    children: (
      <>
        <Icon name="circle-dashed" />
        <Icon name="slash" transform={{ flipY: true }} />
      </>
    ),
  },
}

export const Large: Story = {
  args: {
    size: "xl",
  },
}

export const Small: Story = {
  args: {
    size: "xs",
  },
}

export const AlongsideIcon: Story = {
  args: {
    size: "lg",
    children: (
      <>
        <Icon name="circle" />
        <Icon name="slash" transform={{ flipY: true }} />
      </>
    ),
  },
  render: (args) => (
    <Group>
      <IconStack {...args} />
      <Icon name="lock-keyhole" size={args.size} />
    </Group>
  ),
}
