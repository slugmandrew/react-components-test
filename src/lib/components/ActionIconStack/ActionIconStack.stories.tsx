import type { Meta, StoryObj } from "@storybook/react-vite"
import { ActionIconStack, IconStackProps } from "./ActionIconStack"
import { sizeControl, variantControl, iconsArrayControl, sampleIcons } from "../../../storybook/mixins"

const meta = {
  title: "Formpipe/ActionIconStack",
  component: ActionIconStack,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    icons: iconsArrayControl,
    size: sizeControl,
    variant: variantControl,
  },
} satisfies Meta<typeof ActionIconStack>

export default meta
type Story = StoryObj<typeof ActionIconStack>

export const Default: Story = {
  args: {
    icons: sampleIcons as IconStackProps[],
  },
}

export const Filled: Story = {
  args: {
    icons: sampleIcons as IconStackProps[],
    variant: "filled",
  },
}

export const FilledDisabled: Story = {
  args: {
    icons: sampleIcons as IconStackProps[],
    variant: "filled",
    disabled: true,
  },
}

export const Outline: Story = {
  args: {
    icons: sampleIcons as IconStackProps[],
    variant: "outline",
  },
}

export const OutlineDisabled: Story = {
  args: {
    icons: sampleIcons as IconStackProps[],
    variant: "outline",
    disabled: true,
  },
}

export const Subtle: Story = {
  args: {
    icons: sampleIcons as IconStackProps[],
    variant: "subtle",
  },
}

export const SubtleDisabled: Story = {
  args: {
    icons: sampleIcons as IconStackProps[],
    variant: "subtle",
    disabled: true,
  },
}

/**
 * Sizes
 */

export const ExtraSmall: Story = {
  args: {
    icons: sampleIcons as IconStackProps[],
    size: "xs",
  },
}

export const Small: Story = {
  args: {
    icons: sampleIcons as IconStackProps[],
    size: "sm",
  },
}

export const Medium: Story = {
  args: {
    icons: sampleIcons as IconStackProps[],
    size: "md",
  },
}

export const Large: Story = {
  args: {
    icons: sampleIcons as IconStackProps[],
    size: "lg",
  },
}

export const ExtraLarge: Story = {
  args: {
    icons: sampleIcons as IconStackProps[],
    size: "xl",
  },
}
