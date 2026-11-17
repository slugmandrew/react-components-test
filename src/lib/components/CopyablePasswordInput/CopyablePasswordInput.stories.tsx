import { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { expect, userEvent, within } from "storybook/test"
import { CopyablePasswordInput, CopyablePasswordInputProps } from "./CopyablePasswordInput"
const meta = {
  title: "Lasernet/CopyablePasswordInput",
  component: CopyablePasswordInput,
  args: { label: "Client secret", value: "example-secret-123" },
  decorators: [
    (Story) => (
      <div style={{ width: "100%", maxWidth: 480 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CopyablePasswordInput>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByLabelText("Client secret")
    expect(input).toHaveAttribute("type", "password")
    await userEvent.click(canvas.getByRole("button", { name: "Show password" }))
    expect(input).toHaveAttribute("type", "text")
    await userEvent.click(canvas.getByRole("button", { name: "Hide password" }))
    expect(input).toHaveAttribute("type", "password")
  },
}
export const Visible: Story = { args: { visibleOnRender: true } }
export const Validation: Story = { args: { required: true, description: "Store your secret securely.", error: "Enter a valid secret." } }
const EditableExample = (args: CopyablePasswordInputProps) => {
  const [value, setValue] = useState(args.value)
  return (
    <CopyablePasswordInput {...args} value={value} userGeneratedSecret onChange={setValue} onRegenerateSecret={() => setValue("regenerated-example-secret")} />
  )
}
export const Editable: Story = {
  render: (args) => <EditableExample {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Show password" }))
    const input = canvas.getByLabelText("Client secret")
    await userEvent.clear(input)
    await userEvent.type(input, "replacement")
    expect(input).toHaveValue("replacement")
    await userEvent.click(canvas.getByRole("button", { name: "Regenerate client secret" }))
    expect(input).toHaveValue("regenerated-example-secret")
  },
}
