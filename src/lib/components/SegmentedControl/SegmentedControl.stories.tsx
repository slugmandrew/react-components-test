import { SegmentedControl } from "@mantine/core"
import { Meta, StoryObj } from "@storybook/react"

/**
 * SegmentedControl is showcased here with some simple examples.
 *
 * We do not have our own SegmentedControl component as it is not needed. Simply using the Mantine SegmentedControl will use the
 * correct styles, as set in the theme.
 */
const meta = {
  component: SegmentedControl,
  title: "Mantine/SegmentedControl",
  parameters: {
    layout: "padded",
  },
  args: {
    data: ["One", "Two", "Three"],
  },
  argTypes: {},
} satisfies Meta<typeof SegmentedControl>

export default meta

type Story = StoryObj<typeof SegmentedControl>

export const Default: Story = {
  args: {
    data: ["One", "Two", "Three"],
  },
}

export const FullWidth: Story = {
  args: {
    fullWidth: true,
  },
}

export const Disabled: Story = {
  args: {
    disabled: true,
  },
}

export const PartlyDisabled: Story = {
  args: {
    data: [
      { value: "One", label: "One", disabled: true },
      { value: "Two", label: "Two" },
      { value: "Three", label: "Three", disabled: true },
    ],
  },
}

export const Vertical: Story = {
  args: {
    data: ["One", "Two", "Three"],
    orientation: "vertical",
  },
}

export const ExtraSmall: Story = {
  args: {
    data: ["One", "Two", "Three"],
    size: "xs",
  },
}

export const Small: Story = {
  args: {
    data: ["One", "Two", "Three"],
    size: "sm",
  },
}

export const Medium: Story = {
  args: {
    data: ["One", "Two", "Three"],
    size: "md",
  },
}

export const Large: Story = {
  args: {
    data: ["One", "Two", "Three"],
    size: "lg",
  },
}

export const ExtraLarge: Story = {
  args: {
    data: ["One", "Two", "Three"],
    size: "xl",
  },
}
