import { useState } from "react"
import type { Meta, StoryObj } from '@storybook/react';
import { Checkbox } from './Checkbox';

/**
 * Formpipe Checkbox story meta
 */
const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  args: {
    color: 'secondary',
    size: '10px',
    checked: false,
    indeterminate: false,
    label: '',
    labelPosition: 'right',
    description: '',
    error: '',
  },
  argTypes: {
    checked: {
      control: { type: "boolean" },
      description: "Checked state of input",
      table: {
        type: { summary: "boolean" }
      }
    },
    indeterminate: {
      control: { type: "boolean" },
      description: "Whether checkbox state is indeterminate",
      table: {
        type: { summary: "boolean" }
      }
    },
    color: {
      control: { type: "select" },
      options: ["primary", "secondary", "navy", "blue", "teal", "green", "yellow", "orange", "red", "pink", "gray", "dark"],
      description: 'Input background color in checked state',
      table: {
        type: { summary: "FormpipeColor", detail: 'primary,secondary,navy,blue,teal,green,yellow,orange,red,pink,gray,dark' }
      }
    },
    label: {
      control: { type: 'text' },
      description: "Label text for checkbox",
      table: {
        type: { summary: "string" }
      }
    },
    labelPosition: {
      control: { type: 'select' },
      description: "Label text position for checkbox",
      options: ["left", "right"],
      table: {
        type: { summary: "left | right" }
      }
    },
    description: {
      control: { type: 'text' },
      description: "Description text for checkbox",
      table: {
        type: { summary: "string" }
      }
    },
    error: {
      control: { type: 'text' },
      description: "Error message text for checkbox",
      table: {
        type: { summary: "string" }
      }
    },
    size: {
      control: { type: 'select' },
      description: "Error message text for checkbox",
      options: [undefined, 'xs', 'md', 'lg', 'xl', '20px'],
      table: {
        type: { summary: "FormpipeSize", detail: `'xs' | 'md' | 'lg' | 'xl' | string` }
      }
    },
    onChange: {
      description: "Callback handler for input state changes",
      table: {
        type: { summary: "(value: boolean) => void" }
      }
    }
  },
  parameters: {
    layout: 'padded',
  },
  decorators: [
    (Story) => (
      <div style={{ margin: 10 }}>
        <Story />
      </div>
    ),
  ],
  render: (args) => {
    const [mockChecked, setMockChecked] = useState<boolean>(args.checked ?? false)
    return <Checkbox {...args} checked={mockChecked} onChange={(value) => setMockChecked(value)}/>
  }
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 *  Default story
 */
export const Default: Story = {
  args: {
    checked: false
  },
};

/**
 *  Checked story
 */
export const Checked: Story = {
  args: {
    checked: true
  },
};

/**
 *  Indeterminate story
 */
export const Indeterminate: Story = {
  args: {
    indeterminate: true
  },
};

/**
 *  Primary Color story
 */
export const PrimaryColor: Story = {
  args: {
    checked: true,
    color: 'primary'
  },
};

/**
 *  With Label story
 */
export const WithLabel: Story = {
  args: {
    label: "FormpipeUI Checkbox",
  },
};

/**
 *  With Label Left story
 */
export const WithLabelLeft: Story = {
  args: {
    label: "FormpipeUI Checkbox",
    labelPosition: "left",
  },
};

/**
 *  With Description story
 */
export const WithDescription: Story = {
  args: {
    label: "FormpipeUI Checkbox",
    description: "FormpipeUI Checkbox description text",
  },
};

/**
 *  With Error story
 */
export const WithError: Story = {
  args: {
    label: "FormpipeUI Checkbox",
    error: "FormpipeUI Checkbox error message text",
  },
};

/**
 *  With Size Large story
 */
export const WithSizeLarge: Story = {
  args: {
    size: 'lg',
    checked: true,
    label: 'Large checkbox example'
  },
};

