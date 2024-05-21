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
    children: 'Formpipe Button Primary',
  },
};

/**
 *  Secondary story
 */
export const Secondary: Story = {
  args: {
    size: 'md',
    color: 'secondary',
    children: 'Formpipe Button Secondary',
  },
};

/**
 *  Light story
 */
export const Light: Story = {
  args: {
    size: 'md',
    color: 'primary',
    children: 'Formpipe Button Light',
    variant: 'light'
  },
};

/**
 *  Outlined story
 */
export const Outlined: Story = {
  args: {
    size: 'md',
    children: 'Formpipe Button Outlined',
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
    children: 'Formpipe Button Subtle',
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
    children: 'Formpipe Button Transparent',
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
    children: 'Formpipe Button White',
    variant: 'white'
  },
};

/**
 *  Large story
 */
export const Large: Story = {
  args: {
    size: 'lg',
    children: 'Formpipe Button Large'
  },
};

/**
 *  Small story
 */
export const Small: Story = {
  args: {
    size: 'sm',
    children: 'Formpipe Button Small'
  },
};

/**
 *  Compact story
 */
export const Compact: Story = {
  args: {
    size: 'compact-md',
    children: 'Formpipe Button Compact'
  },
};
