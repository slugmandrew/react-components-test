import type { Meta, StoryObj } from "@storybook/react"
import { BaseModal } from "./BaseModal"
import { fn } from "@storybook/test"

const meta = {
  component: BaseModal,
  title: "Formpipe/Modals/BaseModal",
  args: {
    title: "Base Modal",
    opened: true,
    onClose: fn(),
  },
  render: (args) => <BaseModal {...args} children={args.children} withinPortal={false} />,
} satisfies Meta<typeof BaseModal>

export default meta

type Story = StoryObj<typeof BaseModal>

export const Default: Story = {}
