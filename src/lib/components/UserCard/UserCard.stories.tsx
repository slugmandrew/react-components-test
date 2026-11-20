import { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"
import { UserCard, UserCardProps } from "./UserCard"
import drPepper from "./../../images/pink-hair-girl.png"
import { CardGrid } from "../CardGrid/CardGrid"
import React from "react"

const meta = {
  title: "Lasernet/Cards/UserCard",
  component: UserCard,
  argTypes: {
    onClick: {
      control: false,
      description: "The action to run when the card is clicked",
      table: {
        category: "Primary Action",
      },
    },
    disabled: {
      control: "boolean",
      description: "Whether the card is disabled",
      table: {
        category: "Toggles",
      },
    },
    isDeactivated: {
      control: "boolean",
      description: "Whether the user account is deactivated. Deactivated accounts remain editable.",
      table: {
        category: "Toggles",
        defaultValue: { summary: "false" },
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
} satisfies Meta<typeof UserCard>

export default meta
type Story = StoryObj<typeof UserCard>

export const Default: Story = {
  args: {
    username: "john.doe",
    fullName: "John Doe",
    onClick: fn(),
    groups: ["administrators", "users", "developers"],
    secondaryActions: [
      { icon: "copy", label: "Clone", onClick: fn() },
      { icon: "trash-can", label: "Delete", onClick: fn() },
    ],
  },
}

export const Admin: Story = {
  args: {
    ...Default.args,
    username: "admin",
    fullName: "Adam Min",
    isAdmin: true,
  },
}

export const Disabled: Story = {
  args: {
    ...Default.args,
    username: "disabled.user",
    fullName: "Dee Sabled",
    disabled: true,
  },
}

export const DeactivatedUser: Story = {
  args: {
    ...Default.args,
    username: "deactivated.user",
    fullName: "Deactivated User",
    isDeactivated: true,
    onClick: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const icon = canvas.getByTestId("icon-ban")
    await userEvent.hover(icon)
    await expect(await within(canvasElement.ownerDocument.body).findByRole("tooltip")).toHaveTextContent("User is deactivated")
    await userEvent.unhover(icon)
    const card = canvas.getByRole("button", { name: "deactivated.user" })
    card.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}

export const Modified: Story = {
  args: {
    ...Default.args,
    username: "modified.user",
    fullName: "Mo D. Fied",
    modified: true,
  },
}

export const LongGroupName: Story = {
  args: {
    ...Default.args,
    groups: ["administrators", "a-very-long-group-name-that-is-annoying-to-render", "users"],
  },
}

export const LotsOfGroups: Story = {
  args: {
    ...Default.args,
    groups: [
      "administrators",
      "users",
      "developers",
      "managers",
      "interns",
      "contractors",
      "guests",
      "a-very-long-group-name-that-is-annoying-to-render",
      "support",
      "sales",
    ],
  },
}

export const NoGroups: Story = {
  args: {
    ...Default.args,
    groups: [],
  },
}

export const NoFullName: Story = {
  args: {
    ...Default.args,
    fullName: undefined,
  },
}

export const UsernameTooLong: Story = {
  args: {
    ...Default.args,
    username: "this.is.a.really.long.username.that.should.be.truncated.because.it.probably.wont.fit.on.a.card.of.a.reasonable.size",
  },
}

export const FullNameTooLong: Story = {
  args: {
    ...Default.args,
    fullName: "This is a really long full name that should be truncated because it probably won't fit on a card of a reasonable size",
    username: "long.fullname",
  },
}

export const WithAvatar: Story = {
  args: {
    ...Default.args,
    username: "dr.pepper",
    fullName: "Cherry Pepper",
    avatarUrl: drPepper,
  },
}

export const UserCardGrid = () => (
  <CardGrid>
    <UserCard {...(Default.args as UserCardProps)} />
    <UserCard {...(Admin.args as UserCardProps)} />
    <UserCard {...(Disabled.args as UserCardProps)} />
    <UserCard {...(DeactivatedUser.args as UserCardProps)} />
    <UserCard {...(Modified.args as UserCardProps)} />
    <UserCard {...(NoFullName.args as UserCardProps)} />
    <UserCard {...(NoGroups.args as UserCardProps)} />
    <UserCard {...(LotsOfGroups.args as UserCardProps)} />
    <UserCard {...(UsernameTooLong.args as UserCardProps)} />
    <UserCard {...(FullNameTooLong.args as UserCardProps)} />
    <UserCard {...(WithAvatar.args as UserCardProps)} />
  </CardGrid>
)

export const NarrowWithActions: Story = {
  ...LotsOfGroups,
  render: (args) => (
    <div style={{ width: 320, maxWidth: "100%" }}>
      <UserCard {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await canvas.findByText(/^[0-9]+ more$/)
    const card = canvas.getByTestId("UserCard-john.doe")
    await userEvent.hover(card)
    const actionButton = canvas.queryByRole("button", { name: "Secondary Actions" }) ?? canvas.getByTestId("CardAction-Clone")
    const actions = actionButton.closest("[data-card-actions]")
    if (!(actions instanceof HTMLElement)) throw new Error("UserCard must render its secondary action container")
    const actionBounds = actions.getBoundingClientRect()
    const cardBounds = canvas.getByTestId("UserCard-john.doe").getBoundingClientRect()
    expect(cardBounds.height).toBeGreaterThan(0)
    expect(cardBounds.height).toBeLessThanOrEqual(304)
    const primaryIcon = canvas.getByTestId("icon-user").getBoundingClientRect()
    const buttons = within(actions).queryByRole("button", { name: "Secondary Actions" })
      ? within(actions).getAllByRole("button")
      : within(actions).getAllByTestId(/^CardAction-/)
    const lastButton = buttons[buttons.length - 1].getBoundingClientRect()
    expect(lastButton.width).toBe(28)
    expect(lastButton.right).toBeLessThan(cardBounds.right)
    expect(Math.abs(primaryIcon.right - lastButton.right)).toBeLessThan(1)
    for (const badge of canvasElement.querySelectorAll(".mantine-Badge-root")) {
      const bounds = badge.getBoundingClientRect()
      expect(bounds.bottom <= actionBounds.top || bounds.right <= actionBounds.left).toBe(true)
      expect(bounds.left).toBeGreaterThan(cardBounds.left)
      expect(bounds.right).toBeLessThan(cardBounds.right)
    }
  },
}

export const NarrowWithActionsMobile: Story = {
  ...NarrowWithActions,
  globals: { viewport: { value: "iphonex", isRotated: false } },
}

export const ResponsiveGroups: Story = {
  args: { username: "group.member", groups: ["Authors", "Engineering", "Support", "Reviewers", "Managers", "Guests"] },
  render: (args) => (
    <div data-testid="resizable-card" style={{ width: 320 }}>
      <UserCard {...args} />
    </div>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await canvasElement.ownerDocument.fonts.ready
    const summary = await canvas.findByText(/^[0-9]+ more$/)
    const initialHiddenCount = Number(summary.textContent?.split(" ")[0])
    expect(initialHiddenCount).toBeGreaterThan(0)
    const badges = Array.from(canvasElement.querySelectorAll(".mantine-Badge-root"))
    const firstTop = badges[0].getBoundingClientRect().top
    for (const badge of badges) {
      expect(Math.abs(badge.getBoundingClientRect().top - firstTop)).toBeLessThan(1)
    }
    const visibleGroups = badges.filter((badge) => !badge.contains(summary)).map((badge) => badge.textContent)
    expect(visibleGroups.length + initialHiddenCount).toBe(args.groups?.length)
    // OverflowList can replace the badge during resize measurement. A synthetic
    // pointer does not follow that replacement, so reacquire its hover target.
    const tooltip = await waitFor(async () => {
      await userEvent.hover(canvas.getByText(/^[0-9]+ more$/))
      const currentTooltip = within(canvasElement.ownerDocument.body).getByRole("tooltip")
      expect(currentTooltip).toBeVisible()
      return currentTooltip
    })
    for (const group of args.groups?.slice(visibleGroups.length) ?? []) {
      expect(tooltip).toHaveTextContent(group)
    }
    await userEvent.unhover(canvas.getByText(/^[0-9]+ more$/))
    canvas.getByTestId("resizable-card").style.width = "760px"
    await waitFor(() => expect(canvas.queryByText(/^[0-9]+ more$/)).not.toBeInTheDocument())
    for (const group of args.groups ?? []) expect(canvas.getByText(group)).toBeVisible()
    canvas.getByTestId("resizable-card").style.width = "320px"
    await waitFor(() => expect(canvas.getByText(`${initialHiddenCount} more`)).toBeVisible())
  },
}

export const ResponsiveListGroups: Story = {
  args: { ...ResponsiveGroups.args, type: "item", fullName: "Group Member" },
  render: (args) => (
    <div data-testid={"resizable-list"} style={{ width: 1068 }}>
      <UserCard {...args} />
    </div>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await canvasElement.ownerDocument.fonts.ready
    for (const width of [1068, 1334, 868, 1068]) {
      canvas.getByTestId("resizable-list").style.width = `${width}px`
      await waitFor(() => {
        const badges = Array.from(canvasElement.querySelectorAll(".mantine-Badge-root"))
        expect(badges.length).toBeGreaterThan(0)
        const firstTop = badges[0].getBoundingClientRect().top
        for (const badge of badges) {
          expect(Math.abs(badge.getBoundingClientRect().top - firstTop)).toBeLessThan(1)
          expect(badge.getBoundingClientRect().right).toBeLessThanOrEqual(canvas.getByTestId("resizable-list").getBoundingClientRect().right)
        }
        const summary = canvas.queryByText(/^[0-9]+ more$/)
        const hiddenCount = summary ? Number(summary.textContent?.split(" ")[0]) : 0
        expect(badges.length - (summary ? 1 : 0) + hiddenCount).toBe(args.groups?.length)
      })
    }
  },
}
