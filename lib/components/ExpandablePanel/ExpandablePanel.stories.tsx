import { ReactNode } from "react"
import type { Meta, StoryObj } from '@storybook/react'
import { fn } from '@storybook/test'
import { ExpandablePanel } from './ExpandablePanel'
import { Flex, Text } from "@mantine/core"
import { IconType } from "../../global/Constants"

/** Mock child component */
const MockChild: ReactNode =
  <Flex justify="center" direction="column">
    <Text size="xl">FormpipeUI Expandable Panel Mock Content</Text>
    <Text size="sm">Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</Text>
  </Flex>

/**
 * Formpipe Expandable Panel story meta
 */
const meta = {
  title: 'Components/ExpandablePanel',
  component: ExpandablePanel,
} satisfies Meta<typeof ExpandablePanel>

export default meta
type Story = StoryObj<typeof meta>

/**
 *  Default story
 */
export const Default: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    children: MockChild,
    width: 600,
  },
}

/**
 *  Disabled story
 */
export const Disabled: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    children: MockChild,
    width: 600,
    disabled: true,
  },
}

/**
 *  No Shadow story
 */
export const NoShadow: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    children: MockChild,
    width: 600,
    shadow: false,
  },
}

/**
 *  With Subtitle story
 */
export const WithSubtitle: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    children: MockChild,
    width: 600,
    subtitle: 'FormpipeUI Expandable Panel Subtitle',
  },
}

/**
 *  Large Title story
 */
export const LargeTitle: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    children: MockChild,
    width: 600,
    titleOrder: 1,
  },
}

/**
 *  With Large Subtitle story
 */
export const WithLargeSubtitle: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    children: MockChild,
    width: 600,
    titleOrder: 1,
    subtitle: 'FormpipeUI Expandable Panel Subtitle',
    subtitleOrder: 3,
  },
}

/**
 *  Long Title story
 */
export const LongTitle: Story = {
  args: {
    title: "FormpipeUI Expandable Panel With An Extremely Long Title To See How The Component Renders",
    children: MockChild,
    width: 600,
  },
}

/**
 *  With Long Subtitle story
 */
export const WithLongSubtitle: Story = {
  args: {
    title: "FormpipeUI Expandable Panel With An Extremely Long Title To See How The Component Renders",
    subtitle: 'FormpipeUI Expandable Panel With An Extremely Long Subtitle To See How The Component Renders FormpipeUI Expandable Panel With An Extremely Long Subtitle To See How The Component Renders',
    children: MockChild,
    width: 600,
  },
}

/**
 *  Fixed Width story
 */
export const FixedWidth: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    children: MockChild,
    width: "300px",
  },
}

/**
 *  Full Width story
 */
export const FullWidth: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    children: MockChild,
    width: 600,
    fullWidth: true,
  },
}

/**
 *  With Actions story
 */
export const WithActions: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    children: MockChild,
    width: 600,
    actions: [
      {
        label: "Test Action 1",
        iconType: IconType.Download,
        callback: fn,
      },
      {
        label: "Test Action 2",
        iconType: IconType.FileReplace,
        callback: fn,
      }
    ]
  },
}

/**
 *  Collapse On Click Away story
 */
export const CollapseOnClickAway: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    children: MockChild,
    width: 600,
    collapseOnClickAway: true,
  },
}

/**
 *  No Children story
 */
export const NoChildren: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    width: 600,
  },
}
