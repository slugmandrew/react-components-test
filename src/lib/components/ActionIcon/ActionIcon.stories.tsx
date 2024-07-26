import { ActionIcon } from "lib/components/ActionIcon/ActionIcon"
import { colorControl, iconControl, sizeControl, variantControl } from "storybook/mixins"
import type { Meta, StoryObj } from "@storybook/react"

const meta = {
  title: "Components/ActionIcon",
  component: ActionIcon,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    icon: iconControl,
    size: sizeControl,
    color: colorControl,
    variant: variantControl,
  },
} satisfies Meta<typeof ActionIcon>

export default meta
type Story = StoryObj<typeof ActionIcon>

export const Default: Story = {
  args: {
    icon: "lock-keyhole",
  },
}

export const Filled: Story = {
  args: {
    icon: "lock-keyhole",
    variant: "filled",
  },
}

export const Outline: Story = {
  args: {
    icon: "lock-keyhole",
    variant: "outline",
  },
}

export const Subtle: Story = {
  args: {
    icon: "lock-keyhole",
    variant: "subtle",
  },
}
