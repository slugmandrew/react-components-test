import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';

/**
 * Formpipe Button story meta
 */
const meta = {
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
 *  Light story
 */
export const Light: Story = {
  args: {
    size: 'md',
    color: 'primary',
    children: 'FormpipeUI Button Light',
    variant: 'light'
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
 *  Transparent story
 */
export const Transparent: Story = {
  args: {
    size: 'md',
    color: 'primary',
    children: 'FormpipeUI Button Transparent',
    variant: 'transparent'
  },
};

/**
 *  White story
 */
export const White: Story = {
  args: {
    size: 'md',
    color: 'primary',
    children: 'FormpipeUI Button White',
    variant: 'white'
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
 *  Compact story
 */
export const Compact: Story = {
  args: {
    size: 'compact-md',
    children: 'FormpipeUI Button Compact'
  },
};
