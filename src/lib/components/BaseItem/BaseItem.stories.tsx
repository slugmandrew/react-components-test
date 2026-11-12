import { BaseItem } from "./BaseItem"
import { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, userEvent, within } from "storybook/test"
import squareCardClasses from "./Square.module.css"
import flexBasisClasses from "./FlexBasis.module.css"
import minHeightClasses from "./MinHeight.module.css"
import { Group, SimpleGrid, Stack } from "@mantine/core"
import { textOptions } from "../../../storybook/mixins"
import React from "react"

const meta = {
  title: "Formpipe/Cards/BaseItem",
  component: BaseItem,
  argTypes: {
    onClick: {
      control: false,
      description: "The action to run when the item is clicked",
      table: {
        category: "Primary Action",
      },
    },
    disabled: {
      control: "boolean",
      description: "Whether the item is disabled",
      table: {
        category: "Toggles",
      },
    },
    modified: {
      control: "boolean",
      description: "Whether the item represents a thing in a modified state",
      table: {
        category: "Toggles",
      },
    },
    active: {
      control: "boolean",
      description: "Whether the item represents a thing in an active state",
      table: {
        category: "Toggles",
      },
    },
  },
  args: {
    type: "card",
    onClick: fn(),
    classes: minHeightClasses,
  },
} satisfies Meta<typeof BaseItem>

export default meta
type Story = StoryObj<typeof BaseItem>

export const Default: Story = {
  args: {
    children: "The base item starts with width at 100%, which we can override in child items.",
  },
  play: async ({ canvasElement, args }) => {
    const item = within(canvasElement).getByRole("button")
    await expect(item).toHaveAttribute("data-type", args.type)
    item.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onClick).toHaveBeenCalledOnce()
    await userEvent.keyboard(" ")
    await expect(args.onClick).toHaveBeenCalledTimes(2)
  },
}

export const ListMode: Story = {
  ...Default,
  args: { ...Default.args, type: "item" },
}

export const NotClickable: Story = {
  args: {
    children: "Even if it has no main action, it can still have secondary ones.",
    onClick: undefined,
  },
}

export const Disabled: Story = {
  args: {
    children: "Disabled items can't have any actions associated.",
    disabled: true,
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole("button")).not.toBeInTheDocument()
    await userEvent.click(canvas.getByText(String(args.children)))
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}

export const DisabledListMode: Story = {
  ...Disabled,
  args: { ...Disabled.args, type: "item" },
}

export const Modified: Story = {
  args: {
    children: "When something is being / has been edited, the modified prop shows a nice red bar.",
    modified: true,
  },
}

export const Active: Story = {
  args: {
    children: "The active prop shows a slightly darker border to indicate selection.",
    active: true,
  },
}

export const ModifiedAndActive: Story = {
  args: {
    children: "The modified and active props can be combined.",
    modified: true,
    active: true,
  },
}

export const Square: Story = {
  args: {
    children: "This item has a fixed width and height, because we passed in a custom CSS module, which is merged with the base one.",
    classes: squareCardClasses,
  },
}

export const FlexBasis1: Story = {
  args: {
    children: "The item will flex between 5 and 15 rem.",
    classes: flexBasisClasses,
  },
  render: (args) => (
    <Group w={"400px"} grow bd={"1px solid red"} p={"md"}>
      <BaseItem {...args} />
      <BaseItem {...args} />
      <BaseItem {...args} />
      <BaseItem {...args} />
      <BaseItem {...args} />
    </Group>
  ),
}

export const FlexBasis2: Story = {
  args: {
    children: <div>The item will flex between 5 and 15 rem.</div>,
    classes: flexBasisClasses,
  },
  render: (args) => (
    <Group w={"500px"} grow bd={"1px solid red"} p={"md"}>
      <BaseItem {...args} />
      <BaseItem {...args} />
      <BaseItem {...args} />
      <BaseItem {...args} />
      <BaseItem {...args} />
    </Group>
  ),
}

export const FlexBasis3: Story = {
  args: {
    children: <div>The item will flex between 5 and 15 rem.</div>,
    classes: flexBasisClasses,
  },
  render: (args) => (
    <Group w={"600px"} grow bd={"1px solid red"} p={"md"}>
      <BaseItem {...args} />
      <BaseItem {...args} />
      <BaseItem {...args} />
      <BaseItem {...args} />
      <BaseItem {...args} />
    </Group>
  ),
}

export const FlexBasis4: Story = {
  args: {
    children: <div>The item will flex between 5 and 15 rem.</div>,
    classes: flexBasisClasses,
  },
  render: (args) => (
    <Group w={"100%"} grow bd={"1px solid red"} p={"md"}>
      <BaseItem {...args} />
      <BaseItem {...args} />
      <BaseItem {...args} />
      <BaseItem {...args} />
      <BaseItem {...args} />
    </Group>
  ),
}

export const FlexBasisSimpleGrid: Story = {
  args: {
    children: <div>The item will flex between 5 and 15 rem.</div>,
    classes: flexBasisClasses,
  },
  render: (args) => (
    <SimpleGrid cols={4}>
      <BaseItem {...args} />
      <BaseItem {...args} />
      <BaseItem {...args} />
      <BaseItem {...args} />
      <BaseItem {...args} />
    </SimpleGrid>
  ),
}

export const SmallPadding: Story = {
  args: {
    children: "This item has small padding.",
    onClick: undefined,
    p: "sm",
  },
}

export const ExtraLargePadding: Story = {
  args: {
    children: "This item has extra large padding.",
    onClick: undefined,
    p: "xxl",
  },
}

export const CustomHeight: Story = {
  args: {
    onClick: undefined,
    h: "10rem",
    children: (
      <Stack h={"100%"} justify={"center"}>
        {textOptions[1]}
      </Stack>
    ),
  },
}

export const CustomWidth: Story = {
  args: {
    onClick: undefined,
    w: "40rem",
    children: (
      <Group w={"100%"} justify={"flex-end"}>
        {textOptions[1]}
      </Group>
    ),
  },
}
