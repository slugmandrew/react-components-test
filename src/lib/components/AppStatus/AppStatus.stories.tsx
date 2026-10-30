import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, waitFor, within } from "storybook/test"
import { Image, Stack, Text, Title, useComputedColorScheme } from "@mantine/core"
import { useState } from "react"
import { AppStatus } from "./AppStatus"
import manageLogoLight from "../../../storybook/assets/Lasernet-Manage-Logo-Primary-Dark.svg"
import manageLogoDark from "../../../storybook/assets/Lasernet-Manage-Logo-Off-White.svg"

const meta = {
  title: "Lasernet/AppStatus",
  component: AppStatus,
  parameters: {
    layout: "fullscreen",
  },
  args: {
    message: "Initialising...",
  },
} satisfies Meta<typeof AppStatus>

export default meta
type Story = StoryObj<typeof AppStatus>

/**
 * Variants
 */
export const Default: Story = {}

export const SlowLoading: Story = {
  args: {
    timeoutMs: 5000,
    onTimeout: fn(),
  },
  render: (args) => {
    const [timedOut, setTimedOut] = useState(false)

    return (
      <AppStatus
        {...args}
        message={timedOut ? "This is taking longer than expected. Please wait..." : args.message}
        onTimeout={() => {
          args.onTimeout?.()
          setTimedOut(true)
        }}
      />
    )
  },
}

export const Error: Story = {
  args: {
    error: true,
    message: "Unable to connect",
    onRetry: fn(),
  },
}

export const RichMessage: Story = {
  args: {
    error: true,
    message: (
      <Stack gap={"xs"}>
        <Title order={3}>Application failed to start</Title>
        <Text>Please check the server logs for more information.</Text>
      </Stack>
    ),
  },
}

export const CustomBrand: Story = {
  render: (args) => {
    const isLightMode = useComputedColorScheme() === "light"

    return (
      <AppStatus
        {...args}
        logo={<Image src={isLightMode ? manageLogoLight : manageLogoDark} alt={"Lasernet Manage logo"} w={300} maw={"100%"} h={"auto"} mb={"md"} />}
      />
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const logo = canvas.getByAltText("Lasernet Manage logo") as HTMLImageElement

    await expect(logo).toBeVisible()
    await waitFor(() => expect(logo.naturalWidth).toBeGreaterThan(0))
    await expect(canvas.queryByAltText("Lasernet logo")).not.toBeInTheDocument()
  },
}
