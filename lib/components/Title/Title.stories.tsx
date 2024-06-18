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
        title: "FormpipeUI Title Example",
    },
};

/**
 *  Order of 1 shows the title as a h1
 */
export const Order: Story = {
    args: {
        title: "FormpipeUI Title Example",
        order: 1,
    },
};

/**
 *  Color can be set to any color from the theme, default is primary, but here it is set to secondary
 */
export const ThemeColor: Story = {
    args: {
        title: "FormpipeUI Title Example",
        color: "secondary",
    },
};

/**
 *  Color can be set to any default mantine color, here it is set to cyan. Yes, that's apparently cyan
 */
export const MantineColor: Story = {
    args: {
        title: "FormpipeUI Title Example",
        color: "cyan",
    },
};

/**
 * Color can be set to any hex color value as well, here it is set to an actual cyan
 * */
export const HexColor: Story = {
    args: {
        title: "FormpipeUI Title Example",
        color: "#00FFFF",
    },
};

/**
 *  Empty color should still show the default color
 */
export const EmptyColor: Story = {
    args: {
        title: "FormpipeUI Title Example",
        color: "",
    },
};

/**
 *  No title still uses space, would not recommend doing this though
 */
export const NoTitle: Story = {
    args: {
        title: "",
    },
};

/**
 *  One-word will show the whole title in the set color
 */
export const OneWord: Story = {
    args: {
        title: "FormpipeUI",
    },
};

/**
 *  Long titles will be handled the same way as short titles
 */
export const LongTitle: Story = {
    args: {
        title: "FormpipeUI Title Example with a really long title to test how the component handles it",
    },
};

/**
 *  When the title has quotations, it will be handled the same way as titles without quotations
 */
export const Quotation: Story = {
    args: {
        title: `"FormpipeUI Title Example" with quotations`,
    },
};