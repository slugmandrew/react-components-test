import { Meta, StoryObj } from "@storybook/react"
import { Title } from "./Title"
import { iconControl } from "storybook/mixins"

/**
 * Formpipe Paper story meta
 */
const meta = {
  title: "Formpipe/Title",
  component: Title,
  parameters: {
    layout: `padded`,
  },
  argTypes: {
    children: {
      control: "text",
      description: "The title text",
    },
    icon: {
      description: "The icon to display next to the title",
      table: {
        ...iconControl.table,
        type: { summary: "FormpipeIcon" },
      },
    },
    highlight: {
      control: {
        type: "text",
      },
      description: "Highlighted word within the title",
      table: {
        type: { summary: "text" },
        category: "Highlighting",
      },
    },
    color: {
      description: "The color of the highlighted word. Can be set to any color or custom color from the Formpipe theme",
      table: {
        type: { summary: `FormpipeColor` },
        category: "Highlighting",
      },
    },
    subtitle: {
      control: { type: "boolean" },
      description: "If the component should display as a subtitle",
      table: {
        type: { summary: "boolean" },
      },
    },
    firstMatch: {
      control: { type: "boolean" },
      description: "Only match the first instance of the highlighted word",
      table: {
        type: { summary: "boolean" },
      },
    },
    matchCase: {
      control: { type: "boolean" },
      description: "Match the case of the highlighted word",
      table: {
        type: { summary: "boolean" },
      },
    },
  },
} satisfies Meta<typeof Title>

export default meta

type Story = StoryObj<typeof Title>

/**
 *  Default story
 */
export const Default: Story = {
  args: {
    children: "Formpipe Title Example",
    icon: "arrow-up",
    color: "primary",
    subtitle: false,
    highlight: "Formpipe",
  },
}

/**
 *  Highlighting can be removed by setting the highlight to `undefined`
 */
export const NoHighlighting: Story = {
  args: {
    children: "Formpipe Title Example",
  },
}

/**
 *  Color can be set to any color from the theme, default is primary, but here it is set to `secondary`
 */
export const ThemeColor: Story = {
  args: {
    children: "Formpipe Title Example",
    color: "secondary",
    highlight: "Formpipe",
  },
}

/**
 *  Colors from the theme can be set to any custom color, here it is set to `lightblue`
 */
export const CustomThemeColor: Story = {
  args: {
    children: "Formpipe Title Example",
    color: "blue",
    highlight: "Formpipe",
  },
}

/**
 *  Icon can be set to any icon from the `IconType` enum, here it is set to `ThumbsUp`
 */
export const Icon: Story = {
  args: {
    children: "Formpipe Title Example",
    icon: "arrow-right",
    highlight: "Formpipe",
  },
}

/**
 *  Subtitle will display the title with a smaller font size
 */
export const Subtitle: Story = {
  args: {
    children: "Formpipe Title Example",
    subtitle: true,
    highlight: "Formpipe",
  },
}

/**
 *  Empty title string
 */
export const NoTitle: Story = {
  args: {
    children: "",
  },
}

/**
 *  One-word will show the whole title in the set color
 */
export const OneWord: Story = {
  args: {
    children: "Formpipe",
    highlight: "Formpipe",
  },
}

/**
 *  Long titles will be handled the same way as short titles
 */
export const LongTitle: Story = {
  args: {
    children: "Formpipe Title Example with a really long title to test how the component handles it",
    highlight: "Formpipe",
  },
}

/**
 *  When the title has quotations, it will be handled the same way as titles without quotations
 */
export const Quotation: Story = {
  args: {
    children: `"Formpipe Title Example" with quotations`,
    highlight: "Formpipe",
  },
}

/**
 *  When the title has quotations, it will be handled the same way as titles without quotations
 */
export const Welcome: Story = {
  args: {
    children: `Welcome Ben, what would you like to do today?`,
    highlight: "Ben",
  },
}

/**
 *  When the title has multiple matches, only the first will be highlighted by default
 */
export const MultipleMatchesDefault = {
  args: {
    children: `Formpipe, this is Formpipe`,
    highlight: "Formpipe",
  },
}

/**
 *  When the title has multiple matches, you can specify global highlighting
 */
export const MultipleMatchesAll = {
  args: {
    children: `Formpipe, this is Formpipe`,
    highlight: "Formpipe",
    firstMatch: false,
  },
}

/**
 *  The matching should ignore case
 */
export const CaseInsensitiveDefault = {
  args: {
    children: `Formpipe, this is formpipe`,
    highlight: "formpipe",
  },
}
/**
 *  The matching should ignore case
 */
export const CaseSensitive = {
  args: {
    children: `Formpipe, this is formpipe`,
    highlight: "formpipe",
    matchCase: true,
  },
}
