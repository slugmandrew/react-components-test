import type { Meta, StoryObj   } from '@storybook/react';
import { Button } from './Button';
import { expect, fn, userEvent, within } from "@storybook/test"

/**
 * Formpipe Button story meta
 */
const meta: Meta<typeof Button> = {
  title: 'Components/Button',
  component: Button,
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 *  Primary story
 */
export const Primary: Story = {
  args: {
    size: 'md',
    color: 'primary',
    children: 'FormpipeUI Button Primary',
  },
};

/**
 *  Secondary story
 */
export const Secondary: Story = {
  args: {
    size: 'md',
    color: 'secondary',
    children: 'FormpipeUI Button Secondary',
  },
};

/**
 *  Filled story
 */
export const Filled: Story = {
  args: {
    size: 'md',
    color: 'primary',
    children: 'FormpipeUI Button Subtle',
    variant: 'filled'
  },
};

/**
 *  Outlined story
 */
export const Outlined: Story = {
  args: {
    size: 'md',
    children: 'FormpipeUI Button Outlined',
    variant: 'outline'
  },
};

/**
 *  Subtle story
 */
export const Subtle: Story = {
  args: {
    size: 'md',
    color: 'primary',
    children: 'FormpipeUI Button Subtle',
    variant: 'subtle'
  },
};

/**
 *  Large story
 */
export const Large: Story = {
  args: {
    size: 'lg',
    children: 'FormpipeUI Button Large'
  },
};

/**
 *  Small story
 */
export const Small: Story = {
  args: {
    size: 'sm',
    children: 'FormpipeUI Button Small'
  },
};
/**
 *  Disabled story
 */
export const Disabled: Story = {
  args: {
    size: 'md',
    color: 'primary',
    children: 'FormpipeUI Button Disabled',
    disabled: true,
  },
};

/**
 *  Hover story
 */
export const Hover: Story = {
  args: {
    size: 'md',
    color: 'primary',
    children: 'FormpipeUI Button Hover',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button');
    await userEvent.hover(button);
  },
};