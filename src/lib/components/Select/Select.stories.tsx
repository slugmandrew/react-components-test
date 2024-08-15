import type { Meta, StoryObj } from "@storybook/react"
import { Select, SelectProps } from "./Select"
import { FC, useState } from "react"
import { Button } from "../Button/Button"
import { ActionIcon } from "lib/components/ActionIcon/ActionIcon"
import { Button as MantineButton, ActionIcon as MantineActionIcon, Group } from "@mantine/core"
import { Icon } from "lib/components/Icon/Icon"

const pageData = ["Page 1", "Page 2", "Page 3"]

const meta = {
  title: "Formpipe/Select",
  component: Select,
  parameters: {
    layout: "centered",
  },
  args: {
    data: pageData,
    value: "Page 1",
  },
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof Select>

const SelectWithState: FC<SelectProps> = (args) => {
  const [value, setValue] = useState<string | null>(pageData[0])
  return <Select {...args} value={value} onChange={setValue} />
}

export const Default: Story = {
  render: (args) => <SelectWithState {...args} />,
  args: {
    data: pageData,
    value: "Page 1",
  },
}

const SelectAndButtons: FC<SelectProps> = (args) => {
  return (
    <Group>
      <SelectWithState {...args} />
      <Button variant={"outline"} size={args.size}>
        Button of same size
      </Button>
      <ActionIcon matchFormSize icon={"stars"} size={args.size} />
    </Group>
  )
}

export const AlongsideButton: Story = {
  render: (args) => <SelectAndButtons {...args} />,
  args: {
    size: "xs",
  },
}

// const SelectAndButtonsMantine: FC<SelectProps> = (args) => {
//   return (
//     <>
//       <SelectWithState {...args} />
//       <MantineButton variant={"outline"} size={args.size}>
//         Button of same size
//       </MantineButton>
//       <MantineActionIcon size={args.size}>
//         <Icon name={"stars"} />
//       </MantineActionIcon>
//     </>
//   )
// }
//
// export const AlongsideButtonMantine: Story = {
//   render: (args) => <SelectAndButtonsMantine {...args} />,
//   args: {
//     size: "xs",
//   },
// }
