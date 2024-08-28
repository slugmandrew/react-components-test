import { PageHeader } from "lib/components/PageHeader/PageHeader"
import { Meta, StoryObj } from "@storybook/react"
import { Title } from "lib/components/Title/Title"
import { Button } from "lib/components/Button/Button"
import { Group } from "@mantine/core"
import { fn } from "@storybook/test"

type Story = StoryObj<typeof PageHeader>

export default {
  title: "Formpipe/PageHeader",
  component: PageHeader,
} satisfies Meta<typeof PageHeader>

export const Welcome: Story = {
  args: {
    title: (
      <Title highlightedIndex={1} subtitle>
        Welcome Ben, what would you like to do today?
      </Title>
    ),
    description: "To get started use the options below.",
    rightSection: (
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
    rightSection: (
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
    leftSection: (
      <Group gap={"sm"}>
        <Button size={"sm"} variant={"subtle"} onClick={fn()}>
          Edit name
        </Button>
      </Group>
    ),
    rightSection: (
      <Group gap={"sm"}>
        <Button size={"sm"} variant={"subtle"} onClick={fn()}>
          <u>Cancel</u>
        </Button>
        <Button size={"sm"} variant={"filled"} disabled onClick={fn()}>
          Create search
        </Button>
      </Group>
    ),
  },
}
