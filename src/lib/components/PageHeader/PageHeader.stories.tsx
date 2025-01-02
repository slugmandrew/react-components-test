import { PageHeader } from "lib/components/PageHeader/PageHeader"
import { Meta, StoryObj } from "@storybook/react"
import { Title } from "lib/components/Title/Title"
import { Button } from "lib/components/Button/Button"
import { fn } from "@storybook/test"

type Story = StoryObj<typeof PageHeader>

export default {
  title: "Formpipe/PageHeader",
  component: PageHeader,
} satisfies Meta<typeof PageHeader>

export const Welcome: Story = {
  args: {
    title: <Title highlight={"Ben"}>Welcome Ben, what would you like to do today?</Title>,
    description: "To get started use the options below.",
    rightSection: [
      <Button size={"sm"} variant={"filled"} leftIcon={"plus"} onClick={fn()}>
        Upload
      </Button>,
    ],
  },
}

export const UploadFiles: Story = {
  args: {
    title: <Title highlight={"Upload"}>Upload files</Title>,
    description: "To get started use the options below.",
  },
}

export const UploadFiles8: Story = {
  args: {
    title: <Title highlight={"Upload"}>Upload files (8)</Title>,
    description: "To get started use the options below.",
    rightSection: [
      <Button size={"sm"} variant={"outline"} leftIcon={"plus"} onClick={fn()}>
        Add more
      </Button>,
      <Button size={"sm"} variant={"outline"} leftIcon={"trash-can"} onClick={fn()}>
        Delete
      </Button>,
      <Button size={"sm"} variant={"filled"} leftIcon={"arrow-up-from-bracket"} onClick={fn()}>
        Upload files (8)
      </Button>,
    ],
  },
}

export const NewSearch: Story = {
  args: {
    title: <Title highlight={"New"}>New search</Title>,
    leftSection: [
      <Button size={"sm"} variant={"subtle"} onClick={fn()}>
        Edit name
      </Button>,
    ],
    rightSection: [
      <Button size={"sm"} variant={"subtle"} onClick={fn()}>
        Cancel
      </Button>,
      <Button size={"sm"} variant={"filled"} disabled onClick={fn()}>
        Create search
      </Button>,
    ],
  },
}
