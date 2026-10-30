import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Group, Stack, Text, Title } from "@mantine/core"
import { AccountDrawer } from "./AccountDrawer"
import { Button } from "../Button/Button"

const meta = {
  title: "Lasernet/AccountDrawer",
  component: AccountDrawer,
  parameters: {
    layout: "centered",
  },
  args: {
    username: "Alex Example",
    version: "1.0.0",
    onSignOut: fn(),
    onChangePassword: fn(),
    children: <a href={"https://kb.lasernetgroup.com/"}>Documentation</a>,
  },
} satisfies Meta<typeof AccountDrawer>

export default meta
type Story = StoryObj<typeof AccountDrawer>

/**
 * Variants
 */
export const Default: Story = {}

export const KeepDetails: Story = {
  args: {
    name: "keep-account-info",
    version: undefined,
    details: (
      <Stack>
        <Group>
          IP Address: <span>192.0.2.10</span>
        </Group>
        <Stack>
          <Group>
            Version: <span>1.0.0</span>
          </Group>
          <Group>
            Build: <span>12345</span>
          </Group>
        </Stack>
      </Stack>
    ),
    children: (
      <>
        <Title order={6} pt={"lg"} fz={"sm"} fw={700}>
          GENERAL DOCUMENTATION
        </Title>
        <Group>
          <Text>Click below to view our documentation hub.</Text>
        </Group>
        <Group>
          <Button rightIcon={"arrow-up-right-from-square"} variant={"outline"} onClick={() => window.open("https://kb.lasernetgroup.com/")}>
            View Lasernet Knowledge Base
          </Button>
        </Group>
        <Title order={6} pt={"lg"} fz={"sm"} fw={700}>
          TECHNICAL DOCUMENTATION
        </Title>
        <Group>
          <Text>Lasernet Keep has a fully-functional REST API.</Text>
          <Text>Click below to view our Swagger documentation.</Text>
        </Group>
        <Group>
          <Button rightIcon={"arrow-up-right-from-square"} variant={"outline"} onClick={fn()}>
            View REST API documentation
          </Button>
        </Group>
        <Title order={6} pt={"lg"} fz={"sm"} fw={700}>
          LEGAL & LICENSING DETAILS
        </Title>
        <Group>
          <Text maw={"25rem"}>Click below to view our End User License Agreement and other legal documents.</Text>
          <Button rightIcon={"arrow-up-right-from-square"} variant={"outline"} onClick={() => window.open("https://www.lasernetgroup.com/legal/")}>
            View Lasernet Legal Hub
          </Button>
        </Group>
      </>
    ),
  },
}

export const ManageDetails: Story = {
  args: {
    name: "manage-account-info",
    version: undefined,
    details: (
      <Group>
        Version: <span>11.0.0</span>
      </Group>
    ),
    children: (
      <>
        <Title order={6} pt={"lg"} fz={"sm"} fw={700}>
          GENERAL DOCUMENTATION
        </Title>
        <Group>
          <Text>Click below to view our documentation hub.</Text>
        </Group>
        <Group>
          <Button rightIcon={"arrow-up-right-from-square"} variant={"outline"} onClick={() => window.open("https://kb.lasernetgroup.com/docs/lasernet")}>
            View Lasernet Knowledge Base
          </Button>
        </Group>
      </>
    ),
  },
}

export const SigningOut: Story = {
  args: {
    signingOut: true,
  },
}

export const Failed: Story = {
  args: {
    error: "Unable to sign out. Try again.",
  },
}
