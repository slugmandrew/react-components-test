import { Meta, StoryObj } from "@storybook/react"
import { fn } from "@storybook/test"
import { UserCard } from "./UserCard"
import wokeGirl from "./../../../images/pink-hair-girl.png"
import { Group, Stack } from "@mantine/core"

const meta = {
  title: "Formpipe/Cards/UserCard",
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
    modified: {
      control: "boolean",
      description: "Whether the card represents a thing in a modified state",
      table: {
        category: "Toggles",
      },
    },
  },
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
} satisfies Meta<typeof UserCard>

export default meta
type Story = StoryObj<typeof UserCard>

export const Default: Story = {
  args: {},
}

export const Admin: Story = {
  args: {
    isAdmin: true,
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

export const LongGroupName: Story = {
  args: {
    groups: ["administrators", "a-very-long-group-name-that-is-annoying-to-render", "users"],
  },
}

export const LotsOfGroups: Story = {
  args: {
    groups: [
      "administrators",
      "a-very-long-group-name-that-is-annoying-to-render",
      "users",
      "developers",
      "managers",
      "interns",
      "contractors",
      "guests",
      "support",
      "sales",
    ],
  },
}

export const NoGroups: Story = {
  args: {
    groups: [],
  },
}

export const NoFullName: Story = {
  args: {
    fullName: undefined,
  },
}

export const UsernameTooLong: Story = {
  args: {
    username: "this.is.a.really.long.username.that.should.be.truncated",
  },
}

export const FullNameTooLong: Story = {
  args: {
    fullName: "This is a really long full name that should be truncated",
  },
}

export const WithAvatar: Story = {
  args: {
    username: "sexy.lady",
    fullName: "Sexy Lady",
    avatarUrl: wokeGirl,
  },
}
