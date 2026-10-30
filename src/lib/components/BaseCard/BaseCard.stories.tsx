import { BaseCard } from "./BaseCard"
import { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, waitFor, within } from "storybook/test"
import squareCardClasses from "./SquareCard.module.css"
import flexBasisClasses from "./FlexBasisCard.module.css"
import { Box, Group, SimpleGrid, Stack, Text, Title, Tooltip } from "@mantine/core"
import { textOptions } from "../../../storybook/mixins"
import { Icon } from "../Icon/Icon"
import React from "react"

const meta = {
  title: "Lasernet/Cards/BaseCard",
  component: BaseCard,
  argTypes: {
    onClick: {
      control: false,
      description: "The action to run when the card is clicked",
      table: {
        category: "Primary Action",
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
    active: {
      control: "boolean",
      description: "Whether the card represents a thing in an active state",
      table: {
        category: "Toggles",
      },
    },
  },
  args: {
    onClick: fn(),
    secondaryActions: [
      { icon: "pen-to-square", label: "Edit", onClick: fn() },
      { icon: "copy", label: "Clone", onClick: fn() },
      { icon: "trash-can", label: "Delete", onClick: fn() },
    ],
  },
} satisfies Meta<typeof BaseCard>

export default meta
type Story = StoryObj<typeof BaseCard>

export const Default: Story = {
  args: {
    children: "The base card starts with width at 100%, which we can override in child cards.",
  },
}

export const NotClickable: Story = {
  args: {
    children: "Even if it has no main action, it can still have secondary ones.",
    onClick: undefined,
  },
}

export const Featured: Story = {
  args: {
    children: "... unless it's a featured card, as these are just for calls-to-action.",
    featured: true,
  },
}

export const Disabled: Story = {
  args: {
    children: "Disabled cards can't have any actions associated.",
    disabled: true,
  },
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
    children: "The modified and active props can be combined, so active should take precedence.",
    modified: true,
    active: true,
  },
}

export const Square: Story = {
  args: {
    children: "This card has a fixed width and height, because we passed in a custom CSS module, which is merged with the base one.",
    classes: squareCardClasses,
  },
}

export const FlexBasis1: Story = {
  args: {
    children: "The card will flex between 5 and 15 rem.",
    classes: flexBasisClasses,
  },
  render: (args) => (
    <Group w={"400px"} grow bd={"1px solid red"} p={"md"}>
      <BaseCard {...args} />
      <BaseCard {...args} />
      <BaseCard {...args} />
      <BaseCard {...args} />
      <BaseCard {...args} />
    </Group>
  ),
}

export const FlexBasis2: Story = {
  args: {
    children: <div>The card will flex between 5 and 15 rem.</div>,
    classes: flexBasisClasses,
  },
  render: (args) => (
    <Group w={"500px"} grow bd={"1px solid red"} p={"md"}>
      <BaseCard {...args} />
      <BaseCard {...args} />
      <BaseCard {...args} />
      <BaseCard {...args} />
      <BaseCard {...args} />
    </Group>
  ),
}

export const FlexBasis3: Story = {
  args: {
    children: <div>The card will flex between 5 and 15 rem.</div>,
    classes: flexBasisClasses,
  },
  render: (args) => (
    <Group w={"600px"} grow bd={"1px solid red"} p={"md"}>
      <BaseCard {...args} />
      <BaseCard {...args} />
      <BaseCard {...args} />
      <BaseCard {...args} />
      <BaseCard {...args} />
    </Group>
  ),
}

export const FlexBasis4: Story = {
  args: {
    children: <div>The card will flex between 5 and 15 rem.</div>,
    classes: flexBasisClasses,
  },
  render: (args) => (
    <Group w={"100%"} grow bd={"1px solid red"} p={"md"}>
      <BaseCard {...args} />
      <BaseCard {...args} />
      <BaseCard {...args} />
      <BaseCard {...args} />
      <BaseCard {...args} />
    </Group>
  ),
}

export const FlexBasisSimpleGrid: Story = {
  args: {
    children: <div>The card will flex between 5 and 15 rem.</div>,
    classes: flexBasisClasses,
  },
  render: (args) => (
    <SimpleGrid cols={4}>
      <BaseCard {...args} />
      <BaseCard {...args} />
      <BaseCard {...args} />
      <BaseCard {...args} />
      <BaseCard {...args} />
    </SimpleGrid>
  ),
}

export const SmallPadding: Story = {
  args: {
    children: "This card has small padding.",
    onClick: undefined,
    p: "sm",
  },
}

export const ExtraLargePadding: Story = {
  args: {
    children: "This card has extra large padding.",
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

// An example of how we could use the card to build more complex components
export const NoteCard: Story = {
  args: {
    onClick: undefined,
    p: "lg",
    w: "50rem",
    children: (
      <Stack h="100%" justify={"space-between"}>
        <Group justify={"space-between"}>
          <Group>
            <Icon name={"user"} />
            <Title order={4}>A. NAME</Title>
          </Group>
          <Group>
            <Text>3:44 PM</Text>
            <Icon name={"ellipsis-vertical"} />
          </Group>
        </Group>
        <Text>{textOptions[2]}</Text>
      </Stack>
    ),
  },
}

// Keep owns KeyIcon, HasErrors and ConstraintsIcons. These examples use the
// library icons in their place and omit the optional FloatingButtons.
const keepKeys = [
  { keyName: "documentId", label: "Document ID", numeric: true, readOnly: true, required: false, error: false },
  { keyName: "stringKey1", label: "String Key 1", numeric: false, readOnly: false, required: true, error: false },
  { keyName: "stringKey3", label: "String Key 3", numeric: false, readOnly: false, required: false, error: true },
]

export const KeepKeyCards: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Keep-style key cards with informational indicators beside the label and a separate action area on the right. Set actionsPosition="end" to centre the heading across the full card height. Key types, validation errors and constraints use representative library icons; the optional Keep-only FloatingButtons are omitted.',
      },
    },
  },
  args: {
    h: "5rem",
    actionsPosition: "end",
    active: false,
    modified: false,
  },
  render: (args) => (
    <Stack gap="md" w="100%">
      {keepKeys.map(({ keyName, label, numeric, readOnly, required, error }) => (
        <BaseCard {...args} key={keyName} aria-label={label} data-testid={`keep-key-${keyName}`}>
          <Group h="100%" wrap="nowrap" miw={0}>
            <Icon name={numeric ? "input-numeric" : "input-text"} />
            <Group gap="md" wrap="nowrap" miw={0}>
              <Title order={4} style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {label}
              </Title>
              {error && (
                <Tooltip label="This key has validation errors">
                  <Box component="span" c="red" role="img" aria-label="Has errors" style={{ flexShrink: 0 }}>
                    <Icon name="circle-exclamation" />
                  </Box>
                </Tooltip>
              )}
              {readOnly && (
                <Tooltip label="Read-only">
                  <Box component="span" role="img" aria-label="Read-only" style={{ flexShrink: 0 }}>
                    <Icon name="lock-keyhole" />
                  </Box>
                </Tooltip>
              )}
              {required && (
                <Tooltip label="Required">
                  <Box component="span" role="img" aria-label="Required" style={{ flexShrink: 0 }}>
                    <Icon name="asterisk" />
                  </Box>
                </Tooltip>
              )}
            </Group>
          </Group>
        </BaseCard>
      ))}
    </Stack>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await document.fonts.ready
    if (args.actionsPosition !== "end") return

    await waitFor(() => {
      for (const { keyName, label } of keepKeys) {
        const card = canvas.getByTestId(`keep-key-${keyName}`)
        const bounds = card.getBoundingClientRect()
        const heading = within(card).getByRole("heading", { name: label }).getBoundingClientRect()
        expect(Math.abs(heading.top + heading.height / 2 - (bounds.top + bounds.height / 2))).toBeLessThan(1)

        const actions = within(card).queryByRole("group", { name: "Card actions" })
        if (actions) {
          const actionBounds = actions.getBoundingClientRect()
          expect(heading.right).toBeLessThanOrEqual(actionBounds.left)
          expect(Math.abs(actionBounds.top + actionBounds.height / 2 - (bounds.top + bounds.height / 2))).toBeLessThan(1)
        }
      }
    })
  },
}
