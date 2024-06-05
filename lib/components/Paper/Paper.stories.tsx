import { ReactNode } from "react"
import type { Meta, StoryObj } from '@storybook/react';
import { Paper } from './Paper';
import { Flex, Text } from "@mantine/core"

/** Mock child component */
const MockChild: ReactNode =
  <Flex justify="center" p={10} direction="column">
    <Text size="xl">FormpipeUI Paper</Text>
    <Text size="sm">Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</Text>
  </Flex>

/**
 * Formpipe Paper story meta
 */
const meta = {
  title: 'Components/Paper',
  component: Paper,
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof Paper>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 *  Default story
 */
export const Default: Story = {
  args: {
    children: MockChild
  },
};

/**
 *  With Border story
 */
export const WithBorder: Story = {
  args: {
    withBorder: true,
    children: MockChild
  },
};

/**
 *  With Border & Radius story
 */
export const WithBorderAndRadius: Story = {
  args: {
    withBorder: true,
    radius: 50,
    children: MockChild
  },
};

/**
 *  With Shadow story
 */
export const WithShadow: Story = {
  args: {
    withBorder: true,
    shadow: 'sm',
    children: MockChild
  },
};
