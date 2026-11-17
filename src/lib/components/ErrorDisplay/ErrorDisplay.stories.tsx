import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { ErrorDisplay } from "./ErrorDisplay"

const meta = {
  title: "Lasernet/ErrorDisplay",
  component: ErrorDisplay,
  parameters: {
    layout: "centered",
  },
  args: {
    message: "Unable to load this resource",
    onRetry: fn(),
  },
} satisfies Meta<typeof ErrorDisplay>

export default meta
type Story = StoryObj<typeof ErrorDisplay>

/**
 * Variants
 */
export const Default: Story = {}

export const Retrying: Story = {
  args: {
    retrying: true,
  },
}

export const NoRetry: Story = {
  args: {
    onRetry: undefined,
  },
}
