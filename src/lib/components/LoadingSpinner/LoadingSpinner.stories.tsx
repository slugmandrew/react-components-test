import type { Meta, StoryObj } from "@storybook/react-vite"
import { LoadingSpinner } from "./LoadingSpinner"

const meta = {
  title: "Lasernet/LoadingSpinner",
  component: LoadingSpinner,
  parameters: {
    layout: "centered",
  },
  args: {
    label: "Loading content",
  },
} satisfies Meta<typeof LoadingSpinner>

export default meta
type Story = StoryObj<typeof LoadingSpinner>

/**
 * Variants
 */
export const Default: Story = {}

export const CustomColour: Story = {
  args: {
    color: "orange",
    label: "Loading preview",
  },
}
