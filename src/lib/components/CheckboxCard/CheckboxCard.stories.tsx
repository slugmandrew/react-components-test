import type { Meta, StoryObj } from "@storybook/react"
import { CheckboxCard, CheckboxCardProps } from "lib/components/CheckboxCard/CheckboxCard"
import { Center, Group, Stack } from "@mantine/core"
import { fn } from "@storybook/test"
import { FC, useState } from "react"
import { CardGrid } from "lib/components/CardGrid/CardGrid"

/**
 * CheckboxCard is showcased here with some simple examples.
 */
const meta = {
  component: CheckboxCard,
  title: "Formpipe/CheckboxCard",
  args: {
    checked: false,
    label: "Formpipe Checkbox Card",
    onChange: fn(),
  },
  argTypes: {
    checked: { control: "boolean" },
    modified: { control: "boolean" },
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
      <Group>
        <CheckboxCard
          {...args}
          checked={checked}
          externalChecked={args.externalChecked}
          onChange={(newChecked) => {
            console.debug("Checking checked to", newChecked)
            setChecked(newChecked)
          }}
          modified={args.modified ?? checked !== args.checked}
        />
      </Group>
      <p>Checked? {checked ? "Yes" : "No"}</p>
      <p>ExternalChecked? {args.externalChecked ? "Yes" : "No"}</p>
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
}

export const ModifiedTrue: Story = {
  args: {
    checked: true,
    label: "Document Search",
    description: "This shows how a card can look when it's been modified, but not yet saved.",
    modified: true,
  },
}

export const ModifiedUndefined: Story = {
  args: {
    checked: true,
    label: "Document Search",
    description: "This shows how a card can look when it's been modified, but not yet saved.",
    modified: undefined,
  },
}

export const ModifiedFalse: Story = {
  args: {
    checked: true,
    label: "Document Search",
    description: "This shows how a card can look when it's been modified, but not yet saved.",
    modified: false,
  },
}

export const ExternalChecked: Story = {
  args: {
    checked: false,
    externalChecked: true,
    label: "Formpipe Checkbox Card",
    description: "Formpipe Checkbox Card description example text",
  },
}

export const ExternalCheckedWithCustomIcon: Story = {
  args: {
    checked: false,
    externalChecked: true,
    externalCheckedIcon: "users",
    label: "Formpipe Checkbox Card",
    description: "Formpipe Checkbox Card description example text",
  },
}

export const InsideGroup = () => {
  return (
    <Stack>
      <Center>60rem wide - overflows page (should use CardGrid) ❌</Center>
      <Group w={"60rem"}>
        <CheckboxCard label="Formpipe Checkbox Card" description="Formpipe Checkbox Card description example text" />
        <CheckboxCard label="Formpipe Checkbox Card" description="Formpipe Checkbox Card description example text" />
      </Group>
    </Stack>
  )
}

export const InsideStack = () => {
  return (
    <Stack w={"20rem"}>
      <Center>20rem wide - no height set (should use CardGrid) ❌</Center>
      <CheckboxCard stacked label="Formpipe Checkbox Card" description="Formpipe Checkbox Card description example text" />
      <CheckboxCard stacked label="Formpipe Checkbox Card" description="Formpipe Checkbox Card description example text" />
    </Stack>
  )
}

export const InsideStackWide = () => {
  return (
    <Stack w={"50rem"}>
      <Center>50rem wide - expands to fit, no height set (should use CardGrid) ❌</Center>
      <CheckboxCard stacked label="Formpipe Checkbox Card" description="Formpipe Checkbox Card description example text" />
      <CheckboxCard stacked label="Formpipe Checkbox Card" description="Formpipe Checkbox Card description example text" />
    </Stack>
  )
}

export const InsideCardGrid = () => (
  <Stack>
    <Center>CardGrid fill space on page and fits cards correctly ✔️</Center>
    <CardGrid>
      <CheckboxCard label="Formpipe Checkbox Card" description="Formpipe Checkbox Card description example text" />
      <CheckboxCard label="Formpipe Checkbox Card" description="Formpipe Checkbox Card description example text" />
      <CheckboxCard label="Formpipe Checkbox Card" description="Formpipe Checkbox Card description example text" />
    </CardGrid>
  </Stack>
)
