import { SegmentedControl, Stack, Tooltip, Text } from "@mantine/core"
import { Meta, StoryObj } from "@storybook/react-vite"
import { expect, waitFor, within } from "storybook/test"

/**
 * SegmentedControl is showcased here with some simple examples.
 *
 * We do not have our own SegmentedControl component as it is not needed. Simply using the Mantine SegmentedControl will use the
 * correct styles, as set in the theme.
 */
const meta = {
  component: SegmentedControl,
  title: "Mantine/SegmentedControl",
  parameters: {
    layout: "padded",
  },
  args: {
    data: ["One", "Two", "Three"],
  },
  argTypes: {},
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await waitFor(() => {
      // Hack to ensure the control is initialized and has the correct transition state
      const radioGroup = canvas.getByRole("radiogroup")
      expect(radioGroup.getAttribute("data-initialized")).toBe("true")
      const indicator = radioGroup.querySelector(":scope > span")
      expect(indicator).toHaveStyle("transition-duration: 0.2s")

      const selectedLabel = radioGroup.querySelector("input:checked + label")
      const indicatorBounds = indicator!.getBoundingClientRect()
      const labelBounds = selectedLabel!.getBoundingClientRect()
      for (const edge of ["top", "right", "bottom", "left"] as const) {
        expect(Math.abs(indicatorBounds[edge] - labelBounds[edge]), `${edge} edge`).toBeLessThan(0.5)
      }
    })
  },
} satisfies Meta<typeof SegmentedControl>

export default meta

type Story = StoryObj<typeof SegmentedControl>

export const Default: Story = {
  args: {
    data: ["One", "Two", "Three"],
  },
  play: async (context) => {
    const canvas = within(context.canvasElement)
    await context.userEvent.click(canvas.getByText("Three"))
    await expect(canvas.getByRole("radio", { name: "Three" })).toBeChecked()
    await meta.play(context)
    const selectedLabel = canvas.getByRole("radiogroup").querySelector("input:checked + label")
    await waitFor(() => expect(selectedLabel).toHaveStyle("box-shadow: none"))
  },
}

export const FullWidth: Story = {
  args: {
    fullWidth: true,
  },
}

export const Disabled: Story = {
  args: {
    disabled: true,
  },
}

export const PartlyDisabled: Story = {
  args: {
    data: [
      { value: "One", label: "One" },
      { value: "Two", label: "Two", disabled: true },
      { value: "Three", label: "Three", disabled: true },
    ],
  },
}

export const Vertical: Story = {
  args: {
    data: ["One", "Two", "Three"],
    orientation: "vertical",
  },
}

export const ExtraSmall: Story = {
  args: {
    data: ["One", "Two", "Three"],
    size: "xs",
  },
}

export const Small: Story = {
  args: {
    data: ["One", "Two", "Three"],
    size: "sm",
  },
}

export const Medium: Story = {
  args: {
    data: ["One", "Two", "Three"],
    size: "md",
  },
}

export const Large: Story = {
  args: {
    data: ["One", "Two", "Three"],
    size: "lg",
  },
}

export const ExtraLarge: Story = {
  args: {
    data: ["One", "Two", "Three"],
    size: "xl",
  },
}

export const MultiLine: Story = {
  args: {
    orientation: "vertical",
    data: [
      {
        value: "None",
        label: (
          <Stack gap={0} w={"100%"}>
            <Text fw={700} size={"lg"}>
              None
            </Text>
            <Text size={"sm"}>Documents will be kept indefinitely</Text>
          </Stack>
        ),
      },
      {
        value: "DOCUMENT_DEFINITION_WIDE",
        label: (
          <Stack gap={0} w={"100%"}>
            <Text fw={700} size={"lg"}>
              Fixed Time Period
            </Text>
            <Text size={"sm"}>Deleted after a specified period of time</Text>
          </Stack>
        ),
      },
      {
        value: "DOCUMENT_SPECIFIC",
        label: (
          <Stack gap={0}>
            <Text fw={700} size={"lg"}>
              Per-document
            </Text>
            <Text size={"sm"}>Deleted on a specific date, which is stored in a date key</Text>
          </Stack>
        ),
      },
    ],
  },
}
