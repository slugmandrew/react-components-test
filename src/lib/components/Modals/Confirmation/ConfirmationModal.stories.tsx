import type { Meta, StoryObj } from "@storybook/react"
import { ConfirmationModal } from "./ConfirmationModal"
import { fn } from "@storybook/test"
import { Button, Group, MultiSelect, Stack, Text, TextInput } from "@mantine/core"

const meta = {
  component: ConfirmationModal,
  title: "Formpipe/Modals/ConfirmationModal",
  args: {
    title: "Confirmation Modal",
    opened: true,
    onCancel: fn(),
    onConfirm: fn(),
  },
  argTypes: {
    title: { control: "text" },
    subtitle: { control: "text" },
    opened: { control: "boolean" },
  },
  render: (args) => <ConfirmationModal {...args} children={args.children} withinPortal={false} />,
} satisfies Meta<typeof ConfirmationModal>

export default meta

type Story = StoryObj<typeof ConfirmationModal>

export const Default: Story = {}

export const WithSubtitle: Story = {
  args: {
    subtitle: "Confirmation Modal Subtitle",
  },
}

const MockForm = () => {
  return (
    <Stack>
      <TextInput variant={"outline"} label="Name" description={"The name of the thing"} />
      <TextInput variant={"outline"} label="Label" description={"The label of the thing"} />
      <MultiSelect
        variant={"outline"}
        label="Definition"
        description={"The definition related to the thing"}
        data={["Option 1", "Option 2", "Option 3"]}
        clearable
      />
    </Stack>
  )
}

export const WithChildren: Story = {
  args: {
    children: MockForm(),
  },
}

export const WithConfirmTextOverride: Story = {
  args: {
    children: MockForm(),
    confirmTextOverride: "Proceed",
  },
}

export const WithLoading: Story = {
  args: {
    children: MockForm(),
    loading: true,
  },
}

export const WithMessage: Story = {
  args: {
    title: "Delete Document Definition",
    message: "Are you sure you want to delete 'Test Doc Def 1'?",
  },
}
