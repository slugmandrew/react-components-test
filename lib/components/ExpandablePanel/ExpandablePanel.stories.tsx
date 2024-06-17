import { ReactNode } from "react"
import type { Meta, StoryObj } from '@storybook/react';
import { ExpandablePanel } from './ExpandablePanel';
import { Flex, Text } from "@mantine/core"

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
} satisfies Meta<typeof ExpandablePanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 *  Default story
 */
export const Default: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    children: MockChild
  },
};
