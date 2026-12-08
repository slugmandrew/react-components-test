import { Meta, StoryObj } from "@storybook/react-vite"
import { ActionCard, ActionCardProps } from "./ActionCard"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"
import { Avatar, Box, Divider, Group, Stack } from "@mantine/core"
import { iconControl } from "../../../storybook/mixins"
import React from "react"
import { CardGrid } from "../CardGrid/CardGrid"
import { CardSectionTitle } from "../CardSectionTitle/CardSectionTitle"
import { FeatureStatus } from "../FeatureStatus/FeatureStatus"
import { ItemDescription } from "../ItemDescription/ItemDescription"
import { ItemStat, ItemStatGroup } from "../ItemStat/ItemStat"

const meta = {
  title: "Lasernet/Cards/ActionCard",
  component: ActionCard,
  argTypes: {
    itemText: {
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
    density: {
      control: "inline-radio",
      options: ["regular", "compact"],
      description: "Compact reduces card spacing and shows simple details while retaining actions",
    },
    details: {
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
    itemText: "Invoice Search",
    icon: "file",
    details: "More Info",
    onClick: fn(),
    secondaryActions: [
      { icon: "pen-to-square", label: "Edit", onClick: fn() },
      { icon: "copy", label: "Clone", onClick: fn() },
      { icon: "trash-can", label: "Delete", onClick: fn() },
    ],
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const card = canvas.getByRole("button", { name: args.itemText })
    card.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onClick).toHaveBeenCalledOnce()
    await userEvent.hover(card)
    await userEvent.click(canvas.getByTestId("CardAction-Edit"))
    await expect(args.secondaryActions?.[0].onClick).toHaveBeenCalledOnce()
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}

export const ArchiveDashboard: Story = {
  globals: { viewport: { value: "smallLaptop" } },
  render: () => {
    const documentCount = (
      <ItemStatGroup icon={"file"} minWidth={200}>
        <ItemStat stat={1} label={"document definition"} />
      </ItemStatGroup>
    )
    return (
      <Box maw={"60rem"}>
        <CardGrid>
          <ActionCard
            {...RegularCard.args}
            itemText={"All documents"}
            icon={"magnifying-glass"}
            accentColor={"blue"}
            details={
              <Stack pt={"md"}>
                <ItemDescription>{null}</ItemDescription>
                {documentCount}
                <ItemStatGroup icon={"key"}>
                  <ItemStat stat={10} label={"query keys"} />
                  <ItemStat stat={9} label={"result keys"} />
                  <ItemStat stat={0} label={"editable keys"} />
                </ItemStatGroup>
                <FeatureStatus icon={"eye"} label={"Shows visible documents"} enabled showLabel />
                <Divider />
                <CardSectionTitle color={"blue"}>Available Features</CardSectionTitle>
                <Group>
                  <FeatureStatus icon={"file-circle-plus"} label={"Auto-add document definitions"} enabled={false} />
                  <FeatureStatus icon={"clock-rotate-left"} label={"View history"} enabled />
                  <FeatureStatus icon={"download"} label={"Download files"} enabled />
                  <FeatureStatus icon={"file-pen"} label={"Replace files"} enabled />
                  <FeatureStatus icon={"share"} label={"Share files"} enabled={false} />
                  <FeatureStatus icon={"eye-slash"} label={"Hide documents"} enabled />
                </Group>
              </Stack>
            }
          />
          <ActionCard
            {...RegularCard.args}
            itemText={"Standard Document Upload"}
            icon={"upload"}
            accentColor={"brown"}
            details={
              <Stack pt={"md"}>
                <ItemDescription>Default document upload for Standard Document</ItemDescription>
                {documentCount}
                <ItemStatGroup icon={"key"}>
                  <ItemStat stat={6} label={"input keys"} />
                </ItemStatGroup>
                <Divider />
                <CardSectionTitle color={"brown"}>Permitted File Types</CardSectionTitle>
                <Group>
                  <FeatureStatus icon={"file-pdf"} label={"PDF"} enabled />
                  <FeatureStatus icon={"image"} label={"Image"} enabled />
                  <FeatureStatus icon={"file-word"} label={"Word"} enabled />
                  <FeatureStatus icon={"file-excel"} label={"Excel"} enabled />
                  <FeatureStatus icon={"files"} label={"Any other filetype"} enabled />
                  <FeatureStatus icon={"file-circle-question"} label={"Custom"} enabled={false} />
                </Group>
              </Stack>
            }
          />
        </CardGrid>
      </Box>
    )
  },
  play: async ({ canvasElement }) => {
    await document.fonts.ready
    const canvas = within(canvasElement)
    const search = canvas.getByTestId("ActionCard-All documents")
    const upload = canvas.getByTestId("ActionCard-Standard Document Upload")
    const searchBounds = search.getBoundingClientRect()
    const uploadBounds = upload.getBoundingClientRect()
    expect(uploadBounds.left).toBeGreaterThan(searchBounds.right)
    expect(uploadBounds.top).toBeCloseTo(searchBounds.top, 0)
    expect(uploadBounds.height).toBeCloseTo(searchBounds.height, 0)

    const searchDescription = within(search).getByText("No description")
    const uploadDescription = within(upload).getByText("Default document upload for Standard Document")
    expect(uploadDescription.getBoundingClientRect().top).toBeCloseTo(searchDescription.getBoundingClientRect().top, 0)

    const actions = { name: "Card actions" }
    const searchActions = within(search).getByRole("group", actions)
    const uploadActions = within(upload).getByRole("group", actions)
    expect(uploadActions.getBoundingClientRect().bottom).toBeCloseTo(searchActions.getBoundingClientRect().bottom, 0)
  },
}

export const CompactCard: Story = {
  args: {
    ...RegularCard.args,
    density: "compact",
  },
  play: RegularCard.play,
}

export const ModifiedCard: Story = {
  args: {
    ...RegularCard.args,
    itemText: RegularCard.args?.itemText + " (Modified)",
    modified: true,
  },
  play: RegularCard.play,
}

export const Active: Story = {
  args: {
    ...RegularCard.args,
    itemText: RegularCard.args?.itemText + " (Active)",
    active: true,
  },
}

export const ModifiedAndActive: Story = {
  args: {
    ...RegularCard.args,
    itemText: RegularCard.args?.itemText + " (Both)",
    modified: true,
    active: true,
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const title = canvas.getByText(args.itemText).getBoundingClientRect()
    const dot = canvasElement.querySelector(".mantine-Indicator-indicator")
    await expect(dot).toBeVisible()
    if (!dot) throw new Error("Expected an unsaved-changes indicator")
    const bounds = dot.getBoundingClientRect()
    expect(bounds.right).toBeLessThanOrEqual(title.left)
    expect(bounds.top).toBeGreaterThanOrEqual(title.top)
    expect(bounds.bottom).toBeLessThanOrEqual(title.bottom)
  },
}

// A card that is disabled will have a gray background and gray text
export const DisabledCard: Story = {
  args: {
    ...RegularCard.args,
    itemText: "Disabled Search",
    disabled: true,
  },
}

export const WithTooltip: Story = {
  args: {
    ...RegularCard.args,
    onClick: undefined,
    itemText: "Search with Tooltip",
    tooltip: "You do not have access to this search",
    isDeactivated: true,
  },
}

// Can be used to pass in almost anything
export const WithCustomIcon: Story = {
  args: {
    ...RegularCard.args,
    itemText: "Drew Spencer",
    icon: <Avatar name={"Drew Spencer"} allowedInitialsColors={["blue"]} color={"initials"} />,
  },
}

// Sometimes there will be no primary action - an app can not be run, but can still be ed for example
export const NoPrimaryAction: Story = {
  args: {
    ...RegularCard.args,
    itemText: "Editable Search",
    onClick: undefined,
  },
}

// Sometimes there will be no secondary action - an app can not be edited, but can still be run for example
export const NoSecondaryAction: Story = {
  args: {
    ...RegularCard.args,
    itemText: "Runnable Search",
    secondaryActions: undefined,
  },
}

// Secondary actions should be able to exceed the 200px minimum width
export const LongSecondaryActionText: Story = {
  args: {
    ...RegularCard.args,
    itemText: "Runnable Search",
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
    itemText: "Runnable Search, not editable",
  },
}

// A card with a title that is too long to fit on the card, so we truncate after the second line
export const TruncatedText: Story = {
  args: {
    ...RegularCard.args,
    itemText: "Runnable Search, not editable, and is too big to fit on the card possibly depending on how long the title is",
  },
}

// A title that breaks onto two lines
export const LongSecondaryText: Story = {
  args: {
    ...TruncatedText.args,
    details: "You can click this card to perform a search, or click the icon to edit the search",
  },
}

// A very minimal example with just a text
export const MinimalContent: Story = {
  args: {
    itemText: "Create new search",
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
    <ActionCard {...(RegularCard.args as ActionCardProps)} />
    <ActionCard {...(RegularCard.args as ActionCardProps)} />
    <ActionCard {...(DisabledCard.args as ActionCardProps)} />
  </CardGrid>
)

// A nice way to get a view on how the cards look together
export const GridExample6Items = () => (
  <CardGrid>
    <ActionCard {...(RegularCard.args as ActionCardProps)} />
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
    <ActionCard {...(RegularCard.args as ActionCardProps)} />
    <ActionCard {...(RegularCard.args as ActionCardProps)} />
    <ActionCard {...(DisabledCard.args as ActionCardProps)} />
  </CardGrid>
)

// A nice way to get a view on how the cards look together
export const SimpleGridExample6Items = () => (
  <CardGrid>
    <ActionCard {...(RegularCard.args as ActionCardProps)} />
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
    <ActionCard {...(RegularCard.args as ActionCardProps)} />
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
    const primary = canvas.getByRole("button", { name: args.itemText })
    const actionButton = canvas.queryByRole("button", { name: "Secondary Actions" }) ?? canvas.getByTestId("CardAction-Create search")
    const actions = actionButton.closest("[data-card-actions]")
    if (!(actions instanceof HTMLElement)) throw new Error("ActionCard must render its secondary action container")
    const mobile = globals.viewport?.value === "iphonex"
    await waitFor(() => expect(within(actions).queryByRole("button", { name: "Secondary Actions" }) !== null).toBe(mobile))
    if (!mobile) {
      expect(within(actions).getByTestId("icon-plus")).toBeInTheDocument()
    }

    // Regular cards place details above actions and grow to contain their content.
    const card = canvas.getByTestId(`ActionCard-${args.itemText}`)
    const cardBounds = card.getBoundingClientRect()
    const actionBounds = actions.getBoundingClientRect()
    const titleBounds = canvas.getByText(args.itemText).getBoundingClientRect()
    expect(cardBounds.height).toBeGreaterThanOrEqual(128)
    expect(titleBounds.bottom).toBeLessThanOrEqual(actionBounds.top)
    expect(actionBounds.bottom).toBeLessThan(cardBounds.bottom)
    expect(actionBounds.right).toBeLessThan(cardBounds.right)
    const buttons = mobile ? within(actions).getAllByRole("button") : within(actions).getAllByTestId(/^CardAction-/)
    const lastButton = buttons[buttons.length - 1].getBoundingClientRect()
    expect(lastButton.width).toBe(28)
    expect(lastButton.right).toBeLessThan(cardBounds.right)
    if (typeof args.details !== "string") throw new Error("This story requires secondary text")
    const textBounds = canvas.getByText(args.details).getBoundingClientRect()
    expect(textBounds.bottom).toBeLessThanOrEqual(actionBounds.top)

    primary.focus()
    await userEvent.keyboard("{Enter}")
    expect(args.onClick).toHaveBeenCalledTimes(1)
    if (mobile) {
      await userEvent.tab()
      expect(within(actions).getByRole("button", { name: "Secondary Actions" })).toHaveFocus()
      await userEvent.keyboard("{Enter}")
      const menu = within(canvasElement.ownerDocument.body)
      const edit = await menu.findByRole("menuitem", { name: "Create search" })
      await waitFor(() => expect(within(edit).getByTestId("icon-plus")).toBeVisible())
      edit.focus()
      await userEvent.keyboard("{Enter}")
    } else {
      await userEvent.tab()
      await expect(within(actions).getByRole("button", { name: "Create search" })).toHaveFocus()
      await userEvent.keyboard("{Enter}")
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
