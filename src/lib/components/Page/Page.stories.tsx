import { Page } from "lib/components/Page/Page"
import { Meta, StoryObj } from "@storybook/react"
import { Title } from "lib/components/Title/Title"
import { Button } from "lib/components/Button/Button"
import { Icon } from "lib/components/Icon/Icon"
import { Group } from "@mantine/core"
import { fn } from "@storybook/test"
import { Default, Wizard } from "lib/components/Tabs/Tabs.stories"

type Story = StoryObj<typeof Page>

export default {
  title: "Formpipe/Page",
  component: Page,
} satisfies Meta<typeof Page>

export const Welcome: Story = {
  args: {
    title: (
      <Title highlightedIndex={1} subtitle>
        Welcome Ben, what would you like to do today?
      </Title>
    ),
    description: "To get started use the options below.",
    rightWidgets: (
      <Group gap={"sm"}>
        <Button size={"sm"} variant={"filled"} leftIcon={"plus"} onClick={fn()}>
          Upload
        </Button>
      </Group>
    ),
  },
}

export const UploadFiles: Story = {
  args: {
    title: (
      <Title highlightedIndex={0} subtitle>
        Upload files
      </Title>
    ),
    description: "To get started use the options below.",
  },
}

export const UploadFiles8: Story = {
  args: {
    title: (
      <Title highlightedIndex={0} subtitle>
        Upload files (8)
      </Title>
    ),
    description: "To get started use the options below.",
    rightWidgets: (
      <Group gap={"sm"}>
        <Button size={"sm"} variant={"outline"} leftIcon={"plus"} onClick={fn()}>
          Add more
        </Button>
        <Button size={"sm"} variant={"outline"} leftIcon={"trash-can"} onClick={fn()}>
          Delete
        </Button>
        <Button size={"sm"} variant={"filled"} leftIcon={"arrow-up-from-bracket"} onClick={fn()}>
          Upload files (8)
        </Button>
      </Group>
    ),
  },
}

export const NewSearch: Story = {
  args: {
    title: (
      <Title highlightedIndex={0} subtitle>
        New search
      </Title>
    ),
    leftWidgets: (
      <Group gap={"sm"}>
        <Button size={"sm"} variant={"subtle"} onClick={fn()}>
          Edit name
        </Button>
      </Group>
    ),
    rightWidgets: (
      <Group gap={"sm"}>
        <Button size={"sm"} variant={"subtle"} onClick={fn()}>
          <u>Cancel</u>
        </Button>
        <Button size={"sm"} variant={"filled"} disabled onClick={fn()}>
          Create search
        </Button>
      </Group>
    ),
    children: Default(),
  },
}
