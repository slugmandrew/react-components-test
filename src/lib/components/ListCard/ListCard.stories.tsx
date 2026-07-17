import { fn } from "storybook/test"
import { ListCard } from "./ListCard"
import { Meta, StoryObj } from "@storybook/react-vite"
import { iconControl } from "../../../storybook/mixins"

/**
 * ListCard is showcased here with some simple examples.
 */
const meta = {
  component: ListCard,
  title: "Formpipe/Cards/ListCard",
  argTypes: {
    text: {
      control: "text",
      description: "The main title text",
    },
    secondaryText: {
      control: "text",
      description: "The secondary text, shows under the title",
    },
    onClick: {
      control: false,
      description: "The action to run when the card is clicked",
    },
    icon: {
      description: "The icon to display next to the title",
      table: { ...iconControl.table },
    },
  },
  args: {
    text: "List Card",
    secondaryText: "This is some additional text",
    icon: "circle-info",
    onClick: fn(),
    secondaryActions: [
      { icon: "pen-to-square", label: "Edit", onClick: fn() },
      { icon: "copy", label: "Clone", onClick: fn() },
      { icon: "trash-can", label: "Delete", onClick: fn() },
    ],
  },
} satisfies Meta<typeof ListCard>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithLongText: Story = {
  args: {
    ...Default.args,
    text: "This is a very long title that should be truncated with an ellipsis if it exceeds the width of the card",
    secondaryText: "This is some additional information that is also quite long and should be truncated with an ellipsis if it exceeds the width of the card",
  },
}

export const NotClickable: Story = {
  args: {
    text: "Even if it has no main action, it can still have secondary ones.",
    onClick: undefined,
  },
}

export const Featured: Story = {
  args: {
    featured: true,
  },
}

export const Disabled: Story = {
  args: {
    disabled: true,
  },
}

export const Modified: Story = {
  args: {
    modified: true,
  },
}

export const Active: Story = {
  args: {
    active: true,
  },
}

export const ModifiedAndActive: Story = {
  args: {
    modified: true,
    active: true,
  },
}
