import { fireEvent, screen } from "@testing-library/react"
import { ErrorDisplay } from "components/ErrorDisplay/ErrorDisplay"
import { renderWithMantine } from "./renderWithMantine"

describe("ErrorDisplay", () => {
  it("announces the error and delegates explicit retries", () => {
    const onRetry = vi.fn()
    renderWithMantine(<ErrorDisplay title="Failed" message="Try another file." onRetry={onRetry} retryLabel="Reload" />)
    expect(screen.getByRole("alert")).toHaveTextContent("Try another file.")
    fireEvent.click(screen.getByRole("button", { name: "Reload" }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it("blocks duplicate retries while pending", () => {
    const onRetry = vi.fn()
    renderWithMantine(<ErrorDisplay onRetry={onRetry} retrying />)
    const retry = screen.getByRole("button", { name: "Try again" })
    expect(retry).toBeDisabled()
    fireEvent.click(retry)
    expect(onRetry).not.toHaveBeenCalled()
  })

  it("does not invent a retry action", () => {
    renderWithMantine(<ErrorDisplay />)
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })
})
