import { Meta, StoryObj } from "@storybook/react"
import { ActionCard, ActionCardProps } from "./ActionCard"
import { expect, fn, userEvent, within } from "@storybook/test"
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
      description: "The secondary text, shows on hover",
      table: {
        category: "Secondary Action",
      },
    },
    secondaryActions: {
      control: false,
      description: "The actions that go in the kebab menu",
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
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const portal = within(document.body)
    const card = canvas.getByTestId(`ActionCard-${args.text}`)

    console.log("card", card)

    expect(card).toBeTruthy()

    // check the title exists
    const text = canvas.getByText(args.text)
    expect(text).toBeVisible()

    // click the text
    await userEvent.click(text)
    // check the action was called
    expect(args.onClick).toHaveBeenCalled()
    // check the secondary action was not called
    args.secondaryActions?.forEach((action) => action.onClick && expect(action.onClick).not.toHaveBeenCalled())

    // open the secondary actions menu
    const menuButton = canvas.getByRole("button", { name: "Secondary Actions" })
    await userEvent.click(menuButton)

    const menu = portal.getByRole("menu")
    await expect(menu).toBeTruthy() // toBeVisible doesn't work here for some reason

    const cloneButton = within(menu).getByRole("menuitem", { name: "Clone" })
    await userEvent.click(cloneButton)

    // check the clone action was called, but not the others
    expect(args.secondaryActions?.[0].onClick).not.toHaveBeenCalled()
    expect(args.secondaryActions?.[1].onClick).toHaveBeenCalled()
    expect(args.secondaryActions?.[2].onClick).not.toHaveBeenCalled()
  },
}

// A card that is featured will have a purple background and white text
export const FeaturedCard: Story = {
  args: {
    ...RegularCard.args,
    icon: "plus",
    featured: true,
    text: "Featured Card",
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
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const portal = within(document.body)
    // check the title exists
    const text = canvas.getByText("Disabled Search")
    expect(text).toBeInTheDocument()
    // click it
    await userEvent.click(text)
    // check primary action was NOT called
    expect(args.onClick).not.toHaveBeenCalled()

    // check the secondary actions menu cannot be opened
    const menuButton = canvas.queryByRole("button", { name: "Secondary Actions" })
    expect(menuButton).not.toBeInTheDocument()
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
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const portal = within(document.body)

    // check the title exists
    const text = canvas.getByText("Editable Search")
    expect(text).toBeInTheDocument()
    // click it
    await userEvent.click(text)
    // check the main action is undefined
    expect(args.onClick).toBe(undefined)

    // open the secondary actions menu (because it can still exist, even if the primary action doesn't)
    const menuButton = canvas.getByRole("button", { name: "Secondary Actions" })
    await userEvent.click(menuButton)

    const menu = portal.getByRole("menu")
    await expect(menu).toBeTruthy() // toBeVisible doesn't work here for some reason

    const cloneButton = within(menu).getByRole("menuitem", { name: "Clone" })
    await userEvent.click(cloneButton)

    // check the clone action was called, but not the others
    expect(args.secondaryActions?.[0].onClick).not.toHaveBeenCalled()
    expect(args.secondaryActions?.[1].onClick).toHaveBeenCalled()
    expect(args.secondaryActions?.[2].onClick).not.toHaveBeenCalled()
  },
}

// Sometimes there will be no secondary action - an app can not be edited, but can still be run for example
export const NoSecondaryAction: Story = {
  args: {
    ...RegularCard.args,
    text: "Runnable Search",
    secondaryActions: undefined,
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    // check the title exists
    const text = canvas.getByText("Runnable Search")
    expect(text).toBeInTheDocument()
    // click it
    await userEvent.click(text)
    // check the action was called
    expect(args.onClick).toHaveBeenCalled()
    // check the secondary action was not called
    expect(args.secondaryActions).toBe(undefined)
    // check the secondary actions menu cannot be opened
    const menuButton = canvas.queryByRole("button", { name: "Secondary Actions" })
    expect(menuButton).not.toBeInTheDocument()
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
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    // check the title exists
    const text = canvas.getByText("Runnable Search, not editable, and is too big to fit on the card")
    expect(text).toBeVisible()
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
