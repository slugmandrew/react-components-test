import type { Meta, StoryObj } from "@storybook/react"
import { ActionIconStack } from "./ActionIconStack"
import { iconControl, sizeControl, variantControl } from "../../../storybook/mixins"
import { Icon } from "../Icon/Icon"

const meta = {
  title: "Formpipe/ActionIconStack",
  component: ActionIconStack,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    icons: iconControl,
    size: sizeControl,
    variant: variantControl,
  },
} satisfies Meta<typeof ActionIconStack>

export default meta
type Story = StoryObj<typeof ActionIconStack>

export const Default: Story = {
  args: {
    icons: [<Icon name={"rocket"} size={"xs"} transform={{ y: -4, x: -7 }} />, <Icon name={"arrow-right"} size={"sm"} transform={{ y: 4, x: 5 }} />],
  },
}

export const Filled: Story = {
  args: {
    icons: [<Icon name={"rocket"} size={"xs"} transform={{ y: -4, x: -7 }} />, <Icon name={"arrow-right"} size={"sm"} transform={{ y: 4, x: 5 }} />],
    variant: "filled",
  },
}

export const FilledDisabled: Story = {
  args: {
    icons: [<Icon name={"rocket"} size={"xs"} transform={{ y: -4, x: -7 }} />, <Icon name={"arrow-right"} size={"sm"} transform={{ y: 4, x: 5 }} />],
    variant: "filled",
    disabled: true,
  },
}

export const Outline: Story = {
  args: {
    icons: [<Icon name={"rocket"} size={"xs"} transform={{ y: -4, x: -7 }} />, <Icon name={"arrow-right"} size={"sm"} transform={{ y: 4, x: 5 }} />],
    variant: "outline",
  },
}

export const OutlineDisabled: Story = {
  args: {
    icons: [<Icon name={"rocket"} size={"xs"} transform={{ y: -4, x: -7 }} />, <Icon name={"arrow-right"} size={"sm"} transform={{ y: 4, x: 5 }} />],
    variant: "outline",
    disabled: true,
  },
}

export const Subtle: Story = {
  args: {
    icons: [<Icon name={"rocket"} size={"xs"} transform={{ y: -4, x: -7 }} />, <Icon name={"arrow-right"} size={"sm"} transform={{ y: 4, x: 5 }} />],
    variant: "subtle",
  },
}

export const SubtleDisabled: Story = {
  args: {
    icons: [<Icon name={"rocket"} size={"xs"} transform={{ y: -4, x: -7 }} />, <Icon name={"arrow-right"} size={"sm"} transform={{ y: 4, x: 5 }} />],
    variant: "subtle",
    disabled: true,
  },
}

/**
 * Sizes
 */

export const ExtraSmall: Story = {
  args: {
    icons: [<Icon name={"rocket"} size={"xs"} transform={{ y: -4, x: -7 }} />, <Icon name={"arrow-right"} size={"sm"} transform={{ y: 4, x: 5 }} />],
    size: "xs",
  },
}

export const Small: Story = {
  args: {
    icons: [<Icon name={"rocket"} size={"xs"} transform={{ y: -4, x: -7 }} />, <Icon name={"arrow-right"} size={"sm"} transform={{ y: 4, x: 5 }} />],
    size: "sm",
  },
}

export const Medium: Story = {
  args: {
    icons: [<Icon name={"rocket"} size={"xs"} transform={{ y: -4, x: -7 }} />, <Icon name={"arrow-right"} size={"sm"} transform={{ y: 4, x: 5 }} />],
    size: "md",
  },
}

export const Large: Story = {
  args: {
    icons: [<Icon name={"rocket"} size={"xs"} transform={{ y: -4, x: -7 }} />, <Icon name={"arrow-right"} size={"sm"} transform={{ y: 4, x: 5 }} />],
    size: "lg",
  },
}

export const ExtraLarge: Story = {
  args: {
    icons: [<Icon name={"rocket"} size={"xs"} transform={{ y: -4, x: -7 }} />, <Icon name={"arrow-right"} size={"sm"} transform={{ y: 4, x: 5 }} />],
    size: "xl",
  },
}
