import type { Meta, StoryObj } from "@storybook/react-vite"
import { DatePickerInput } from "@mantine/dates"

const meta = {
  title: "Mantine/DatePickerInput",
  component: DatePickerInput,
  parameters: {
    layout: "centered",
  },
  render: (args) => (
    <div style={{ width: "300px" }}>
      <DatePickerInput {...args} />
    </div>
  ),
} satisfies Meta<typeof DatePickerInput>

export default meta
type Story = StoryObj<typeof DatePickerInput>

/**
 *  Default story
 */
export const Default: Story = {
  args: {
    label: "Formpipe Date Picker",
  },
}

/**
 *  Disabled story
 */
export const Disabled: Story = {
  args: {
    label: "Formpipe Date Picker",
    value: new Date("01-01-2001"),
    disabled: true,
  },
}

/**
 *  Placeholder story
 */
export const Placeholder: Story = {
  args: {
    placeholder: "Test placeholder...",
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
    label: "Formpipe Date Picker",
  },
}

/**
 *  With Description story
 */
export const WithDescription: Story = {
  args: {
    description: "This is a test description sentence.",
  },
}

export const WithLabelAndDescription: Story = {
  args: {
    label: "Formpipe Date Picker",
    description: "This is a test description sentence.",
  },
}

export const WithLabelAndDescriptionAndError: Story = {
  args: {
    label: "Formpipe Date Picker",
    description: "This is a test description sentence.",
    error: "This is a test error message",
  },
}
