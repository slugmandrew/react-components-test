import type { Meta, StoryObj } from "@storybook/react"
import Icon from "lib/components/Icon/Icon"

const meta = {
  title: "Components/Icon",
  component: Icon,
  parameters: {
    layout: "centered",
  },
} satisfies Meta<typeof Icon>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    name: "arrow-up",
  },
}
