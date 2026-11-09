import { expect, fn, waitFor, within } from "storybook/test"
import { ListItem, ListItemProps } from "./ListItem"
import { Meta, StoryObj } from "@storybook/react-vite"
import { iconControl } from "../../../storybook/mixins"
import React from "react"
import { Stack } from "@mantine/core"

/**
 * ListCard is showcased here with some simple examples.
 */
const meta = {
  component: ListItem,
  title: "Lasernet/Cards/ListItem",
  argTypes: {
    itemText: {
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
      description: "The icon to display in the top right",
      table: { ...iconControl.table },
    },
  },
} satisfies Meta<typeof ListItem>

export default meta

type Story = StoryObj<typeof meta>

const checkLayout: NonNullable<Story["play"]> = async ({ canvasElement, args }) => {
  const canvas = within(canvasElement)
  await document.fonts.ready
  await waitFor(() => {
    const card = canvas.getByTestId(`ActionCard-${args.itemText}`).getBoundingClientRect()
    const title = canvas.getByRole("heading", { name: args.itemText }).getBoundingClientRect()
    const secondary = canvas.queryByTestId(`ActionCard-${args.itemText}-Secondary-Section`)?.getBoundingClientRect()
    const icon = args.icon ? canvas.getByTestId(`icon-${args.icon}`).getBoundingClientRect() : undefined
    expect(card.height).toBe(88)
    expect(title.top).toBeGreaterThan(card.top)
    expect(title.bottom).toBeLessThan(card.top + card.height / 2)
    if (icon) {
      expect(Math.abs(icon.top - title.top)).toBeLessThan(1)
      expect(title.right).toBeLessThanOrEqual(icon.left)
      expect(icon.right).toBeLessThan(card.right)
    }

    if (args.secondaryActions?.length) {
      const actions = canvas.getByRole("group", { name: "Card actions" }).getBoundingClientRect()
      expect(actions.top).toBeGreaterThanOrEqual(title.bottom)
      expect(actions.bottom).toBeGreaterThan(card.top + card.height / 2)
      expect(actions.bottom).toBeLessThan(card.bottom)
      expect(actions.right).toBeLessThan(card.right)
      if (icon) {
        expect(icon.bottom).toBeLessThanOrEqual(actions.top)
        const buttons = within(canvas.getByRole("group", { name: "Card actions" })).getAllByRole("button")
        const lastButton = buttons[buttons.length - 1].getBoundingClientRect()
        expect(lastButton.width).toBe(28)
        expect(Math.abs(icon.left + icon.width / 2 - (lastButton.left + lastButton.width / 2))).toBeLessThan(1)
      }
      if (secondary) {
        expect(secondary.right).toBeLessThanOrEqual(actions.left)
        expect(secondary.top).toBeGreaterThanOrEqual(title.bottom)
        expect(secondary.bottom).toBeLessThan(card.bottom)
      }
    }
  })
}

export const Default: Story = {
  args: {
    itemText: "List Item",
    secondaryText: "This is some additional text",
    icon: "magnifying-glass",
    onClick: fn(),
    secondaryActions: [
      { icon: "pen-to-square", label: "Edit", onClick: fn() },
      { icon: "copy", label: "Clone", onClick: fn() },
      { icon: "trash-can", label: "Delete", onClick: fn() },
    ],
  },
  play: checkLayout,
}

export const UploadCard: Story = {
  args: {
    ...Default.args,
    itemText: "Standard Document Upload",
    secondaryText: "standard-document-upload",
    icon: "upload",
  },
  decorators: [
    (Story) => (
      <div style={{ width: 536, maxWidth: "100%" }}>
        <Story />
      </div>
    ),
  ],
  play: checkLayout,
}

export const UploadCardMobile: Story = {
  ...Default.args,
  ...UploadCard,
  globals: { viewport: { value: "iphonex", isRotated: false } },
}

export const WithoutSecondaryText: Story = {
  args: {
    ...Default.args,
    itemText: "No Secondary Text",
    secondaryText: undefined,
  },
  play: checkLayout,
}

export const WithoutSecondaryActions: Story = {
  args: {
    ...Default.args,
    itemText: "No Secondary Actions",
    secondaryActions: [],
  },
  play: checkLayout,
}

export const WithLongText: Story = {
  decorators: [
    (Story) => (
      <div style={{ width: 340, maxWidth: "100%" }}>
        <Story />
      </div>
    ),
  ],
  play: checkLayout,
  args: {
    ...Default.args,
    itemText: "This is a very long title that should be truncated with an ellipsis if it exceeds the width of the card",
    secondaryText: "This is some additional information that is also quite long and should be truncated with an ellipsis if it exceeds the width of the card",
  },
}

export const NotClickable: Story = {
  args: {
    ...Default.args,
    itemText: "Even if it has no main action, it can still have secondary ones.",
    onClick: undefined,
  },
}

export const Disabled: Story = {
  args: {
    ...Default.args,
    disabled: true,
  },
}

export const Modified: Story = {
  args: {
    ...Default.args,
    itemText: "Modified",
    modified: true,
  },
}

export const Active: Story = {
  args: {
    ...Default.args,
    itemText: "Active",
    active: true,
  },
}

export const ModifiedAndActive: Story = {
  args: {
    ...Default.args,
    itemText: "Modified & Active",
    modified: true,
    active: true,
  },
}

export const SimpleGridExample9Items = () => (
  <Stack gap={0}>
    <ListItem {...(Default.args as ListItemProps)} />
    <ListItem {...(UploadCard.args as ListItemProps)} />
    <ListItem {...(Disabled.args as ListItemProps)} />
    <ListItem {...(Modified.args as ListItemProps)} />
    <ListItem {...(Active.args as ListItemProps)} />
    <ListItem {...(ModifiedAndActive.args as ListItemProps)} />
    <ListItem {...(WithLongText.args as ListItemProps)} />
    <ListItem {...(WithoutSecondaryActions.args as ListItemProps)} />
    <ListItem {...(WithoutSecondaryText.args as ListItemProps)} />
  </Stack>
)
