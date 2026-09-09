import { fireEvent, screen } from "@testing-library/react"
import { HeaderMobilePopover } from "components/Header/HeaderMobilePopover"
import { renderWithMantine } from "./renderWithMantine"

describe("HeaderMobilePopover", () => {
  it("opens its content and closes on outside click", async () => {
    renderWithMantine(<HeaderMobilePopover rightSection={<span>Account actions</span>} />)
    expect(screen.queryByText("Account actions")).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole("button"))
    expect(await screen.findByText("Account actions")).toBeInTheDocument()
    fireEvent.mouseDown(document.body)
    expect(screen.queryByText("Account actions")).not.toBeInTheDocument()
  })
})
