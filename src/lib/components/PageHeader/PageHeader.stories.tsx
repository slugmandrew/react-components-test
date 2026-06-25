import { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { TextInput } from "@mantine/core"
import { PageHeader } from "./PageHeader"
import { Button } from "../Button/Button"

type Story = StoryObj<typeof PageHeader>

export default {
  title: "Formpipe/PageHeader",
  component: PageHeader,
} satisfies Meta<typeof PageHeader>

export const Welcome: Story = {
  args: {
    title: "Welcome Ben, what would you like to do today?",
    highlight: "Ben",
    description: "To get started use the options below.",
    rightSection: [
      <Button variant={"filled"} leftIcon={"plus"} onClick={fn()}>
        Upload
      </Button>,
    ],
  },
}

export const UploadFiles: Story = {
  args: {
    title: "Upload files",
    highlight: "Upload",
    description: "To get started use the options below.",
  },
}

export const UploadFiles8: Story = {
  args: {
    title: "Upload files (8)",
    highlight: "Upload",
    description: "To get started use the options below.",
    rightSection: [
      <Button variant={"outline"} leftIcon={"plus"} onClick={fn()}>
        Add more
      </Button>,
      <Button variant={"outline"} leftIcon={"trash-can"} onClick={fn()}>
        Delete
      </Button>,
      <Button variant={"filled"} leftIcon={"arrow-up-from-bracket"} onClick={fn()}>
        Upload files (8)
      </Button>,
    ],
  },
}

export const NewSearch: Story = {
  args: {
    title: "New search",
    highlight: "New",
    leftSection: [
      <Button variant={"subtle"} onClick={fn()}>
        Edit name
      </Button>,
    ],
    rightSection: [
      <Button variant={"subtle"} onClick={fn()}>
        Cancel
      </Button>,
      <Button variant={"filled"} disabled onClick={fn()}>
        Create search
      </Button>,
    ],
  },
}

export const ComplexPage: Story = {
  args: {
    title: "Complex Page",
    leftSection: [<TextInput placeholder={"Search"} miw={250} />],
    rightSection: [
      <Button variant={"subtle"} onClick={fn()}>
        Cancel
      </Button>,
      <Button variant={"filled"} disabled onClick={fn()}>
        Create search
      </Button>,
    ],
    secondaryActions: [
      { icon: "trash-can", label: "Delete", onClick: fn() },
      { icon: "info", label: "Information", onClick: fn() },
      { label: "No Icon", onClick: fn() },
    ],
  },
}

export const ReallyLongTitle: Story = {
  args: {
    ...ComplexPage.args,
    title:
        "This is a really long title that might wrap onto multiple lines depending on the screen size and it's quite annoying but we need to deal",
    highlight: "really",
    description: "This is a description that goes along with the really long title. It provides additional context and information about the page.",
  },
}
