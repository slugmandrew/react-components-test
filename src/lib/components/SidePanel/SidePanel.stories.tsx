import { Meta, StoryObj } from "@storybook/react-vite"
import { Stack, Text } from "@mantine/core"
import { Button } from "../Button/Button"
import { SidePanel } from "./SidePanel"

type Story = StoryObj<typeof SidePanel>

export default {
  title: "Lasernet/SidePanel",
  component: SidePanel,
} satisfies Meta<typeof SidePanel>

export const Basic: Story = {
  args: {
    title: "Filters",
    side: "left",
    children: (
      <Stack>
        <Text size="sm">Panel content sits in the page flow and pushes adjacent content across.</Text>
        <Button variant="outline">Apply filters</Button>
      </Stack>
    ),
  },
}

export const Collapsed: Story = {
  args: {
    ...Basic.args,
    defaultCollapsed: true,
  },
}
