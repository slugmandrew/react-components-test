import type { Meta, StoryObj } from "@storybook/react"
import { CheckboxCard, CheckboxCardProps } from "lib/components/CheckboxCard/CheckboxCard"
import { Flex, Stack } from "@mantine/core"
import { fn } from "@storybook/test"
import { FC, useState } from "react"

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
  render: (args) => <CheckboxCardWithState {...args} />,
} satisfies Meta<typeof CheckboxCard>

export default meta

type Story = StoryObj<typeof meta>

const CheckboxCardWithState: FC<CheckboxCardProps> = (args) => {
  const [checked, setChecked] = useState(args.checked)
  return (
    <Stack>
      <CheckboxCard {...args} checked={checked} onChange={setChecked} modified={args.modified ?? checked !== args.checked} />
      {checked ? "Checked" : "Unchecked"}
    </Stack>
  )
}

export const Default: Story = {}

export const Checked: Story = {
  args: {
    checked: true,
  },
}

export const Unchecked: Story = {
  args: {
    checked: false,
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

export const ModifiedTrue: Story = {
  args: {
    checked: true,
    label: "Document Search",
    description: "This shows how a card can look when it's been modified, but not yet saved.",
    modified: true,
  },
  decorators: [
    (Story) => (
      <Flex w={400}>
        <Story />
      </Flex>
    ),
  ],
}

export const ModifiedUndefined: Story = {
  args: {
    checked: true,
    label: "Document Search",
    description: "This shows how a card can look when it's been modified, but not yet saved.",
    modified: undefined,
  },
  decorators: [
    (Story) => (
      <Flex w={400}>
        <Story />
      </Flex>
    ),
  ],
}

export const ModifiedFalse: Story = {
  args: {
    checked: true,
    label: "Document Search",
    description: "This shows how a card can look when it's been modified, but not yet saved.",
    modified: false,
  },
  decorators: [
    (Story) => (
      <Flex w={400}>
        <Story />
      </Flex>
    ),
  ],
}
