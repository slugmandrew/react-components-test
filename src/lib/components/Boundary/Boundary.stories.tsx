import type { Meta, StoryObj } from "@storybook/react-vite"
import { FC, useState } from "react"
import { expect, fn, userEvent, within } from "storybook/test"
import { Boundary, BoundaryProps } from "./Boundary"

const meta = {
  title: "Lasernet/Boundary",
  component: Boundary,
  parameters: {
    layout: "centered",
  },
  args: {
    children: <div>Content inside the boundary</div>,
  },
} satisfies Meta<typeof Boundary>

export default meta
type Story = StoryObj<typeof Boundary>

/**
 * Variants
 */
export const Default: Story = {}

function ExampleContent({ broken }: { broken: boolean }) {
  if (broken) throw new Error("Example resource could not be loaded")
  return <div>Content recovered</div>
}

const FailureExample: FC<BoundaryProps> = (args) => {
  const [broken, setBroken] = useState(true)
  return (
    <Boundary {...args} onReset={() => setBroken(false)}>
      <ExampleContent broken={broken} />
    </Boundary>
  )
}

export const UnexpectedError: Story = {
  args: {
    getErrorReference: () => ({ location: "Example", message: "Example resource could not be loaded" }),
  },
  render: (args) => <FailureExample {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole("heading", { name: "Unexpected Error Occurred" })).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }))
    await expect(canvas.getByText("Content recovered")).toBeVisible()
  },
}

export const AccessDenied: Story = {
  args: { classifyError: () => "forbidden" },
  render: (args) => <FailureExample {...args} />,
}

export const NotFound: Story = {
  args: { classifyError: () => "not-found" },
  render: (args) => <FailureExample {...args} />,
}

export const Unauthorised: Story = {
  parameters: { layout: "fullscreen" },
  args: { classifyError: () => "unauthorised", onUnauthorised: fn() },
  render: (args) => <FailureExample {...args} />,
}
