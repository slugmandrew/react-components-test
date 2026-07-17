import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, within } from "storybook/test"
import { PasswordInput } from "@mantine/core"

const meta = {
  title: "Mantine/PasswordInput",
  component: PasswordInput,
  parameters: {
    layout: "centered",
  },
  render: (args) => (
    <div style={{ width: "300px" }}>
      <PasswordInput {...args} />
    </div>
  ),
} satisfies Meta<typeof PasswordInput>

export default meta
type Story = StoryObj<typeof PasswordInput>

/**
 *  Default story
 */
export const Default: Story = {
  args: {
    label: "Formpipe Password Input",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const emailInput = canvas.getByLabelText("Formpipe Password Input", {
      selector: "input",
    })

    await userEvent.type(emailInput, "Formpipe Password Input Default", {
      delay: 100,
    })

    /** Input should have updated */
    expect(emailInput).toHaveDisplayValue("Formpipe Password Input Default")
  },
}

/**
 *  Disabled story
 */
export const Disabled: Story = {
  args: {
    label: "Formpipe Password Input",
    value: "Formpipe Password Input Disabled",
    disabled: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const emailInput = canvas.getByLabelText("Formpipe Password Input", {
      selector: "input",
    })

    await userEvent.type(emailInput, "Formpipe Password Input Default", {
      delay: 100,
    })

    /** Input should not have updated as it is disabled */
    expect(emailInput).toHaveDisplayValue("Formpipe Password Input Disabled")
  },
}

/**
 *  Placeholder story
 */
export const Placeholder: Story = {
  args: {
    label: "Formpipe Password Input",
    placeholder: "Test placeholder...",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const emailInput = canvas.getByPlaceholderText("Test placeholder...")

    /** Input value should be null, therefore showing placeholder instead */
    expect(emailInput).toHaveDisplayValue("")
  },
}

/**
 *  Error story
 */
export const Error: Story = {
  args: {
    placeholder: "Test placeholder...",
    error: "This is a test error message",
  },
}

/**
 *  With Label story
 */
export const WithLabel: Story = {
  args: {
    placeholder: "Test placeholder...",
    label: "Formpipe Password Input",
  },
}

/**
 *  With Description story
 */
export const WithDescription: Story = {
  args: {
    placeholder: "Test placeholder...",
    description: "This is a test description sentence.",
  },
}

export const WithLabelAndDescription: Story = {
  args: {
    label: "Formpipe Password Input",
    description: "This is a test description sentence.",
  },
}

export const WithLabelAndDescriptionAndError: Story = {
  args: {
    label: "Formpipe Password Input",
    description: "This is a test description sentence.",
    error: "This is a test error message",
  },
}
