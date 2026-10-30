import type { Meta, StoryObj } from "@storybook/react-vite"
import { NotFound } from "./NotFound"

const meta = {
  title: "Lasernet/NotFound",
  component: NotFound,
  parameters: {
    layout: "centered",
  },
  args: {
    level: "page",
  },
} satisfies Meta<typeof NotFound>

export default meta
type Story = StoryObj<typeof NotFound>

/**
 * Variants
 */
export const Default: Story = {}

export const ObjectNotFound: Story = {
  args: {
    level: "object",
  },
}
