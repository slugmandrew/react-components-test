import { fireEvent, screen } from "@testing-library/react"
import { HeaderBurgerButton } from "components/Header/HeaderBurgerButton"
import { useGlobalStore } from "../../src/lib/hooks/useGlobalStore"
import { renderWithMantine } from "./renderWithMantine"

describe("HeaderBurgerButton", () => {
  beforeEach(() => useGlobalStore.setState(useGlobalStore.getInitialState(), true))

  it("toggles the shared sidebar state", () => {
    renderWithMantine(<HeaderBurgerButton />)
    const button = screen.getByRole("button")

    fireEvent.click(button)
    expect(useGlobalStore.getState().sidebarExpanded).toBe(true)
    fireEvent.click(button)
    expect(useGlobalStore.getState().sidebarExpanded).toBe(false)
  })
})
