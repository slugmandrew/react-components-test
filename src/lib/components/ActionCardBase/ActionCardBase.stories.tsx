import { Meta, StoryObj } from "@storybook/react"
import { ActionCardBase } from "./ActionCardBase"
import { fn, within } from "@storybook/test"
import { Title } from "lib/main"

const meta = {
  title: "Formpipe/ActionCardBase",
  component: ActionCardBase,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    action: {
      control: false,
      description: "The action to run when the card is clicked",
      table: {
        category: "Primary Action",
      },
    },
    featured: {
      control: "boolean",
      description: "Whether the card is a call to action",
      table: {
        category: "Toggles",
      },
    },
    disabled: {
      control: "boolean",
      description: "Whether the card is disabled",
      table: {
        category: "Toggles",
      },
    },
    modified: {
      control: "boolean",
      description: "Whether the card represents a thing in a modified state",
      table: {
        category: "Toggles",
      },
    },
  },
} satisfies Meta<typeof ActionCardBase>

export default meta
type Story = StoryObj<typeof ActionCardBase>

export const TwoTextSections: Story = {
  args: {
    topSection: <div>Top Section</div>,
    bottomSection: <div>Bottom Section</div>,
    action: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
  },
}

export const MultipleLines: Story = {
  args: {
    topSection: <div>Top Section</div>,
    bottomSection: <div>Bottom Section is really long and goes onto two lines</div>,
    action: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
  },
}

export const LargeTopText: Story = {
  args: {
    topSection: <Title>Top Section</Title>,
    bottomSection: <div>Bottom Section</div>,
    action: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
  },
}

export const LargeBottomText: Story = {
  args: {
    topSection: <div>Top Section</div>,
    bottomSection: <Title>Bottom Section</Title>,
    action: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
  },
}

// Don't do this! This is just here to check behaviour isn't mental
export const LargeTopAndBottomText: Story = {
  args: {
    topSection: <Title>Top Section</Title>,
    bottomSection: <Title>Bottom Section</Title>,
    action: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
  },
}

// Don't do this! This is just here to check behaviour isn't mental
export const TextOverflow: Story = {
  args: {
    topSection: <Title>Top Section</Title>,
    bottomSection: <Title>Bottom Section is TOO BIG</Title>,
    action: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
  },
}

// A card that is featured will have a purple background and white text
export const FeaturedCard: Story = {
  args: {
    ...TwoTextSections.args,
    featured: true,
  },
}

// a card that is modified will have a purple glow around it
export const ModifiedCard: Story = {
  args: {
    ...TwoTextSections.args,
    modified: true,
  },
}

// A card that is disabled will have a gray background and gray text
export const DisabledCard: Story = {
  args: {
    ...TwoTextSections.args,
    disabled: true,
  },
}

// A narrow card will be 18rem wide instead of 22rem
export const NarrowCard: Story = {
  args: {
    ...TwoTextSections.args,
    narrow: true,
  },
}
