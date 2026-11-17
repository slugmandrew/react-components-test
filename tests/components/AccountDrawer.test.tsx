import { fireEvent, screen } from "@testing-library/react"
import { AccountDrawer } from "components/AccountDrawer/AccountDrawer"
import { useGlobalStore } from "../../src/lib/hooks/useGlobalStore"
import { renderWithMantine } from "./renderWithMantine"

describe("AccountDrawer", () => {
  beforeEach(() => useGlobalStore.setState({ activeTopPanel: undefined }))

  afterEach(() => useGlobalStore.setState({ activeTopPanel: undefined }))

  it("opens session details and delegates account actions without clearing the drawer", () => {
    const signOut = vi.fn()
    const password = vi.fn()
    renderWithMantine(
      <AccountDrawer username="Alex" version="2.0" onSignOut={signOut} onChangePassword={password} details={<span>Build 123</span>}>
        <span>Documentation</span>
      </AccountDrawer>,
    )
    fireEvent.click(screen.getByRole("button", { name: "Open Account Info" }))
    expect(screen.getByText("Alex")).toBeVisible()
    expect(screen.getByText("Build 123")).toBeVisible()
    expect(screen.getByText("Documentation")).toBeVisible()
    fireEvent.click(screen.getByRole("button", { name: "Change Password" }))
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }))
    expect(password).toHaveBeenCalledOnce()
    expect(signOut).toHaveBeenCalledOnce()
    expect(screen.getByText("Alex")).toBeVisible()
    fireEvent.click(screen.getByRole("button", { name: "Close side drawer" }))
    expect(screen.queryByText("Alex")).not.toBeInTheDocument()
  })

  it("displays errors, blocks pending sign-out, and omits unavailable password actions", () => {
    const signOut = vi.fn()
    renderWithMantine(<AccountDrawer username="Alex" onSignOut={signOut} signingOut error="Sign-out failed" />)
    fireEvent.click(screen.getByRole("button", { name: "Open Account Info" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Sign-out failed")
    expect(screen.queryByRole("button", { name: "Change Password" })).not.toBeInTheDocument()
    const button = screen.getByRole("button", { name: "Sign out" })
    expect(button).toBeDisabled()
    fireEvent.click(button)
    expect(signOut).not.toHaveBeenCalled()
  })
})
