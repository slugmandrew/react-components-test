import { screen } from "@testing-library/react"
import { WrappedTextInput } from "components/forms/ReactHookForm/WrappedTextInput"
import { renderWithMantine } from "./renderWithMantine"

describe("WrappedTextInput", () => {
  it("registers and displays a form error", () => {
    const register = vi.fn(() => ({ name: "email", onChange: vi.fn(), onBlur: vi.fn(), ref: vi.fn() }))
    renderWithMantine(
      <WrappedTextInput
        name="email"
        label="Email"
        register={register as never}
        control={{} as never}
        errors={{ email: { type: "required", message: "Email is required" } }}
        options={{ required: true }}
      />,
    )

    expect(register).toHaveBeenCalledWith("email", { required: true })
    expect(screen.getByText("Email is required")).toBeInTheDocument()
  })
})
