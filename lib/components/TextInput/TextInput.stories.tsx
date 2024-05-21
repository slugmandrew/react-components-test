import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from "@storybook/test"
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
    label: "FormpipeUI Text Input",
  },
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)

    const emailInput = canvas.getByLabelText('FormpipeUI Text Input', {
      selector: 'input',
    });

    await userEvent.type(emailInput, 'Formpipe Text Input Default', {
      delay: 100,
    });

    expect(emailInput).toHaveDisplayValue('Formpipe Text Input Default')
  }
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
    labelProps: { label: 'FormpipeUI Text Input' }
  },
};

/**
 *  With Description story
 */
export const WithDescription: Story = {
  args: {
    placeholder: 'Test placeholder...',
    description: 'This is a test description sentence.'
  },
};
