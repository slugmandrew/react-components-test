import type { Meta, StoryObj } from "@storybook/react"
import { StatCard, StatCardProps } from "./StatCard"
import { expect, fn, userEvent, within } from "@storybook/test"
import { Group } from "@mantine/core"
import { iconControl } from "storybook/mixins"

const meta = {
  title: "Formpipe/StatCard",
  component: StatCard,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    text: {
      control: "text",
      description: "The main title text",
      table: {
        category: "Primary Action",
      },
    },
    action: {
      control: false,
      description: "The action to run when the card is clicked",
      table: {
        category: "Primary Action",
      },
    },
    icon: {
      description: "The icon to display next to the title",
      table: {
        ...iconControl.table,
        category: "Primary Action",
      },
    },
    secondaryText: {
      control: "text",
      description: "The secondary text, shows on hover",
      table: {
        category: "Secondary Action",
      },
    },
  },
} satisfies Meta<typeof StatCard>

export default meta

type Story = StoryObj<typeof StatCard>

export const TicketsOpen: Story = {
  args: {
    text: "000",
    icon: "arrow-right",
    secondaryText: "Tickets open",
    action: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const card = canvas.getByRole("button")
    expect(card).toBeInTheDocument()
    await userEvent.click(card)
    expect(args.action).toHaveBeenCalled()
  },
}

export const TicketsAwaitingFeedback: Story = {
  args: {
    text: "000",
    icon: "arrow-right",
    secondaryText: "Tickets awaiting feedback",
    action: fn(),
  },
}
