import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, within } from "storybook/test"
import { lazy, useState } from "react"
import { SuspenseSpinner } from "./SuspenseSpinner"

const meta = {
  title: "Lasernet/SuspenseSpinner",
  component: SuspenseSpinner,
  parameters: {
    layout: "centered",
  },
  args: {
    label: "Loading content",
  },
} satisfies Meta<typeof SuspenseSpinner>

export default meta
type Story = StoryObj<typeof SuspenseSpinner>

/**
 * Variants
 */
export const Default: Story = {
  render: (args) => {
    // Keep the lazy child stable across renders and restart the delay when the story remounts.
    const [DelayedContent] = useState(() =>
      lazy(async () => {
        await new Promise<void>((resolve) => setTimeout(resolve, 5000))
        return { default: () => <div>Content loaded after five seconds.</div> }
      }),
    )

    return (
      <SuspenseSpinner {...args}>
        <DelayedContent />
      </SuspenseSpinner>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)

    await expect(canvas.getByRole("status", { name: "Loading content" })).toBeVisible()
    await expect(await canvas.findByText("Content loaded after five seconds.", {}, { timeout: 10000 })).toBeVisible()
    await expect(canvas.queryByRole("status")).not.toBeInTheDocument()
  },
}
