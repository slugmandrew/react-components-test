import type { Meta, StoryObj } from '@storybook/react';
import { TextInput } from './TextInput';

/**
 * Formpipe Text Input story meta
 */
const meta = {
  title: 'Components/TextInput',
  component: TextInput,
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof TextInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 *  Default story
 */
export const Default: Story = {
  args: {
    value: 'Formpipe Text Input Default',
  },
};

/**
 *  Disabled story
 */
export const Disabled: Story = {
  args: {
    value: 'Formpipe Text Input Disabled',
    disabled: true
  },
};

/**
 *  Placeholder story
 */
export const Placeholder: Story = {
  args: {
    placeholder: 'Test placeholder...',
  },
};

/**
 *  Error story
 */
export const Error: Story = {
  args: {
    placeholder: 'Test placeholder...',
    error: 'This is a test error message'
  },
};

/**
 *  With Label story
 */
export const WithLabel: Story = {
  args: {
    placeholder: 'Test placeholder...',
    labelProps: { label: 'Test Label' }
  },
};

/**
 *  With Description story
 */
export const WithDescription: Story = {
  args: {
    placeholder: 'Test placeholder...',
    description: 'This is a test description sentence'
  },
};
