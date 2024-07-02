import {Meta, StoryObj} from "@storybook/react";
import {Title} from "./Title";

/**
 * Formpipe Paper story meta
 */
const meta = {
    title: 'Components/Title',
    component: Title,
    parameters: {
        layout: `padded`,
    },
} satisfies Meta<typeof Title>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 *  Default story
 */
export const Default: Story = {
    args: {
        children: "FormpipeUI Title Example",
        color: "primary",
        size: 3,
        highlightedIndex: 0,
    },
    argTypes: {
        children: {
            control: 'text',
            description: "The title text",
        },
        color: {
            control: {
                type: 'select',
                options: ['primary', 'secondary', 'lightblue', 'teal', 'green', 'yellowgreen', 'yellow', 'orange', 'red', 'pink']
            },
            description: "The color of the title. Can be set to any color or custom color from the Formpipe theme",
            table: {
                type: { summary: `FormpipeColor` },
            }
        },
        size: {
            control: {
                type: 'range',
                min: 1,
                max: 6
            },
            description: "The size of the title from 1 to 6 to display H1 to H6",
            table: {
                type: { summary: '1 | 2 | 3 | 4 | 5 | 6' },
            }
        },
        highlightedIndex: {
            control: {
                type: 'number',
                min: 0,
            },
            description: "The index of the word to highlight",
            table: {
                type: { summary: 'number | null' },
            }
        },
    }
};

/**
 *  Order of 1 shows the title as a h1
 */
export const Order: Story = {
    ...Default,
    args: {
        children: "FormpipeUI Title Example",
        size: 1,
    },
};

/**
 *  Color can be set to any color from the theme, default is primary, but here it is set to secondary
 */
export const ThemeColor: Story = {
    ...Default,
    args: {
        children: "FormpipeUI Title Example",
        color: "secondary",
    },
};

/**
 *  Colors from the theme can be set to any custom color, here it is set to "lightblue"
 */
export const CustomThemeColor: Story = {
    ...Default,
    args: {
        children: "FormpipeUI Title Example",
        color: "lightblue",
    },
};

/**
 *  Highlighting can be removed by setting the index to `null`
 */
export const NoHighlighting: Story = {
    args: {
        children: "FormpipeUI Title Example",
        highlightedIndex: null,
    },
};

/**
 *  Highlighting can be moved to any word in the title by setting the index to the word's position starting from 0
 */
export const HighlightingIndex: Story = {
    ...Default,
    args: {
        children: "FormpipeUI Title Example",
        highlightedIndex: 1,
    },
};

/**
 *  Empty title string
 */
export const NoTitle: Story = {
    ...Default,
    args: {
        children: "",
    },
};

/**
 *  One-word will show the whole title in the set color
 */
export const OneWord: Story = {
    ...Default,
    args: {
        children: "FormpipeUI",
    },
};

/**
 *  Long titles will be handled the same way as short titles
 */
export const LongTitle: Story = {
    ...Default,
    args: {
        children: "FormpipeUI Title Example with a really long title to test how the component handles it",
    },
};

/**
 *  When the title has quotations, it will be handled the same way as titles without quotations
 */
export const Quotation: Story = {
    ...Default,
    args: {
        children: `"FormpipeUI Title Example" with quotations`,
    },
};