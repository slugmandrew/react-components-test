import { ReactNode } from "react"
import type { Meta, StoryObj } from '@storybook/react'
import { expect, fn, userEvent, within, screen, waitFor } from "@storybook/test"
import { ExpandablePanel } from "./ExpandablePanel"
import { Flex, Text } from "@mantine/core"
import { IconType } from "../../global/Constants"

/** Mock child component */
const MockChild: ReactNode =
  <Flex justify="center" direction="column">
    <Text size="xl">FormpipeUI Expandable Panel Mock Content</Text>
    <Text size="sm">Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</Text>
  </Flex>

/**
 * Formpipe Expandable Panel story meta
 */
const meta = {
  title: 'Components/ExpandablePanel',
  component: ExpandablePanel,
} satisfies Meta<typeof ExpandablePanel>

export default meta
type Story = StoryObj<typeof meta>

/**
 *  Default story
 */
export const Default: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    panelIcon: IconType.Modules,
    children: MockChild,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const dropdownArrow = canvas.getByLabelText(`${args.title}-panel-button`)

    /** Panel should be expanded after click on dropdown arrow */
    await userEvent.click(dropdownArrow)
    await expect(canvas.queryByLabelText(`${args.title}-panel-content`)).toHaveAttribute("aria-hidden", "false")

    /** Wait for expand animation to finish (ensures consistent snapshot) */
    await waitFor(() => {
      expect(canvas.queryByLabelText(`${args.title}-panel-content`)).toHaveAttribute(
        "style",
        "box-sizing: border-box; opacity: 1; transition: opacity 200ms ease 0s;"
      )
    })
  }
}

/**
 *  Disabled story
 */
export const Disabled: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    panelIcon: IconType.Modules,
    children: MockChild,
    disabled: true,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const dropdownArrow = canvas.getByLabelText(`${args.title}-panel-button`)

    /** Panel should not expand after click on dropdown arrow */
    await userEvent.click(dropdownArrow)
    await expect(canvas.queryByLabelText(`${args.title}-panel-content`)).toHaveAttribute("aria-hidden", "true")
  }
}

/**
 *  No Shadow story
 */
export const NoShadow: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    panelIcon: IconType.Modules,
    children: MockChild,
    shadow: false,
  },
}

/**
 *  With Subtitle story
 */
export const WithSubtitle: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    panelIcon: IconType.Modules,
    children: MockChild,
    subtitle: "FormpipeUI Expandable Panel Subtitle",
  },
}

/**
 *  Large Title story
 */
export const LargeTitle: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    panelIcon: IconType.Modules,
    children: MockChild,
    titleOrder: 1,
  },
}

/**
 *  With Large Subtitle story
 */
export const WithLargeSubtitle: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    panelIcon: IconType.Modules,
    children: MockChild,
    titleOrder: 1,
    subtitle: "FormpipeUI Expandable Panel Subtitle",
    subtitleOrder: 3,
  },
}

/**
 *  Long Title story
 */
export const LongTitle: Story = {
  args: {
    title: "FormpipeUI Expandable Panel With An Extremely Long Title To See How The Component Renders",
    panelIcon: IconType.Modules,
    children: MockChild,
  },
}

/**
 *  With Long Subtitle story
 */
export const WithLongSubtitle: Story = {
  args: {
    title: "FormpipeUI Expandable Panel With An Extremely Long Title To See How The Component Renders",
    subtitle: "FormpipeUI Expandable Panel With An Extremely Long Subtitle To See How The Component Renders FormpipeUI Expandable Panel With An Extremely Long Subtitle To See How The Component Renders",
    panelIcon: IconType.Modules,
    children: MockChild,
  },
}

/**
 *  Fixed Width story
 */
export const FixedWidth: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    panelIcon: IconType.Modules,
    children: MockChild,
    width: "300px",
  },
}

/**
 *  Full Width story
 */
export const FullWidth: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    panelIcon: IconType.Modules,
    children: MockChild,
    fullWidth: true,
  },
}

/**
 *  With Actions story
 */
