import { Meta, StoryObj } from "@storybook/react-vite"
import { CopyableTextInput } from "./CopyableTextInput"
const meta = {
  title: "Lasernet/CopyableTextInput",
  component: CopyableTextInput,
  args: { label: "Client ID", value: "client-123456789" },
  decorators: [
    (Story) => (
      <div style={{ width: "100%", maxWidth: 480 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CopyableTextInput>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
export const Empty: Story = { args: { value: "" } }
export const AutoCopy: Story = { args: { autoCopy: true } }
