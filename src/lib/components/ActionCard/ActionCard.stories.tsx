import { Meta, StoryObj } from "@storybook/react-vite"
import { ActionCard, ActionCardProps } from "./ActionCard"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"
import { Group, Stack } from "@mantine/core"
import { iconControl } from "../../../storybook/mixins"
import React from "react"
import { CardGrid } from "../CardGrid/CardGrid"

const meta = {
  title: "Formpipe/Cards/ActionCard",
  component: ActionCard,
  argTypes: {
    text: {
      control: "text",
      description: "The main title text",
      table: {
        category: "Primary Action",
      },
    },
    onClick: {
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
      description: "The secondary text, shares the bottom row with actions",
      table: {
        category: "Secondary Action",
      },
    },
    secondaryActions: {
      control: false,
      description: "Icon actions on desktop, grouped in a menu on mobile",
      table: {
        category: "Secondary Action",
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
} satisfies Meta<typeof ActionCard>

export default meta
type Story = StoryObj<typeof ActionCard>

export const RegularCard: Story = {
  args: {
    text: "Invoice Search",
    icon: "arrow-right",
    secondaryText: "More Info",
    onClick: fn(),
    secondaryActions: [
      { icon: "pen-to-square", label: "Edit", onClick: fn() },
      { icon: "copy", label: "Clone", onClick: fn() },
      { icon: "trash-can", label: "Delete", onClick: fn() },
    ],
  },
}

// A card that is featured will have a purple background and white text
export const FeaturedCard: Story = {
  args: {
    ...RegularCard.args,
    icon: "plus",
    featured: true,
    text: "Featured Card",
    secondaryText: undefined,
    secondaryActions: undefined,
  },
}

// a card that is modified will have a purple glow around it
export const ModifiedCard: Story = {
  args: {
    ...RegularCard.args,
    text: RegularCard.args?.text + " (Modified)",
    modified: true,
  },
  play: RegularCard.play, // just run the same tests to ensure nothing crazy happens when things are purple
}

export const Active: Story = {
  args: {
    ...RegularCard.args,
    text: RegularCard.args?.text + " (Active)",
    active: true,
  },
}

export const ModifiedAndActive: Story = {
  args: {
    ...RegularCard.args,
    text: RegularCard.args?.text + " (Both)",
    modified: true,
    active: true,
  },
}

// A card that is disabled will have a gray background and gray text
export const DisabledCard: Story = {
  args: {
    ...RegularCard.args,
    text: "Disabled Search",
    disabled: true,
  },
}

export const WithTooltip: Story = {
  args: {
    ...RegularCard.args,
    onClick: undefined,
    text: "Search with Tooltip",
    icon: "ban",
    tooltip: "You do not have access to this search",
  },
}

// Sometimes there will be no primary action - an app can not be run, but can still be ed for example
export const NoPrimaryAction: Story = {
  args: {
    ...RegularCard.args,
    text: "Editable Search",
    icon: undefined,
    onClick: undefined,
  },
}

// Sometimes there will be no secondary action - an app can not be edited, but can still be run for example
export const NoSecondaryAction: Story = {
  args: {
    ...RegularCard.args,
    text: "Runnable Search",
    secondaryActions: undefined,
  },
}

// Secondary actions should be able to exceed the 200px minimum width
export const LongSecondaryActionText: Story = {
  args: {
    ...RegularCard.args,
    text: "Runnable Search",
    secondaryActions: [
      { icon: "pen-to-square", label: "Edit", onClick: fn() },
      { icon: "copy", label: "Clone this search because you need a new one. Go on, why not?", onClick: fn() },
      { icon: "trash-can", label: "Delete", onClick: fn() },
    ],
  },
}

// A title that breaks onto two lines
export const LongText: Story = {
  args: {
    ...RegularCard.args,
    text: "Runnable Search, not editable",
  },
}

// A card with a title that is too long to fit on the card, so we truncate after the second line
export const TruncatedText: Story = {
  args: {
    ...RegularCard.args,
    text: "Runnable Search, not editable, and is too big to fit on the card",
  },
}

// A title that breaks onto two lines
export const LongSecondaryText: Story = {
  args: {
    ...TruncatedText.args,
    secondaryText: "You can click this card to perform a search, or click the icon to edit the search",
  },
}

// A very minimal example with just a text
export const MinimalContent: Story = {
  args: {
    text: "Create new search",
    icon: "arrow-right",
  },
}

export const InStack: Story = {
  args: {
    ...RegularCard.args,
  },
  render: (args) => (
    <Stack>
      <ActionCard {...args} />
      <ActionCard {...args} />
      <ActionCard {...args} />
      <ActionCard {...args} />
      <ActionCard {...args} />
    </Stack>
  ),
}

export const InGroup: Story = {
  args: {
    ...RegularCard.args,
  },
  render: (args) => (
    <Group>
      <ActionCard {...args} />
      <ActionCard {...args} />
      <ActionCard {...args} />
      <ActionCard {...args} />
      <ActionCard {...args} />
    </Group>
  ),
}

// A nice way to get a view on how the cards look together
export const GridExample3Items = () => (
  <CardGrid>
    <ActionCard {...(FeaturedCard.args as ActionCardProps)} />
    <ActionCard {...(RegularCard.args as ActionCardProps)} />
    <ActionCard {...(DisabledCard.args as ActionCardProps)} />
  </CardGrid>
)

// A nice way to get a view on how the cards look together
export const GridExample6Items = () => (
  <CardGrid>
    <ActionCard {...(FeaturedCard.args as ActionCardProps)} />
    <ActionCard {...(RegularCard.args as ActionCardProps)} />
    <ActionCard {...(DisabledCard.args as ActionCardProps)} />
    <ActionCard {...(NoPrimaryAction.args as ActionCardProps)} />
    <ActionCard {...(NoSecondaryAction.args as ActionCardProps)} />
    <ActionCard {...(TruncatedText.args as ActionCardProps)} />
  </CardGrid>
)

// A nice way to get a view on how the cards look together
export const SimpleGridExample3Items = () => (
  <CardGrid>
    <ActionCard {...(FeaturedCard.args as ActionCardProps)} />
    <ActionCard {...(RegularCard.args as ActionCardProps)} />
    <ActionCard {...(DisabledCard.args as ActionCardProps)} />
  </CardGrid>
)

// A nice way to get a view on how the cards look together
export const SimpleGridExample6Items = () => (
  <CardGrid>
    <ActionCard {...(FeaturedCard.args as ActionCardProps)} />
    <ActionCard {...(RegularCard.args as ActionCardProps)} />
    <ActionCard {...(DisabledCard.args as ActionCardProps)} />
    <ActionCard {...(NoPrimaryAction.args as ActionCardProps)} />
    <ActionCard {...(NoSecondaryAction.args as ActionCardProps)} />
    <ActionCard {...(TruncatedText.args as ActionCardProps)} />
  </CardGrid>
)

// A nice way to get a view on how the cards look together
export const SimpleGridExample9Items = () => (
  <CardGrid>
    <ActionCard {...(FeaturedCard.args as ActionCardProps)} />
    <ActionCard {...(RegularCard.args as ActionCardProps)} />
    <ActionCard {...(DisabledCard.args as ActionCardProps)} />
    <ActionCard {...(NoPrimaryAction.args as ActionCardProps)} />
    <ActionCard {...(NoSecondaryAction.args as ActionCardProps)} />
    <ActionCard {...(TruncatedText.args as ActionCardProps)} />
    <ActionCard {...(RegularCard.args as ActionCardProps)} />
    <ActionCard {...(DisabledCard.args as ActionCardProps)} />
    <ActionCard {...(NoPrimaryAction.args as ActionCardProps)} />
  </CardGrid>
)

// A nice way to get a view on how the cards look together
export const ModifiedAndActiveGrid = () => (
  <CardGrid>
    <ActionCard {...(RegularCard.args as ActionCardProps)} />
    <ActionCard {...(DisabledCard.args as ActionCardProps)} />
    <ActionCard {...(ModifiedCard.args as ActionCardProps)} />
    <ActionCard {...(ModifiedCard.args as ActionCardProps)} />
    <ActionCard {...(Active.args as ActionCardProps)} />
    <ActionCard {...(NoPrimaryAction.args as ActionCardProps)} />
  </CardGrid>
)

export const SecondaryActions: Story = {
  args: {
    ...LongSecondaryText.args,
    onClick: fn(),
    secondaryActions: [
      {
        icon: [
          { name: "magnifying-glass", transform: { size: 14, x: -2, y: 2 } },
          { name: "plus", transform: { size: 8, x: 5, y: -5 } },
        ],
        label: "Create search",
        onClick: fn(),
      },
      { icon: "copy", label: "Clone", onClick: fn() },
      { icon: "trash-can", label: "Delete", onClick: fn() },
    ],
  },
  render: (args) => (
    <div style={{ width: 320, maxWidth: "100%" }}>
      <ActionCard {...args} />
    </div>
  ),
  play: async ({ canvasElement, args, globals }) => {
    const canvas = within(canvasElement)
    const primary = canvas.getByRole("button", { name: args.text })
    const actions = canvas.getByRole("group", { name: "Card actions" })
    const mobile = globals.viewport?.value === "iphonex"
    await waitFor(() => expect(within(actions).queryByRole("button", { name: "Secondary Actions" }) !== null).toBe(mobile))
    expect(canvasElement.querySelector("button button")).toBeNull()
    if (!mobile) {
      expect(within(actions).getByTestId("icon-plus")).toBeInTheDocument()
    }

    // The existing height must contain both clipped text and the action row.
    const card = canvas.getByTestId(`ActionCard-${args.text}`)
    const cardBounds = card.getBoundingClientRect()
    const actionBounds = actions.getBoundingClientRect()
    const titleBounds = canvas.getByRole("heading").getBoundingClientRect()
    expect(cardBounds.height).toBe(128)
    expect(titleBounds.bottom).toBeLessThanOrEqual(actionBounds.top)
    expect(actionBounds.bottom).toBeLessThan(cardBounds.bottom)
    expect(actionBounds.right).toBeLessThan(cardBounds.right)
    const primaryIcon = canvas.getByTestId(`icon-${args.icon}`).getBoundingClientRect()
    const buttons = within(actions).getAllByRole("button")
    const lastButton = buttons[buttons.length - 1].getBoundingClientRect()
    expect(lastButton.width).toBe(28)
    expect(Math.abs(primaryIcon.left + primaryIcon.width / 2 - (lastButton.left + lastButton.width / 2))).toBeLessThan(1)
    if (!args.secondaryText) throw new Error("This story requires secondary text")
    const textBounds = canvas.getByText(args.secondaryText).getBoundingClientRect()
    expect(textBounds.right).toBeLessThanOrEqual(actionBounds.left)

    primary.focus()
    await userEvent.keyboard("{Enter}")
    expect(args.onClick).toHaveBeenCalledTimes(1)
    await userEvent.tab()
    if (mobile) {
      expect(within(actions).getByRole("button", { name: "Secondary Actions" })).toHaveFocus()
      await userEvent.keyboard("{Enter}")
      const menu = within(canvasElement.ownerDocument.body)
      const edit = await menu.findByRole("menuitem", { name: "Create search" })
      await waitFor(() => expect(within(edit).getByTestId("icon-plus")).toBeVisible())
      edit.focus()
      await userEvent.keyboard("{Enter}")
    } else {
      expect(within(actions).getByRole("button", { name: "Create search" })).toHaveFocus()
      await userEvent.keyboard(" ")
    }
    const firstAction = args.secondaryActions?.[0]
    if (!firstAction) throw new Error("This story requires a secondary action")
    expect(firstAction.onClick).toHaveBeenCalledTimes(1)
    expect(args.onClick).toHaveBeenCalledTimes(1)
  },
}

export const SecondaryActionsMobile: Story = {
  ...SecondaryActions,
  globals: { viewport: { value: "iphonex", isRotated: false } },
}
