import { fireEvent, screen } from "@testing-library/react"
import { HeaderBurgerButton } from "components/Header/HeaderBurgerButton"
import { useGlobalStore } from "../../src/lib/hooks/useGlobalStore"
import { renderWithMantine } from "./renderWithMantine"

describe("HeaderBurgerButton", () => {
  beforeEach(() => useGlobalStore.setState(useGlobalStore.getInitialState(), true))

  it("toggles the shared sidebar state", () => {
    renderWithMantine(<HeaderBurgerButton />)
    const button = screen.getByRole("button", { name: "Open navigation menu" })
    expect(button).toHaveAttribute("aria-expanded", "false")

    fireEvent.click(button)
    expect(useGlobalStore.getState().sidebarExpanded).toBe(true)
    const closeButton = screen.getByRole("button", { name: "Close navigation menu" })
    expect(closeButton).toHaveAttribute("aria-expanded", "true")
    fireEvent.click(closeButton)
    expect(useGlobalStore.getState().sidebarExpanded).toBe(false)
  })
})
