import { expect, fn, userEvent, waitFor, within } from "storybook/test"
import { ListCard } from "./ListCard"
import { Meta, StoryObj } from "@storybook/react-vite"
import { iconControl } from "../../../storybook/mixins"

/**
 * ListCard is showcased here with some simple examples.
 */
const meta = {
  component: ListCard,
  title: "Lasernet/Cards/ListCard",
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
      description: "The icon to display in the top right",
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

const checkLayout: NonNullable<Story["play"]> = async ({ canvasElement, args }) => {
  const canvas = within(canvasElement)
  await document.fonts.ready
  await waitFor(() => {
    const card = canvas.getByTestId(`ActionCard-${args.text}`).getBoundingClientRect()
    const title = canvas.getByText(args.text).getBoundingClientRect()
    const secondary = canvas.queryByTestId(`ActionCard-${args.text}-Secondary-Section`)?.getBoundingClientRect()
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
  play: checkLayout,
}

export const UploadCard: Story = {
  args: {
    text: "Standard Document Upload",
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
  ...UploadCard,
  globals: { viewport: { value: "iphonex", isRotated: false } },
}

export const WithoutSecondaryText: Story = {
  args: { text: "Document ID", secondaryText: undefined },
  play: checkLayout,
}

export const WithoutActions: Story = {
  args: { secondaryText: undefined, secondaryActions: [] },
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
    icon: undefined,
    tooltip: undefined,
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const modifiedIcon = canvas.getByTestId("icon-circle-info")

    await expect(modifiedIcon).toBeVisible()
    await userEvent.hover(modifiedIcon)
    await expect(await within(canvasElement.ownerDocument.body).findByRole("tooltip")).toHaveTextContent(`${args.text} has unsaved changes`)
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
