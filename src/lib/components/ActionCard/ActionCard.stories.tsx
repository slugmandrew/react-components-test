import type { Meta, StoryObj } from "@storybook/react"
import { ActionCard } from "lib/components/ActionCard/ActionCard"
import { IconType } from "global/Constants"
import { expect, fn, userEvent, within } from "@storybook/test"
import { Group } from "@mantine/core"
import { iconControl } from "global/mixins"

const meta = {
  title: "Components/ActionCard",
  component: ActionCard,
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
      ...iconControl,
      description: "The icon to display next to the title",
      table: {
        type: { summary: "IconType", detail: Object.values(IconType).toString() },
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
    secondaryIcon: {
      ...iconControl,
      description: "The icon to display next to the secondary text, shows on hover",
      table: {
        type: { summary: "IconType", detail: Object.values(IconType).toString() },
        category: "Secondary Action",
      },
    },
    secondaryToolTip: {
      control: "text",
      description: "The tooltip for the secondary action",
      table: {
        category: "Secondary Action",
      },
    },
    secondaryAction: {
      control: false,
      description: "The action to run when the secondary action is clicked",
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
  },
} satisfies Meta<typeof ActionCard>

export default meta

type Story = StoryObj<typeof meta>

export const RegularCard: Story = {
  args: {
    text: "Invoice Search",
    icon: IconType.ArrowRight,
    secondaryText: "More Info",
    secondaryIcon: IconType.Edit,
    secondaryToolTip: "Edit this search",
    action: fn(),
    secondaryAction: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    // check the title exists
    const text = canvas.getByText("Invoice Search")
    expect(text).toBeInTheDocument()
    // click it
    await userEvent.click(text)
    // check the action was called
    expect(args.action).toHaveBeenCalled()
    // check the secondary action was not called
    expect(args.secondaryAction).not.toHaveBeenCalled()
    // check the secondary action icon exists
    const secondaryIcon = canvas.getByTestId("secondary-action")
    expect(secondaryIcon).toBeInTheDocument()
    await userEvent.click(secondaryIcon)
    // check the secondary action was called
    expect(args.secondaryAction).toHaveBeenCalledTimes(1)
    // check the primary action was not called again
    expect(args.action).toHaveBeenCalledTimes(1)
  },
}

// A card that is featured will have a purple background and white text
export const FeaturedCard: Story = {
  args: {
    ...RegularCard.args,
    icon: IconType.Add,
    featured: true,
  },
  play: RegularCard.play, // just run the same tests to ensure nothing crazy happens when things are purple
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
    // check the title exists
    const text = canvas.getByText("Disabled Search")
    expect(text).toBeInTheDocument()
    // click it
    await userEvent.click(text)
    // check both actions were NOT called
    expect(args.action).not.toHaveBeenCalled()
    expect(args.secondaryAction).not.toHaveBeenCalled()
    // check the secondary action icon does not exist
    const secondaryIcon = await canvas.queryByTestId("secondary-action")
    expect(secondaryIcon).not.toBeInTheDocument()
  },
}

// Sometimes there will be no primary action - an app can not be run, but can still be edited for example
export const NoPrimaryAction: Story = {
  args: {
    ...RegularCard.args,
    text: "Editable Search",
    icon: undefined,
    action: undefined,
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    // check the title exists
    const text = canvas.getByText("Editable Search")
    expect(text).toBeInTheDocument()
    // click it
    await userEvent.click(text)
    // check the main action is undefined
    expect(args.action).toBe(undefined)
    expect(args.secondaryAction).not.toHaveBeenCalled()
    // check the secondary action icon exists
    const secondaryIcon = await canvas.getByTestId("secondary-action")
    expect(secondaryIcon).toBeInTheDocument()
    await userEvent.click(secondaryIcon)
    // check the secondary action was called
    expect(args.secondaryAction).toHaveBeenCalled()
  },
}

// Sometimes there will be no secondary action - an app can not be edited, but can still be run for example
export const NoSecondaryAction: Story = {
  args: {
    ...RegularCard.args,
    text: "Runnable Search",
    secondaryAction: undefined,
    secondaryIcon: undefined,
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    // check the title exists
    const text = canvas.getByText("Runnable Search")
    expect(text).toBeInTheDocument()
    // click it
    await userEvent.click(text)
    // check the action was called
    expect(args.action).toHaveBeenCalled()
    // check the secondary action was not called
    expect(args.secondaryAction).toBe(undefined)
    // check the secondary action icon does not exist
    const secondaryIcon = canvas.queryByTestId("secondary-action")
    expect(secondaryIcon).not.toBeInTheDocument()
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
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    // check the title exists
    const text = canvas.getByText("Runnable Search, not editable, and is too big to fit on the card")
    expect(text).toBeVisible()
  },
}

// A title that breaks onto two lines
export const LongSecondaryText: Story = {
  args: {
    ...RegularCard.args,
    secondaryText: "You can click this card to perform a search, or click the icon to edit the search",
  },
}

// A title that breaks onto two lines
export const LongTextOnBoth: Story = {
  args: {
    ...TruncatedText.args,
    secondaryText: "You can click this card to perform a search, or click the icon to edit the search",
  },
}

// A very minimal example with just a text
export const MinimalContent: Story = {
  args: {
    text: "Create new search",
    icon: IconType.ArrowRight,
  },
}

// A nice way to get a view on how the cards look together
const GridExample = () => (
  <Group gap={"lg"} justify={"left"}>
    <ActionCard {...FeaturedCard.args} />
    <ActionCard {...RegularCard.args} />
    <ActionCard {...DisabledCard.args} />
    <ActionCard {...NoPrimaryAction.args} />
    <ActionCard {...NoSecondaryAction.args} />
    <ActionCard {...TruncatedText.args} />
  </Group>
)

export const CardGrid = () => <GridExample />
