import { fireEvent, screen } from "@testing-library/react"
import { BaseActionCard } from "components/BaseActionCard/BaseActionCard"
import { renderWithMantine } from "./renderWithMantine"

describe("BaseActionCard", () => {
  it("renders both sections and invokes its action", () => {
    const onClick = vi.fn()
    renderWithMantine(<BaseActionCard topSection={<strong>Primary</strong>} bottomSection={<span>Secondary</span>} onClick={onClick} />)

    fireEvent.click(screen.getByRole("button", { name: /Primary/ }))
    expect(onClick).toHaveBeenCalledOnce()
    expect(screen.getByText("Secondary")).toBeInTheDocument()
  })

  it("renders without a bottom section", () => {
    renderWithMantine(<BaseActionCard topSection="Top only" />)
    expect(screen.getByText("Top only")).toBeInTheDocument()
  })
})
