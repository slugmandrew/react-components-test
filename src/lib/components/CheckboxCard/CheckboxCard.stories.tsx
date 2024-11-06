import type { Meta, StoryObj } from "@storybook/react"
import { CheckboxCard } from "lib/components/CheckboxCard/CheckboxCard"
import { Flex } from "@mantine/core"
import { fn } from "@storybook/test"

/**
 * CheckboxCard is showcased here with some simple examples.
 */
const meta = {
  component: CheckboxCard,
  title: "Formpipe/CheckboxCard",
  parameters: {
    layout: "centered",
  },
  args: {
    checked: false,
    label: "Formpipe Checkbox Card",
    onChange: fn(),
  },
  argTypes: {
    checked: { control: "boolean" },
    label: { control: "text" },
    description: { control: "text" },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof CheckboxCard>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Checked: Story = {
  args: {
    checked: true,
  },
}

export const DisabledTrue: Story = {
  args: {
    disabled: true,
  },
}

export const DisabledUndefined: Story = {
  args: {
    disabled: undefined,
  },
}

export const DisabledFalse: Story = {
  args: {
    disabled: false,
  },
}

export const WithDescription: Story = {
  args: {
    label: "Formpipe Checkbox Card",
    description: "Formpipe Checkbox Card description example text",
  },
}

export const WithLongDescription: Story = {
  args: {
    label: "Formpipe Checkbox Card",
    description: "Formpipe Checkbox Card description example text and some more text to make it longer",
  },
  decorators: [
    (Story) => (
      <Flex w={400}>
        <Story />
      </Flex>
    ),
  ],
}

export const DocumentSearch: Story = {
  args: {
    label: "Document Search",
  },
}
