import type { Meta, StoryObj } from "@storybook/react"
import { Icon } from "lib/components/Icon/Icon"
import { iconControl } from "storybook/mixins"
import { expect, fn, userEvent, within } from "@storybook/test"

const meta = {
  title: "Components/Icon",
  component: Icon,
  args: {
    name: "lock-keyhole",
  },
  argTypes: {
    name: {
      description: "The name of the icon (from FontAwesome)",
      table: iconControl.table,
    },
    size: {
      control: { type: "inline-radio" },
      options: ["2xs", "xs", "sm", "md", "lg", "xl", "2xl"],
      description: "The size of the icon",
      table: {
        type: { summary: "FormpipeIconSize" },
      },
    },
  },
  parameters: {
    layout: "centered",
  },
} satisfies Meta<typeof Icon>

export default meta
type Story = StoryObj<typeof Icon>

export const Default: Story = {}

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

export const Clickable: Story = {
  args: {
    onClick: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    // check the title exists
    const icon = canvas.getByTestId("icon-lock-keyhole")
    expect(icon).toBeInTheDocument()
    // click it
    await userEvent.click(icon)
    // check the action was called
    expect(args.onClick).toHaveBeenCalled()
  },
}
