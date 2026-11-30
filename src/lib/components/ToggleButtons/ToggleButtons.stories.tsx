import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { useState } from "react"
import { ToggleButtons } from "./ToggleButtons"

const meta = {
  title: "Lasernet/ToggleButtons",
  component: ToggleButtons,
  parameters: {
    layout: "centered",
  },
  args: {
    label: "View",
    value: "grid",
    options: [
      { value: "grid", label: "Grid", icon: "table-cells" },
      { value: "list", label: "List", icon: "list-ul" },
    ],
    onChange: fn(),
  },
  render: (args) => {
    const [value, setValue] = useState(args.value)
    return (
      <ToggleButtons
        {...args}
        value={value}
        onChange={(nextValue) => {
          args.onChange(nextValue)
          setValue(nextValue)
        }}
      />
    )
  },
} satisfies Meta<typeof ToggleButtons>

export default meta
type Story = StoryObj<typeof ToggleButtons>

/**
 * Variants
 */
export const Default: Story = {}

export const ExtraSmall: Story = {
  args: {
    size: "xs",
  },
}

export const ExtraLarge: Story = {
  args: {
    size: "xl",
  },
}
