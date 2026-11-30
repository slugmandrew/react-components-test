import { Group } from "@mantine/core"
import { expect, fn, userEvent, within } from "storybook/test"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ActionIcon } from "./ActionIcon"
import { iconControl, sizeControl } from "../../../storybook/mixins"

const meta = {
  title: "Lasernet/ActionIcon",
  component: ActionIcon,
  parameters: {
    layout: "centered",
  },
  args: {
    "aria-label": "Lock",
  },
  argTypes: {
    "aria-label": {
      control: "text",
      description: "The accessible name for the action",
    },
    icon: iconControl,
    size: sizeControl,
    variant: {
      control: "inline-radio",
      options: ["filled", "outline", "subtle", "transparent"],
      table: {
        type: { summary: 'FormpipeVariant | "transparent"' },
        category: "Visual",
      },
    },
  },
} satisfies Meta<typeof ActionIcon>

export default meta
type Story = StoryObj<typeof ActionIcon>

export const Default: Story = {
  args: {
    icon: "lock-keyhole",
  },
}

export const Transparent: Story = {
  args: {
    icon: "trash-can",
    "aria-label": "Delete",
    variant: "transparent",
    hoverColor: "red",
  },
}

export const Filled: Story = {
  args: {
    icon: "lock-keyhole",
    variant: "filled",
  },
}

export const FilledDisabled: Story = {
  args: {
    icon: "lock-keyhole",
    variant: "filled",
    disabled: true,
  },
}

export const Outline: Story = {
  args: {
    icon: "lock-keyhole",
    variant: "outline",
  },
}

export const OutlineDisabled: Story = {
  args: {
    icon: "lock-keyhole",
    variant: "outline",
    disabled: true,
  },
}

export const Subtle: Story = {
  args: {
    icon: "lock-keyhole",
    variant: "subtle",
  },
}

export const SubtleDisabled: Story = {
  args: {
    icon: "lock-keyhole",
    variant: "subtle",
    disabled: true,
  },
}

/**
 * Sizes
 */

export const ExtraSmall: Story = {
  args: {
    icon: "lock-keyhole",
    size: "xs",
  },
}

export const Small: Story = {
  args: {
    icon: "lock-keyhole",
    size: "sm",
  },
}

export const Medium: Story = {
  args: {
    icon: "lock-keyhole",
    size: "md",
  },
}

export const Large: Story = {
  args: {
    icon: "lock-keyhole",
    size: "lg",
  },
}

export const ExtraLarge: Story = {
  args: {
    icon: "lock-keyhole",
    size: "xl",
  },
}

export const StackedSearch: Story = {
  argTypes: { icon: { control: "object", table: { type: { summary: "FormpipeIcon | IconProps[]" } } } },
  args: {
    icon: [
      { name: "magnifying-glass", transform: { size: 14, x: -2, y: 2 } },
      { name: "plus", transform: { size: 8, x: 5, y: -5 } },
    ],
    "aria-label": "Create search",
    tooltip: "Create search",
    onClick: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole("button", { name: "Create search" })
    expect(within(button).getByTestId("icon-magnifying-glass")).toBeVisible()
    expect(within(button).getByTestId("icon-plus")).toBeVisible()
    await userEvent.click(button)
    expect(args.onClick).toHaveBeenCalledOnce()
  },
}

export const StackedSearchSubtle: Story = {
  ...StackedSearch,
  args: { ...StackedSearch.args, variant: "subtle", size: "md" },
}

export const StackedSearchFilled: Story = {
  ...StackedSearch,
  args: { ...StackedSearch.args, variant: "filled" },
}

export const StackedSearchDisabled: Story = {
  args: { ...StackedSearch.args, disabled: true },
}

export const StackedSearchSizes: Story = {
  args: StackedSearch.args,
  render: (args) => (
    <Group>
      <ActionIcon {...args} size="xs" />
      <ActionIcon {...args} size="sm" />
      <ActionIcon {...args} size="md" />
      <ActionIcon {...args} size="lg" />
      <ActionIcon {...args} size="xl" />
    </Group>
  ),
}
