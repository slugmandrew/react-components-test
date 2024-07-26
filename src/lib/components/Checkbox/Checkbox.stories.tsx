import type { Meta, StoryObj } from "@storybook/react"
import { Checkbox } from "@mantine/core"

/**
 * Checkbox is showcased here with some simple examples.
 *
 * We do not have our own Checkbox component as it is not needed. Simply using the Mantine checkbox will use the
 * correct styles, as set in the theme.
 */
const meta = {
  component: Checkbox,
  title: "Components/Checkbox",
  parameters: {
    layout: "padded",
  },
  argTypes: {
    checked: { control: "boolean" },
    indeterminate: { control: "boolean" },
    disabled: { control: "boolean" },
    label: { control: "text" },
    labelPosition: { control: "inline-radio", options: ["right", "left"] },
    description: { control: "text" },
    error: { control: "text" },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
  },
  decorators: [
    (Story) => (
      <div style={{ margin: 10 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Checkbox>

export default meta

type Story = StoryObj<typeof meta>

/**
 *  Default story
 */
export const Default: Story = {}

/**
 *  Checked story
 */
export const Checked: Story = {
  args: {
    checked: true,
  },
}

/**
 *  Indeterminate story
 */
export const Indeterminate: Story = {
  args: {
    indeterminate: true,
  },
}

/**
 *  Disabled story
 */
export const Disabled: Story = {
  args: {
    disabled: true,
  },
}

/**
 *  With Label story
 */
export const WithLabel: Story = {
  args: {
    label: "FormpipeUI Checkbox",
  },
}

/**
 *  With Label Left story
 */
export const WithLabelLeft: Story = {
  args: {
    label: "FormpipeUI Checkbox",
    labelPosition: "left",
  },
}

/**
 *  With Description story
 */
export const WithDescription: Story = {
  args: {
    label: "FormpipeUI Checkbox",
    description: "FormpipeUI Checkbox description example text",
  },
}

/**
 *  With Error story
 */
export const WithError: Story = {
  args: {
    label: "FormpipeUI Checkbox",
    error: "There is something wrong!",
  },
}

/**
 *  With Size Large story
 */
export const Large = {
  args: {
    label: "FormpipeUI Large Checkbox",
    error: "There is something wrong!",
    description: "FormpipeUI Checkbox description example text",
    size: "lg",
  },
}
