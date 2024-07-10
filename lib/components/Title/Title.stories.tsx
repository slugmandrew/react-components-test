import {Meta, StoryObj} from "@storybook/react";
import {Title} from "./Title";
import {IconType} from "../../global/Constants";
import {colors} from "../../global/FormpipeThemeProvider";

/**
 * Formpipe Paper story meta
 */
const meta = {
    title: 'Components/Title',
    component: Title,
    parameters: {
        layout: `padded`,
    },
    argTypes: {
        children: {
            control: 'text',
            description: "The title text",
        },
        icon: {
            control: { type: 'select', labels: {"None": undefined} },
            options: [undefined , ...Object.values(IconType)],
            description: "The icon to display next to the title",
            table: {
                type: { summary: 'IconType', detail: Object.values(IconType).toString() },
            },
        },
        highlightedIndex: {
            control: {
                type: 'number',
                min: 0,
            },
            description: "The index of the word to highlight",
            table: {
                type: { summary: 'number' },
                category: "Highlighting",
            }
        },
        color: {
            control: {
                type: 'select',
                options: Object.keys(colors).toString()
            },
            description: "The color of the highlighted word. Can be set to any color or custom color from the Formpipe theme",
            table: {
                type: { summary: `FormpipeColor`, detail: Object.keys(colors).toString() },
                category: "Highlighting",
            }
        },
        subtitle: {
            control: { type: 'boolean'},
            description: "If the component should display as a subtitle",
            table: {
                type: { summary: 'boolean' },

            }
        },
    }
} satisfies Meta<typeof Title>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 *  Default story
 */
export const Default: Story = {
    args: {
        children: "FormpipeUI Title Example",
        icon: IconType.FileCreate,
        highlightedIndex: 0,
        color: "primary",
        subtitle: false,
    },
};

/**
 *  Highlighting can be moved to any word in the title by setting the index to the word's position starting from 0
 */
export const HighlightingIndex: Story = {
    args: {
        children: "FormpipeUI Title Example",
        highlightedIndex: 1,
    },
};

/**
 *  Highlighting can be removed by setting the index to `undefined`
 */
export const NoHighlighting: Story = {
    args: {
        children: "FormpipeUI Title Example",
    },
};

/**
 *  Color can be set to any color from the theme, default is primary, but here it is set to `secondary`
 */
export const ThemeColor: Story = {
    args: {
        children: "FormpipeUI Title Example",
        highlightedIndex: 0,
        color: "secondary",
    },
};

/**
 *  Colors from the theme can be set to any custom color, here it is set to `lightblue`
 */
export const CustomThemeColor: Story = {
    args: {
        children: "FormpipeUI Title Example",
        highlightedIndex: 0,
        color: "lightblue",
    },
};

/**
 *  Icon can be set to any icon from the `IconType` enum, here it is set to `ThumbsUp`
 */
export const Icon: Story = {
    args: {
        children: "FormpipeUI Title Example",
        icon: IconType.ThumbsUp,
        highlightedIndex: 0,
    },
};

/**
 *  Subtitle will display the title with a smaller font size
 */
export const Subtitle: Story = {
    args: {
        children: "FormpipeUI Title Example",
        highlightedIndex: 0,
        subtitle: true,
    },
};

/**
 *  Empty title string
 */
export const NoTitle: Story = {
    args: {
        children: "",
    },
};

/**
 *  One-word will show the whole title in the set color
 */
export const OneWord: Story = {
    args: {
        children: "FormpipeUI",
        highlightedIndex: 0,
    },
};

/**
 *  Long titles will be handled the same way as short titles
 */
export const LongTitle: Story = {
    args: {
        children: "FormpipeUI Title Example with a really long title to test how the component handles it",
        highlightedIndex: 0,
    },
};

/**
 *  When the title has quotations, it will be handled the same way as titles without quotations
 */
export const Quotation: Story = {
    args: {
        children: `"FormpipeUI Title Example" with quotations`,
        highlightedIndex: 0,
    },
};