import { MantineProvider } from "@mantine/core"
import { act, fireEvent, screen, waitFor } from "@testing-library/react"
import { CopyableTextInput } from "components/CopyableTextInput/CopyableTextInput"
import { CopyablePasswordInput } from "components/CopyablePasswordInput/CopyablePasswordInput"
import { renderWithMantine } from "./renderWithMantine"

const writeText = vi.fn<(value: string) => Promise<void>>()
beforeEach(() => {
  writeText.mockReset().mockResolvedValue(undefined)
  vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } })
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe("CopyableTextInput", () => {
  it("copies a read-only value and resets feedback after two seconds", async () => {
    vi.useFakeTimers()
    renderWithMantine(<CopyableTextInput label="Client ID" value="first" />)
    expect(screen.getByRole("textbox", { name: "Client ID" })).toHaveAttribute("readonly")
    expect(writeText).not.toHaveBeenCalled()
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy text" }))
    })
    expect(writeText).toHaveBeenLastCalledWith("first")
    expect(screen.getByRole("button", { name: "Text copied" })).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(2000))
    expect(screen.getByRole("button", { name: "Copy text" })).toBeInTheDocument()
  })
  it("automatically copies only the first non-empty value, while manual copy uses updates", async () => {
    const { rerender } = renderWithMantine(<CopyableTextInput label="Client ID" value="" autoCopy />)
    expect(writeText).not.toHaveBeenCalled()
    rerender(
      <MantineProvider env="test">
        <CopyableTextInput label="Client ID" value="first" autoCopy />
      </MantineProvider>,
    )
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("first"))
    rerender(
      <MantineProvider env="test">
        <CopyableTextInput label="Client ID" value="second" autoCopy />
      </MantineProvider>,
    )
    expect(writeText).toHaveBeenCalledTimes(1)
    expect(screen.getByRole("textbox")).toHaveValue("second")
    fireEvent.click(screen.getByRole("button", { name: "Text copied" }))
    await waitFor(() => expect(writeText).toHaveBeenLastCalledWith("second"))
  })
  it("does not show success when clipboard access fails", async () => {
    writeText.mockRejectedValue(new Error("Clipboard unavailable"))
    renderWithMantine(<CopyableTextInput label="Client ID" value="first" />)
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy text" }))
    })
    expect(screen.queryByRole("button", { name: "Text copied" })).not.toBeInTheDocument()
  })
})
describe("CopyablePasswordInput", () => {
  it("reveals and hides a read-only password and copies the underlying secret", async () => {
    renderWithMantine(<CopyablePasswordInput label="Password" value="secret" />)
    const input = screen.getByLabelText("Password")
    expect(input).toHaveAttribute("type", "password")
    expect(input).toHaveAttribute("readonly")
    fireEvent.click(screen.getByRole("button", { name: "Show password" }))
    expect(input).toHaveAttribute("type", "text")
    fireEvent.click(screen.getByRole("button", { name: "Hide password" }))
    expect(input).toHaveAttribute("type", "password")
    fireEvent.click(screen.getByRole("button", { name: "Copy password" }))
    await waitFor(() => expect(screen.getByRole("button", { name: "Password copied" })).toBeInTheDocument())
    expect(writeText).toHaveBeenCalledWith("secret")
    expect(screen.queryByRole("button", { name: "Regenerate client secret" })).not.toBeInTheDocument()
  })
  it("allows editing and regeneration with accessible help and validation", () => {
    const onChange = vi.fn()
    const onRegenerateSecret = vi.fn()
    renderWithMantine(
      <CopyablePasswordInput
        label="Secret"
        value="original"
        visibleOnRender
        userGeneratedSecret
        required
        description="Keep safe"
        error="Invalid secret"
        onChange={onChange}
        onRegenerateSecret={onRegenerateSecret}
      />,
    )
    const input = screen.getByLabelText(/Secret/)
    expect(input).toHaveAttribute("type", "text")
    expect(input).not.toHaveAttribute("readonly")
    expect(input).toBeRequired()
    expect(input).toHaveAccessibleDescription("Invalid secret Keep safe")
    fireEvent.change(input, { target: { value: "replacement" } })
    expect(onChange).toHaveBeenCalledWith("replacement")
    fireEvent.click(screen.getByRole("button", { name: "Regenerate client secret" }))
    expect(onRegenerateSecret).toHaveBeenCalledOnce()
  })
  it("omits regeneration without a callback and tolerates editing without onChange", () => {
    renderWithMantine(<CopyablePasswordInput label="Secret" value="original" userGeneratedSecret />)
    fireEvent.change(screen.getByLabelText("Secret"), { target: { value: "replacement" } })
    expect(screen.getAllByRole("button")).toHaveLength(2)
  })
})
