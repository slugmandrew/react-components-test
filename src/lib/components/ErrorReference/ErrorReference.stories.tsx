import type { Meta, StoryObj } from "@storybook/react-vite"
import { ErrorReference } from "./ErrorReference"

const meta = {
  title: "Lasernet/ErrorReference",
  component: ErrorReference,
  parameters: {
    layout: "centered",
  },
  args: {
    reference: {
      location: "example",
      message: "Unable to load data",
      timestamp: "2026-01-01T00:00:00.000Z",
      status: 500,
    },
  },
} satisfies Meta<typeof ErrorReference>

export default meta
type Story = StoryObj<typeof ErrorReference>

/**
 * Variants
 */
export const Default: Story = {}
