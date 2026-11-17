import type { Meta, StoryObj } from "@storybook/react-vite"
import { FC, useState } from "react"
import { Button } from "../Button/Button"
import { Group, MultiSelect, MultiSelectProps, Stack } from "@mantine/core"
import { sizeControl } from "../../../storybook/mixins"
import { FormpipeSize } from "../../../global/types"
import { ActionIcon } from "../ActionIcon/ActionIcon"

const groupedData = [
  { group: "Group 1", items: ["Option 1", "Option 2", "Option 3"] },
  { group: "Group 2", items: ["Option 4", "Option 5", "Option 6"] },
]

const meta = {
  title: "Mantine/MultiSelect",
  component: MultiSelect,
  parameters: {
    layout: "centered",
  },
  args: {
    data: groupedData,
  },
  argTypes: {
    size: sizeControl,
  },
  decorators: [
    (Story) => (
      <Stack w={300}>
        <Story />
      </Stack>
    ),
  ],
} satisfies Meta<typeof MultiSelect<string>>

export default meta
type Story = StoryObj<typeof MultiSelect<string>>

const SelectWithState: FC<MultiSelectProps<string>> = (args) => {
  const [value, setValue] = useState<string[]>([])
  return <MultiSelect {...args} value={value} onChange={setValue} />
}

export const Default: Story = {
  render: (args) => <SelectWithState {...args} />,
  args: {
    data: groupedData,
  },
}

export const Clearable: Story = {
  render: (args) => <SelectWithState {...args} />,
  args: {
    data: groupedData,
    rightSection: null,
    clearable: true,
  },
}

const SelectAndButtons: FC<MultiSelectProps> = (args) => {
  return (
    <Group>
      <SelectWithState w={200} {...args} />
      <Button variant={"outline"} size={args.size as FormpipeSize}>
        Button of same size
      </Button>
      <ActionIcon matchFormSize icon={"stars"} size={args.size as FormpipeSize} aria-label={"Favourites"} />
    </Group>
  )
}

export const AlongsideButton: Story = {
  render: (args) => <SelectAndButtons {...args} />,
  args: {
    size: "xs",
  },
}

export const GroupedOptdions: Story = {
  render: (args) => <SelectWithState {...args} />,
  args: {
    data: groupedData,
    value: [],
  },
}