export const WithActions: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    panelIcon: IconType.Modules,
    children: MockChild,
    actions: [
      {
        label: "Test Action 1",
        iconType: IconType.Download,
        callback: fn(),
      },
      {
        label: "Test Action 2",
        iconType: IconType.FileReplace,
        callback: fn(),
      }
    ]
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const popoverButton = canvas.getByLabelText(`${args.title}-panel-popover-action`)

    /** Popover content should be displayed after click on button */
    await userEvent.click(popoverButton)
    await waitFor(() => {
      expect(screen.queryByLabelText(`${args.title}-panel-popover-content`)).toBeTruthy()
    })
    args.actions?.forEach((action) => expect(screen.queryByText(`${action.label}`)).toBeTruthy())

    /** Panel should still be collapsed */
    await expect(canvas.queryByLabelText(`${args.title}-panel-content`)).toHaveAttribute("aria-hidden", "true")

    /** Popover should not be shown after second click on button */
    await userEvent.click(popoverButton)
    await waitFor(() => {
      expect(screen.queryByLabelText(`${args.title}-panel-popover-content`)).toBeNull()
    })
    args.actions?.forEach((action) => expect(screen.queryByText(`${action.label}`)).toBeNull())

    /** Popover should reopen on third click */
    await userEvent.click(popoverButton)
    await waitFor(() => {
      expect(screen.queryByLabelText(`${args.title}-panel-popover-content`)).toBeTruthy()
    })
    args.actions?.forEach((action) => expect(screen.queryByText(`${action.label}`)).toBeTruthy())

    /** Clicking on action item 1 should invoke callback and close popover */
    const actionOneItem = screen.getByText(`${args.actions && args.actions[0].label}`)
    await userEvent.click(actionOneItem)
    await expect(args.actions && args.actions[0].callback).toHaveBeenCalled()
    await waitFor(() => {
      expect(screen.queryByLabelText(`${args.title}-panel-popover-content`)).toBeNull()
    })
    args.actions?.forEach((action) => expect(screen.queryByText(`${action.label}`)).toBeNull())

    /** Wait for collapse animation to finish (ensures consistent snapshot) */
    await waitFor(() => {
      expect(canvas.queryByLabelText(`${args.title}-panel-content`)).toHaveAttribute(
        "style",
        "box-sizing: border-box; opacity: 0; transition: opacity 200ms ease 0s; display: none; height: 0px; overflow: hidden;"
      )
    })
  }
}

/**
 *  With Action Buttons story
 */
export const WithActionButtons: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    panelIcon: IconType.Modules,
    children: MockChild,
    actionButtons: [
      {
        label: "Button 1",
        iconType: IconType.Add,
        callback: fn(),
      },
      {
        label: "Button 2",
        iconType: IconType.Groups,
        callback: fn(),
      }
    ]
  },
}

/**
 *  Collapse On Click Away story
 */
export const CollapseOnClickAway: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    panelIcon: IconType.Modules,
    children: MockChild,
    collapseOnClickAway: true,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const dropdownArrow = canvas.getByLabelText(`${args.title}-panel-button`)

    /** Panel should be expanded after click on dropdown arrow */
    await userEvent.click(dropdownArrow)
    await expect(canvas.queryByLabelText(`${args.title}-panel-content`)).toHaveAttribute("aria-hidden", "false")

    /** Panel should be collapsed after click away */
    await userEvent.click(document.body)
    await expect(canvas.queryByLabelText(`${args.title}-panel-content`)).toHaveAttribute("aria-hidden", "true")

    /** Wait for collapse animation to finish (ensures consistent snapshot) */
    await waitFor(() => {
      expect(canvas.queryByLabelText(`${args.title}-panel-content`)).toHaveAttribute(
        "style",
        "box-sizing: border-box; opacity: 0; transition: opacity 200ms ease 0s; display: none; height: 0px; overflow: hidden;"
      )
    })
  }
}

/**
 *  With All Options story
 */
export const WithAllOptions: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    panelIcon: IconType.Modules,
    children: MockChild,
    collapseOnClickAway: true,
    actions: [
      {
        label: "Test Action 1",
        iconType: IconType.Download,
        callback: fn(),
      },
      {
        label: "Test Action 2",
        iconType: IconType.FileReplace,
        callback: fn(),
      }
    ],
    actionButtons: [
      {
        label: "Button 1",
        iconType: IconType.Add,
        callback: fn(),
      },
      {
        label: "Button 2",
        iconType: IconType.Groups,
        callback: fn(),
      }
    ]
  },
}

/**
 *  No Children story
 */
export const NoChildren: Story = {
  args: {
    title: "FormpipeUI Expandable Panel",
    panelIcon: IconType.Modules,
  },
}
