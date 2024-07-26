import type { Meta, StoryObj } from "@storybook/react"
import { Select, SelectProps } from "./Select"
import { FC, useState } from "react"

const meta = {
  title: "Formpipe/Select",
  component: Select,
  parameters: {
    layout: "centered",
  },
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof Select>

const data = ["Page 1", "Page 2", "Page 3"]

const SelectWithState: FC<SelectProps> = (args) => {
  const [value, setValue] = useState<string | null>(data[0])
  return <Select {...args} value={value} onChange={setValue} />
}

export const Default: Story = {
  render: (args) => <SelectWithState {...args} />,
  args: {
    data,
    value: "Page 1",
  },
}
