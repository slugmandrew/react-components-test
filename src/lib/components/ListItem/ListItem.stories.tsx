import { expect, fn, userEvent, waitFor, within } from "storybook/test"
import { ListItem, ListItemProps } from "./ListItem"
import { Meta, StoryObj } from "@storybook/react-vite"
import { iconControl } from "../../../storybook/mixins"
import React from "react"
import { Avatar, Stack } from "@mantine/core"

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
    summary: {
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
  await canvasElement.ownerDocument.fonts.ready
  const heading = canvas.getByText(args.itemText)
  const item = heading.closest("button[data-type], section[data-type]")
  if (!item) throw new Error("ListItem must render a BaseItem surface")
  await expect(item).toHaveAttribute("data-type", args.type ?? "item")
  // Hover reveals the action controls on desktop; touch layouts show the menu.
  await userEvent.hover(heading)
  await waitFor(() => {
    const bounds = item.getBoundingClientRect()
    const title = heading.getBoundingClientRect()
    const icon = canvas.getByTestId(`icon-${args.icon}`).getBoundingClientRect()
    expect(bounds.height).toBeGreaterThan(0)
    expect(icon.left).toBeGreaterThan(bounds.left)
    // Narrow items may wrap the icon above the text, but must not overlap it.
    expect(icon.right <= title.left || icon.bottom <= title.top).toBe(true)
    expect(title.top).toBeGreaterThan(bounds.top)
    expect(title.right).toBeLessThan(bounds.right)
    expect(title.bottom).toBeLessThan(bounds.bottom)

    if (typeof args.summary === "string" && getComputedStyle(canvas.getByText(args.summary)).display !== "none") {
      const secondary = canvas.getByText(args.summary).getBoundingClientRect()
      expect(secondary.left >= title.right || secondary.top >= title.bottom).toBe(true)
      expect(secondary.bottom).toBeLessThan(bounds.bottom)
      expect(secondary.right).toBeLessThan(bounds.right)
    }

    if (args.secondaryActions?.length) {
      const action = canvas.queryByRole("button", { name: "Secondary Actions" }) ?? canvas.getByTestId("CardAction-Edit")
      const actions = action.closest("[data-card-actions]")
      if (!actions) throw new Error("ListItem must render its secondary action container")
      const actionBounds = actions.getBoundingClientRect()
      const textBottom = typeof args.summary === "string" ? canvas.getByText(args.summary).getBoundingClientRect().bottom : title.bottom
      expect(actionBounds.left >= title.right || actionBounds.top >= textBottom).toBe(true)
      expect(actionBounds.right).toBeLessThan(bounds.right)
      expect(actionBounds.top).toBeGreaterThan(bounds.top)
      expect(actionBounds.bottom).toBeLessThan(bounds.bottom)
    }
  })
}

export const Default: Story = {
  args: {
    itemText: "List Item",
    summary: "This is some additional text",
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
    type: "card",
    itemText: "Standard Document Upload",
    summary: "standard-document-upload",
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
  ...UploadCard,
  globals: { viewport: { value: "iphonex", isRotated: false } },
}

export const WithoutSecondaryText: Story = {
  args: {
    ...Default.args,
    itemText: "No Secondary Text",
    summary: undefined,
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
    summary: "This is some additional information that is also quite long and should be truncated with an ellipsis if it exceeds the width of the card",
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

// Can be used to pass in almost anything
export const WithCustomIcon: Story = {
  args: {
    ...Default.args,
    itemText: "Drew Spencer",
    icon: <Avatar name={"Drew Spencer"} allowedInitialsColors={["blue"]} color={"initials"} />,
  },
}

export const Deactivated: Story = {
  args: {
    ...Default.args,
    isDeactivated: true,
    tooltip: "You do not have access",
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

export const KeyboardActions: Story = {
  args: { ...Default.args },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const heading = canvas.getByText(args.itemText)
    const primary = heading.closest("button")
    if (!primary) throw new Error("Clickable ListItem must expose a primary button")
    primary.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onClick).toHaveBeenCalledOnce()
    const menu = canvas.queryByRole("button", { name: "Secondary Actions" })
    if (menu) {
      await userEvent.tab()
      await expect(menu).toHaveFocus()
      await userEvent.keyboard("{Enter}")
      await userEvent.click(await within(canvasElement.ownerDocument.body).findByRole("menuitem", { name: "Edit" }))
    } else {
      await userEvent.tab()
      await expect(canvas.getByRole("button", { name: "Edit" })).toHaveFocus()
      await userEvent.keyboard(" ")
    }
    await expect(args.secondaryActions?.[0].onClick).toHaveBeenCalledOnce()
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}

export const KeyboardActionsMobile: Story = {
  ...KeyboardActions,
  globals: { viewport: { value: "iphonex", isRotated: false } },
}
